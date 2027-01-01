import type { ReactNode } from "react";

import { MARKDOWN_ON_LIGHT } from "../../content/markdownClasses";
import { useStickyNotesMessages } from "../../i18n/MessagesContext";
import { cn } from "../../lib/cn";
import {
  STICKY_NOTE_HEADER_ACTION_BUTTON_CLASS,
  STICKY_NOTE_HEADER_ACTION_GLYPH_CLASS,
  STICKY_NOTES_HELP_POPOVER_CONTENT_CLASS,
} from "../../model/constants";
import { CircleAlert } from "../../ui/icons";
import { Popover } from "../../ui/Popover";

type StickyNoteMarkdownHelpProps = {
  onActivate?: () => void;
};

type HelpExample = {
  markdown: string;
  resultText: string;
  result: ReactNode;
};

const PREVIEW_LINE =
  "risn:flex risn:h-5 risn:items-center risn:overflow-hidden";

const HELP_EXAMPLES: readonly HelpExample[] = [
  {
    markdown: "# heading",
    resultText: "heading",
    result: (
      <span className="risn:text-sm risn:font-bold risn:text-purple-700">
        heading
      </span>
    ),
  },
  {
    markdown: "**bold**",
    resultText: "bold",
    result: <strong className={MARKDOWN_ON_LIGHT.strong}>bold</strong>,
  },
  {
    markdown: "*italic*",
    resultText: "italic",
    result: <em className={MARKDOWN_ON_LIGHT.em}>italic</em>,
  },
  {
    markdown: "~~strike~~",
    resultText: "strike",
    result: <s>strike</s>,
  },
  {
    markdown: "`code`",
    resultText: "code",
    result: <code className={MARKDOWN_ON_LIGHT.code}>code</code>,
  },
  {
    markdown: "[text](url)",
    resultText: "text",
    result: <span className={MARKDOWN_ON_LIGHT.a}>text</span>,
  },
  {
    markdown: "![alt](url)",
    resultText: "alt",
    result: (
      <span className="risn:inline-flex risn:size-4 risn:items-center risn:justify-center risn:rounded-sm risn:bg-black/10 risn:text-[9px] risn:text-gray-600">
        alt
      </span>
    ),
  },
  {
    markdown: "- list",
    resultText: "list",
    result: <span>• list</span>,
  },
  {
    markdown: "1. numbered",
    resultText: "numbered",
    result: <span>1. numbered</span>,
  },
  {
    markdown: "- [ ] task",
    resultText: "task",
    result: (
      <span className="risn:inline-flex risn:items-center risn:gap-1">
        <span
          aria-hidden
          className="risn:inline-block risn:size-3 risn:rounded-[3px] risn:border risn:border-stone-500 risn:bg-white"
        />
        task
      </span>
    ),
  },
  {
    markdown: "[^1] footnote",
    resultText: "footnote",
    result: (
      <span>
        footnote
        <span
          className={cn(
            MARKDOWN_ON_LIGHT.a,
            "risn:align-super risn:text-[9px]",
          )}
        >
          1
        </span>
      </span>
    ),
  },
  {
    markdown: "> quote",
    resultText: "quote",
    result: (
      <span className="risn:border-l-2 risn:border-purple-500 risn:pl-1.5 risn:text-gray-700 risn:italic">
        quote
      </span>
    ),
  },
  {
    markdown: "---",
    resultText: "---",
    result: (
      <span className="risn:block risn:w-10 risn:border-t risn:border-gray-300" />
    ),
  },
];

function MarkdownHelpCheatsheet({
  intro,
  markdownCol,
  resultCol,
}: {
  intro: string;
  markdownCol: string;
  resultCol: string;
}) {
  const tableMarkdown = [
    `| ${markdownCol} | ${resultCol} |`,
    "| -------- | ------ |",
    `| ${HELP_EXAMPLES[0]!.markdown} | ${HELP_EXAMPLES[0]!.resultText} |`,
  ].join("\n");

  return (
    <div className="risn:grid risn:gap-2">
      <p
        data-testid="sticky-note-markdown-help-intro"
        className="risn:text-[11px] risn:leading-snug risn:text-slate-600 risn:dark:text-slate-300"
      >
        {intro}
      </p>
      <pre
        data-testid="sticky-note-markdown-help-source"
        className="risn:overflow-hidden risn:rounded-md risn:bg-black/5 risn:px-2 risn:py-1.5 risn:font-mono risn:text-[10px] risn:leading-snug risn:whitespace-pre risn:text-current"
      >
        {tableMarkdown}
      </pre>
      <div className={cn(MARKDOWN_ON_LIGHT.tableWrap, "risn:my-0")}>
        <table
          data-testid="sticky-note-markdown-help-table"
          className="risn:w-full risn:border-collapse risn:text-left"
        >
          <thead className={MARKDOWN_ON_LIGHT.thead}>
            <tr>
              <th className="risn:px-2 risn:py-1 risn:font-semibold risn:text-purple-800">
                {markdownCol}
              </th>
              <th className="risn:px-2 risn:py-1 risn:font-semibold risn:text-purple-800">
                {resultCol}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr className="risn:align-top">
              <td className="risn:px-2 risn:py-1 risn:font-mono risn:text-[11px] risn:leading-none">
                <div className="risn:grid risn:gap-0.5">
                  {HELP_EXAMPLES.map((example) => (
                    <div key={example.markdown} className={PREVIEW_LINE}>
                      {example.markdown}
                    </div>
                  ))}
                </div>
              </td>
              <td className="risn:px-2 risn:py-1 risn:leading-none">
                <div className="risn:grid risn:gap-0.5">
                  {HELP_EXAMPLES.map((example) => (
                    <div key={example.markdown} className={PREVIEW_LINE}>
                      {example.result}
                    </div>
                  ))}
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function StickyNoteMarkdownHelp({
  onActivate,
}: StickyNoteMarkdownHelpProps) {
  const messages = useStickyNotesMessages();
  const cheatsheet = (
    <MarkdownHelpCheatsheet
      intro={messages.markdownHelpIntro}
      markdownCol={messages.markdownHelpMarkdownCol}
      resultCol={messages.markdownHelpResultCol}
    />
  );

  return (
    <Popover
      content={cheatsheet}
      contentTestId="sticky-note-markdown-help-popover"
      contentClassName={STICKY_NOTES_HELP_POPOVER_CONTENT_CLASS}
    >
      <button
        type="button"
        data-testid="sticky-note-markdown-help"
        onPointerDown={() => onActivate?.()}
        aria-label={messages.markdownHelpAria}
        className={cn(
          "risn:inline-flex risn:items-center risn:justify-center risn:rounded-md",
          STICKY_NOTE_HEADER_ACTION_BUTTON_CLASS,
        )}
      >
        <CircleAlert
          className={STICKY_NOTE_HEADER_ACTION_GLYPH_CLASS}
          strokeWidth={2.25}
        />
      </button>
    </Popover>
  );
}
