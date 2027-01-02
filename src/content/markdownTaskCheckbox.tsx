import { createContext, useContext } from "react";

import { toggleMarkdownTask } from "./toggleMarkdownTask";

type MarkdownContextValue = {
  source: string;
  onChange?: (content: string) => void;
};

export const MarkdownContext = createContext<MarkdownContextValue>({
  source: "",
});

type Task = {
  /** 1-based preview line of the task list item. */
  line: number;
  label: string;
};

/** The task list item being rendered. */
export const TaskContext = createContext<Task | undefined>(undefined);

export function MarkdownTaskCheckbox({ checked }: { checked: boolean }) {
  const { source, onChange } = useContext(MarkdownContext);
  const task = useContext(TaskContext);

  return (
    <input
      type="checkbox"
      checked={checked}
      aria-label={task?.label || undefined}
      data-task-line={task?.line}
      data-testid="sticky-note-task-checkbox"
      className="sticky-note-task-checkbox"
      onChange={(event) => {
        if (!onChange || !task) return;
        const next = toggleMarkdownTask(
          source,
          task.line,
          event.currentTarget.checked,
        );
        if (next !== source) onChange(next);
      }}
    />
  );
}
