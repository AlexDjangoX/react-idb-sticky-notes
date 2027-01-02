import { MARKDOWN_BLOCK_SEPARATOR, unjamBlock } from "./markdownTable";

const TASK_ITEM_LINE = /^(\s*[-*+]\s+)\[[ xX]\](.*)$/;

function splitLines(content: string): string[] {
  return content.split(/\r\n?|\n/);
}

function findTasks(lines: string[], start = 0) {
  return lines.flatMap((text, i) => {
    const match = TASK_ITEM_LINE.exec(text);
    return match
      ? [{ index: start + i, prefix: match[1], label: match[2] }]
      : [];
  });
}

/**
 * Tasks in `source` that are still tasks in the preview. Repairing a table
 * folds the lines after it in the same block into that table.
 */
function findVisibleTasks(source: string) {
  const separators = source.match(MARKDOWN_BLOCK_SEPARATOR) ?? [];
  let start = 0;
  return source.split(MARKDOWN_BLOCK_SEPARATOR).flatMap((block, i) => {
    const lines = splitLines(block);
    const visible = findTasks(splitLines(unjamBlock(block))).length;
    const tasks = findTasks(lines, start).slice(0, visible);
    start += lines.length + (separators[i]?.length ?? 1) - 1;
    return tasks;
  });
}

/**
 * Toggles the task shown on `previewLine` (1-based). The same task is found
 * in `source` by its order among all tasks, because repairing tables can
 * shift line numbers in the preview.
 */
export function toggleMarkdownTask(
  source: string,
  preview: string,
  previewLine: number,
  checked: boolean,
): string {
  const previewTasks = findTasks(splitLines(preview));
  const order = previewTasks.findIndex(
    (task) => task.index === previewLine - 1,
  );

  const task = findVisibleTasks(source)[order];
  if (!task || task.label !== previewTasks[order]?.label) return source;

  const lines = splitLines(source);
  lines[task.index] = `${task.prefix}[${checked ? "x" : " "}]${task.label}`;
  return lines.join("\n");
}
