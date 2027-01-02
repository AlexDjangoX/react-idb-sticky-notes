import { useMemo } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { MARKDOWN_WRAPPER_CLASS } from "./markdownClasses";
import { markdownComponents } from "./markdownComponents";
import { MarkdownContext } from "./markdownTaskCheckbox";

const REMARK_PLUGINS = [remarkGfm];

type MarkdownEngineProps = {
  source: string;
  preview: string;
  onChange?: (content: string) => void;
};

export default function MarkdownEngine({
  source,
  preview,
  onChange,
}: MarkdownEngineProps) {
  const context = useMemo(
    () => ({ source, preview, onChange }),
    [source, preview, onChange],
  );

  return (
    <div
      data-testid="sticky-note-markdown"
      data-risn-md=""
      className={MARKDOWN_WRAPPER_CLASS}
    >
      <MarkdownContext.Provider value={context}>
        <Markdown
          remarkPlugins={REMARK_PLUGINS}
          components={markdownComponents}
        >
          {preview}
        </Markdown>
      </MarkdownContext.Provider>
    </div>
  );
}
