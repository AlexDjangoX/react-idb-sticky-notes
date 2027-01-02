import { createContext, useContext } from "react";

import { toggleMarkdownTask } from "./toggleMarkdownTask";

type MarkdownContextValue = {
  source: string;
  preview: string;
  onChange?: (content: string) => void;
};

export const MarkdownContext = createContext<MarkdownContextValue>({
  source: "",
  preview: "",
});

/** 1-based preview line of the task list item being rendered. */
export const TaskLineContext = createContext<number | undefined>(undefined);

export function MarkdownTaskCheckbox({ checked }: { checked: boolean }) {
  const { source, preview, onChange } = useContext(MarkdownContext);
  const line = useContext(TaskLineContext);

  return (
    <input
      type="checkbox"
      checked={checked}
      data-task-line={line}
      data-testid="sticky-note-task-checkbox"
      className="sticky-note-task-checkbox"
      onChange={(event) => {
        if (!onChange || line === undefined) return;
        const next = toggleMarkdownTask(
          source,
          preview,
          line,
          event.currentTarget.checked,
        );
        if (next !== source) onChange(next);
      }}
    />
  );
}
