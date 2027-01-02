import { buildMarkdownPreview } from "./markdownTable";

// Quote and list markers followed by a checkbox, as in "> 1. [ ] task".
const TASK_CHECKBOX = /^((?:\s*(?:>|[-*+]|\d{1,9}[.)]))+\s+\[)[ xX](?=\])/;

/** Table repair may rewrite a line from its first pipe onward. */
function isSameLine(source: string, preview: string | undefined): boolean {
  if (source === preview) return true;
  const pipe = source.indexOf("|");
  return pipe > 0 && Boolean(preview?.startsWith(source.slice(0, pipe)));
}

/**
 * Toggles the task shown on `previewLine` (1-based). Only the checkbox
 * character changes. Returns `source` untouched when that preview line is
 * not a task copied from `source`.
 */
export function toggleMarkdownTask(
  source: string,
  previewLine: number,
  checked: boolean,
): string {
  const { text, sourceLines } = buildMarkdownPreview(source);
  const index = sourceLines[previewLine - 1];
  if (index === undefined) return source;

  // Splitting on a capture group keeps the line breaks at the odd indexes.
  const parts = source.split(/(\r\n?|\n)/);
  const line = parts[index * 2] ?? "";
  if (!isSameLine(line, text.split("\n")[previewLine - 1])) return source;

  parts[index * 2] = line.replace(
    TASK_CHECKBOX,
    (_, before: string) => before + (checked ? "x" : " "),
  );
  return parts.join("");
}
