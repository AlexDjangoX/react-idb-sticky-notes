import { lazy, Suspense, useMemo } from "react";

import type { Components } from "react-markdown";

import { MARKDOWN_WRAPPER_CLASS } from "./markdownClasses";
import { createStickyNoteMarkdownComponents } from "./markdownComponents";
import { loadMarkdownRuntime } from "./markdownRuntime";
import { unjamMarkdownTables } from "./markdownTable";

type StickyNoteMarkdownProps = {
  content: string;
  /** When set, GFM task checkboxes update this markdown (e.g. persist to the note). */
  onContentChange?: (content: string) => void;
};

type EngineProps = {
  sourceContent: string;
  displayContent: string;
  onContentChange?: (content: string) => void;
};

const MarkdownEngine = lazy(async () => {
  const { Markdown, remarkGfm } = await loadMarkdownRuntime();

  function Engine({
    sourceContent,
    displayContent,
    onContentChange,
  }: EngineProps) {
    const components = useMemo<Components>(
      () =>
        createStickyNoteMarkdownComponents({
          sourceContent,
          displayContent,
          onContentChange,
        }),
      [displayContent, onContentChange, sourceContent],
    );

    return (
      <div
        data-testid="sticky-note-markdown"
        data-risn-md=""
        className={MARKDOWN_WRAPPER_CLASS}
      >
        <Markdown remarkPlugins={[remarkGfm]} components={components}>
          {displayContent}
        </Markdown>
      </div>
    );
  }

  return { default: Engine };
});

function MarkdownFallback({ content }: { content: string }) {
  return (
    <div
      data-testid="sticky-note-markdown"
      data-risn-md=""
      className={MARKDOWN_WRAPPER_CLASS}
    >
      <div className="risn:whitespace-pre-wrap">{content}</div>
    </div>
  );
}

export function StickyNoteMarkdown({
  content,
  onContentChange,
}: StickyNoteMarkdownProps) {
  const markdown = useMemo(() => unjamMarkdownTables(content), [content]);

  return (
    <Suspense fallback={<MarkdownFallback content={markdown} />}>
      <MarkdownEngine
        sourceContent={content}
        displayContent={markdown}
        onContentChange={onContentChange}
      />
    </Suspense>
  );
}
