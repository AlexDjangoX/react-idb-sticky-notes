import { lazy, memo, Suspense, useMemo } from "react";

import { MARKDOWN_WRAPPER_CLASS } from "./markdownClasses";
import { unjamMarkdownTables } from "./markdownTable";

type StickyNoteMarkdownProps = {
  content: string;
  /** When set, GFM task checkboxes update this markdown (e.g. persist to the note). */
  onContentChange?: (content: string) => void;
};

const MarkdownEngine = lazy(() => import("./MarkdownEngine"));

export const StickyNoteMarkdown = memo(function StickyNoteMarkdown({
  content,
  onContentChange,
}: StickyNoteMarkdownProps) {
  const preview = useMemo(() => unjamMarkdownTables(content), [content]);

  return (
    <Suspense
      fallback={
        <div
          data-testid="sticky-note-markdown"
          data-risn-md=""
          className={MARKDOWN_WRAPPER_CLASS}
        >
          <div className="risn:whitespace-pre-wrap">{preview}</div>
        </div>
      }
    >
      <MarkdownEngine
        source={content}
        preview={preview}
        onChange={onContentChange}
      />
    </Suspense>
  );
});
