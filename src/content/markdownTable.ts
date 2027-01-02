const TABLE_DIVIDER_ROW = /^\s*\|?\s*:?-{3,}.*\|/;

export function isDividerCell(cell: string): boolean {
  return /^:?-{3,}:?$/.test(cell.replace(/\s+/g, ""));
}

export function splitPipeCells(source: string): string[] {
  const parts = source.split("|").map((cell) => cell.trim());
  if (parts[0] === "") parts.shift();
  if (parts.length > 0 && parts[parts.length - 1] === "") parts.pop();
  return parts;
}

export function hasMarkdownTable(content: string): boolean {
  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length - 1; i += 1) {
    const header = lines[i] ?? "";
    const divider = lines[i + 1] ?? "";
    if (
      header.includes("|") &&
      !TABLE_DIVIDER_ROW.test(header) &&
      TABLE_DIVIDER_ROW.test(divider)
    ) {
      return true;
    }
  }
  return false;
}

export function hasJammedMarkdownTable(content: string): boolean {
  if (hasMarkdownTable(content)) return true;
  const cells = splitPipeCells(content.replace(/\r?\n/g, " | "));
  const firstDivider = cells.findIndex(isDividerCell);
  return firstDivider >= 1;
}

function unjamTableSource(source: string): string | null {
  const cells = splitPipeCells(source.replace(/\r?\n/g, " | "));
  const firstDivider = cells.findIndex(isDividerCell);
  if (firstDivider < 1) return null;

  const header = cells.slice(0, firstDivider);
  const colCount = header.length;
  if (colCount < 2) return null;

  let index = firstDivider;
  const divider: string[] = [];
  while (
    index < cells.length &&
    isDividerCell(cells[index] ?? "") &&
    divider.length < colCount
  ) {
    divider.push("---");
    index += 1;
  }
  if (divider.length === 0) return null;
  while (divider.length < colCount) divider.push("---");

  const bodyCells = cells.slice(index);
  const rows = [header, divider];
  for (let offset = 0; offset < bodyCells.length; offset += colCount) {
    const row = bodyCells.slice(offset, offset + colCount);
    if (row.every((cell) => cell === "")) continue;
    while (row.length < colCount) row.push("");
    rows.push(row);
  }
  if (rows.length < 3) return null;

  return rows.map((row) => `| ${row.join(" | ")} |`).join("\n");
}

function unjamBlock(block: string): string {
  if (!block.includes("|")) return block;
  if (hasMarkdownTable(block)) return block;

  const pipe = block.indexOf("|");
  const prefix = block.slice(0, pipe);
  const restored = unjamTableSource(block.slice(pipe));
  if (!restored) return block;
  return `${prefix}${restored}`;
}

function formatDividerCell(cell: string | undefined): string {
  if (!cell || !isDividerCell(cell)) return "---";
  const compact = cell.replace(/\s+/g, "");
  if (compact.startsWith(":") && compact.endsWith(":")) return ":---:";
  if (compact.startsWith(":")) return ":---";
  if (compact.endsWith(":")) return "---:";
  return "---";
}

function formatPipeRow(cells: string[], template: string): string {
  const inner = cells.join(" | ");
  const leading = template.trimStart().startsWith("|");
  const trailing = template.trimEnd().endsWith("|");
  if (leading && trailing) return `| ${inner} |`;
  if (leading) return `| ${inner}`;
  if (trailing) return `${inner} |`;
  return inner;
}

/** GFM ignores a table if the delimiter row has fewer cells than the header. */
export function padMarkdownTableDividers(content: string): string {
  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length - 1; i += 1) {
    const header = lines[i] ?? "";
    const divider = lines[i + 1] ?? "";
    if (
      !header.includes("|") ||
      TABLE_DIVIDER_ROW.test(header) ||
      !TABLE_DIVIDER_ROW.test(divider)
    ) {
      continue;
    }
    const colCount = splitPipeCells(header).length;
    const dividerCells = splitPipeCells(divider);
    if (colCount < 2 || dividerCells.length >= colCount) continue;
    const padded = Array.from({ length: colCount }, (_, index) =>
      formatDividerCell(dividerCells[index]),
    );
    lines[i + 1] = formatPipeRow(padded, divider);
  }
  return lines.join("\n");
}

/** Turn a one-line `| a | b | | --- | --- | | 1 | 2 |` blob into a GFM table. */
export function unjamMarkdownTables(content: string): string {
  return padMarkdownTableDividers(
    content
      .split(/\n{2,}/)
      .map((block) => unjamBlock(block))
      .join("\n\n"),
  );
}
