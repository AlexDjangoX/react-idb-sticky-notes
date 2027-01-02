import { memo, useMemo } from "react";

import { MARKDOWN_WRAPPER_CLASS } from "./markdownClasses";
import { unjamMarkdownTables } from "./markdownTable";
import { useMarkdownEngine } from "./useMarkdownEngine";

type StickyNoteMarkdownProps = {
  content: string;
  /** When set, GFM task checkboxes update this markdown (e.g. persist to the note). */
  onContentChange?: (content: string) => void;
};

export const StickyNoteMarkdown = memo(function StickyNoteMarkdown({
  content,
  onContentChange,
}: StickyNoteMarkdownProps) {
  const preview = useMemo(() => unjamMarkdownTables(content), [content]);
  const Engine = useMarkdownEngine();

  if (Engine === "loading") return null;
  if (Engine === "failed") {
    // The renderer could not be downloaded, so show the text as written.
    return (
      <div
        data-testid="sticky-note-markdown"
        data-risn-md=""
        className={MARKDOWN_WRAPPER_CLASS}
      >
        <div className="risn:whitespace-pre-wrap">{preview}</div>
      </div>
    );
  }

  return (
    <Engine source={content} preview={preview} onChange={onContentChange} />
  );
});
