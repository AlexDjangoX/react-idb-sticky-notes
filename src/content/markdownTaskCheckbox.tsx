import { useEffect, useState, type ComponentProps } from "react";
import { flushSync } from "react-dom";

import { useMarkdownTaskLine } from "./markdownTaskLineContext";
import { toggleMarkdownTaskFromPreviewLine } from "./toggleMarkdownTask";

type MarkdownTaskCheckboxProps = {
  checked: boolean;
  sourceContent: string;
  displayContent: string;
  onContentChange?: (content: string) => void;
};

export function MarkdownTaskCheckbox({
  checked: checkedFromMarkdown,
  sourceContent,
  displayContent,
  onContentChange,
}: MarkdownTaskCheckboxProps) {
  const taskLine = useMarkdownTaskLine();
  const [checked, setChecked] = useState(checkedFromMarkdown);

  useEffect(() => {
    setChecked(checkedFromMarkdown);
  }, [checkedFromMarkdown]);

  const applyToggle = (nextChecked: boolean) => {
    if (!onContentChange || taskLine === undefined) return;
    const nextContent = toggleMarkdownTaskFromPreviewLine(
      sourceContent,
      displayContent,
      taskLine,
      nextChecked,
    );
    if (nextContent === sourceContent) return;
    flushSync(() => {
      setChecked(nextChecked);
    });
    onContentChange(nextContent);
  };

  return (
    <input
      type="checkbox"
      checked={checked}
      aria-checked={checked}
      data-task-line={taskLine}
      data-testid="sticky-note-task-checkbox"
      className="sticky-note-task-checkbox"
      onPointerDown={(event) => {
        event.stopPropagation();
      }}
      onMouseDown={(event) => {
        event.stopPropagation();
      }}
      onChange={(event) => {
        event.stopPropagation();
        applyToggle(event.currentTarget.checked);
      }}
      onClick={(event) => {
        event.stopPropagation();
      }}
    />
  );
}

/** Strip remark/rehype props so disabled is never passed through to the DOM. */
export function isMarkdownTaskCheckboxProps(
  props: ComponentProps<"input">,
): props is ComponentProps<"input"> & { type: "checkbox" } {
  return props.type === "checkbox";
}
