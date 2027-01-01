const TASK_ITEM_LINE = /^(\s*[-*+]\s+)\[([ xX])\](.*)$/;

function splitMarkdownLines(content: string): string[] {
  return content.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
}

function joinMarkdownLines(lines: string[]): string {
  return lines.join("\n");
}

/** Toggle a GFM task item on a 1-based source line from the markdown AST. */
export function toggleMarkdownTaskOnLine(
  content: string,
  lineNumber1Based: number,
  checked: boolean,
): string {
  const mark = checked ? "x" : " ";
  const lines = splitMarkdownLines(content);
  const index = lineNumber1Based - 1;
  if (index < 0 || index >= lines.length) return content;

  const match = TASK_ITEM_LINE.exec(lines[index] ?? "");
  if (!match) return content;

  const [, prefix, , rest] = match;
  lines[index] = `${prefix}[${mark}]${rest}`;
  return joinMarkdownLines(lines);
}

/**
 * Toggle using the preview (display) line, then apply the same label change to
 * `sourceContent` so jammed-table unjam does not desync indices.
 */
export function toggleMarkdownTaskFromPreviewLine(
  sourceContent: string,
  displayContent: string,
  displayLine1Based: number,
  checked: boolean,
): string {
  const displayLines = splitMarkdownLines(displayContent);
  const displayIdx = displayLine1Based - 1;
  const displayLine = displayLines[displayIdx] ?? "";
  const displayMatch = TASK_ITEM_LINE.exec(displayLine);
  if (!displayMatch) return sourceContent;

  const [, , , labelRest] = displayMatch;
  const mark = checked ? "x" : " ";

  const sourceLines = splitMarkdownLines(sourceContent);
  for (let i = 0; i < sourceLines.length; i += 1) {
    const match = TASK_ITEM_LINE.exec(sourceLines[i] ?? "");
    if (match && match[3] === labelRest) {
      const [, prefix] = match;
      sourceLines[i] = `${prefix}[${mark}]${labelRest}`;
      return joinMarkdownLines(sourceLines);
    }
  }

  return toggleMarkdownTaskOnLine(sourceContent, displayLine1Based, checked);
}

/** Toggle the Nth GFM task item (0-based) in document order. */
export function toggleMarkdownTaskAt(
  content: string,
  taskIndex: number,
  checked: boolean,
): string {
  const mark = checked ? "x" : " ";
  let index = 0;

  return joinMarkdownLines(
    splitMarkdownLines(content).map((line) => {
      const match = TASK_ITEM_LINE.exec(line);
      if (!match) return line;
      if (index++ !== taskIndex) return line;
      const [, prefix, , rest] = match;
      return `${prefix}[${mark}]${rest}`;
    }),
  );
}
