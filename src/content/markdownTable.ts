const TABLE_DIVIDER_ROW = /^\s*\|?\s*:?-{3,}.*\|/;

function isDividerCell(cell: string): boolean {
  return /^:?-{3,}:?$/.test(cell.replace(/\s+/g, ""));
}

function splitPipeCells(source: string): string[] {
  const parts = source.split("|").map((cell) => cell.trim());
  if (parts[0] === "") parts.shift();
  if (parts.length > 0 && parts[parts.length - 1] === "") parts.pop();
  return parts;
}

function splitJammedCells(source: string): string[] {
  return splitPipeCells(source.replace(/\r?\n/g, " | "));
}

function startsTable(header: string, divider: string): boolean {
  return (
    header.includes("|") &&
    !TABLE_DIVIDER_ROW.test(header) &&
    TABLE_DIVIDER_ROW.test(divider)
  );
}

export function hasMarkdownTable(content: string): boolean {
  const lines = content.split(/\r?\n/);
  return lines.some((line, i) => startsTable(line, lines[i + 1] ?? ""));
}

export function hasJammedMarkdownTable(content: string): boolean {
  if (hasMarkdownTable(content)) return true;
  return splitJammedCells(content).findIndex(isDividerCell) >= 1;
}

function fillRow(cells: string[], colCount: number, filler: string): string[] {
  return Array.from({ length: colCount }, (_, i) => cells[i] ?? filler);
}

function countLeadingDividers(cells: string[], max: number): number {
  const end = cells.findIndex((cell) => !isDividerCell(cell));
  return Math.min(end === -1 ? cells.length : end, max);
}

function chunkRows(
  cells: string[],
  colCount: number,
  hasRowGaps: boolean,
): string[][] {
  const rows: string[][] = [];
  for (let offset = 0; offset < cells.length; offset += colCount) {
    if (hasRowGaps && cells[offset] === "") offset += 1;
    const row = cells.slice(offset, offset + colCount);
    if (row.some((cell) => cell !== "")) {
      rows.push(fillRow(row, colCount, ""));
    }
  }
  return rows;
}

function unjamTableSource(source: string): string | null {
  const cells = splitJammedCells(source);
  const firstDivider = cells.findIndex(isDividerCell);
  // Where one row's closing pipe meets the next row's opening pipe
  // (`| b | | --- |`), splitting leaves an empty cell between the rows.
  // If the divider row has a cell for it too, it is an empty header column.
  const rest = cells.slice(firstDivider);
  const hasRowGaps =
    cells[firstDivider - 1] === "" &&
    countLeadingDividers(rest, firstDivider) < firstDivider;
  const colCount = hasRowGaps ? firstDivider - 1 : firstDivider;
  if (colCount < 2) return null;

  const body = chunkRows(
    rest.slice(countLeadingDividers(rest, colCount)),
    colCount,
    hasRowGaps,
  );
  if (body.length === 0) return null;

  const rows = [
    cells.slice(0, colCount),
    fillRow([], colCount, "---"),
    ...body,
  ];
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

function formatDividerCell(cell: string): string {
  if (!isDividerCell(cell)) return "---";
  const compact = cell.replace(/\s+/g, "");
  const left = compact.startsWith(":") ? ":" : "";
  const right = compact.endsWith(":") ? ":" : "";
  return `${left}---${right}`;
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

function padDivider(header: string, divider: string): string {
  if (!startsTable(header, divider)) return divider;
  const colCount = splitPipeCells(header).length;
  const dividerCells = splitPipeCells(divider);
  if (colCount < 2 || dividerCells.length >= colCount) return divider;
  const padded = fillRow(dividerCells, colCount, "").map(formatDividerCell);
  return formatPipeRow(padded, divider);
}

/** GFM ignores a table if the delimiter row has fewer cells than the header. */
function padMarkdownTableDividers(content: string): string {
  const lines = content.split(/\r?\n/);
  for (let i = 1; i < lines.length; i += 1) {
    lines[i] = padDivider(lines[i - 1] ?? "", lines[i] ?? "");
  }
  return lines.join("\n");
}

function countLineBreaks(text: string): number {
  return text.split("\n").length - 1;
}

/**
 * Turns a one-line `| a | b | | --- | --- | | 1 | 2 |` blob into a GFM table.
 * `sourceLines[i]` is the index of the line in `content` that preview line
 * `i` shows, or undefined for lines that table repair created.
 */
export function buildMarkdownPreview(content: string): {
  text: string;
  sourceLines: (number | undefined)[];
} {
  // Markdown also treats a lone \r as a line break.
  const normalized = content.replace(/\r\n?/g, "\n");
  const blocks: string[] = [];
  const sourceLines: (number | undefined)[] = [];
  let offset = 0;

  // Blank-line separated blocks are repaired independently. The capture group
  // keeps each separator in `parts`, right after its block.
  const parts = normalized.split(/(\n{2,})/);
  for (let p = 0; p < parts.length; p += 2) {
    const block = parts[p] ?? "";
    const repaired = unjamBlock(block);
    const firstLine = countLineBreaks(normalized.slice(0, offset));
    // Repair keeps the lines above the first pipe and the start of its line.
    const keptLines =
      repaired === block
        ? Infinity
        : countLineBreaks(block.slice(0, block.indexOf("|"))) + 1;

    if (p > 0) sourceLines.push(undefined);
    repaired.split("\n").forEach((_, i) => {
      sourceLines.push(i < keptLines ? firstLine + i : undefined);
    });
    blocks.push(repaired);
    offset += block.length + (parts[p + 1]?.length ?? 0);
  }

  return { text: padMarkdownTableDividers(blocks.join("\n\n")), sourceLines };
}

export function unjamMarkdownTables(content: string): string {
  return buildMarkdownPreview(content).text;
}
