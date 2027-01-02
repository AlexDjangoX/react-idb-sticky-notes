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

const TABLE_EXAMPLE = "| # heading | heading |";

const HELP_EXAMPLES: ReadonlyArray<[markdown: string, result: ReactNode]> = [
  [
    "# heading",
    <span className="risn-md-heading risn:text-sm risn:font-bold">
      heading
    </span>,
  ],
  ["**bold**", <strong className={MARKDOWN_ON_LIGHT.strong}>bold</strong>],
  ["*italic*", <em className={MARKDOWN_ON_LIGHT.em}>italic</em>],
  ["~~strike~~", <s>strike</s>],
  ["`code`", <code className={MARKDOWN_ON_LIGHT.code}>code</code>],
  ["[text](url)", <span className={MARKDOWN_ON_LIGHT.a}>text</span>],
  [
    "![alt](url)",
    <span className="risn:inline-flex risn:size-4 risn:items-center risn:justify-center risn:rounded-sm risn:bg-black/10 risn:text-[9px] risn:text-gray-600">
      alt
    </span>,
  ],
  ["- list", <span>• list</span>],
  ["1. numbered", <span>1. numbered</span>],
  [
    "- [ ] task",
    <span className="risn:inline-flex risn:items-center risn:gap-1">
      <span
        aria-hidden
        className="risn:inline-block risn:size-3 risn:rounded-[3px] risn:border risn:border-stone-500 risn:bg-white"
      />
      task
    </span>,
  ],
  [
    "[^1] footnote",
    <span>
      footnote
      <span
        className={cn(MARKDOWN_ON_LIGHT.a, "risn:align-super risn:text-[9px]")}
      >
        1
      </span>
    </span>,
  ],
  [
    "> quote",
    <span className="risn-md-quote risn:border-l-2 risn:pl-1.5 risn:italic">
      quote
    </span>,
  ],
  [
    "---",
    <span className="risn:block risn:w-10 risn:border-t risn:border-gray-300" />,
  ],
];

function ExampleColumn({
  column,
  className,
}: {
  column: 0 | 1;
  className?: string;
}) {
  return (
    <td className={cn("risn:px-2 risn:py-1 risn:leading-none", className)}>
      <div className="risn:grid risn:gap-0.5">
        {HELP_EXAMPLES.map((example) => (
          <div
            key={example[0]}
            className="risn:flex risn:h-5 risn:items-center risn:overflow-hidden"
          >
            {example[column]}
          </div>
        ))}
      </div>
    </td>
  );
}

function MarkdownHelpCheatsheet() {
  const {
    markdownHelpIntro: intro,
    markdownHelpMarkdownCol: markdownCol,
    markdownHelpResultCol: resultCol,
  } = useStickyNotesMessages();
  const tableMarkdown = `| ${markdownCol} | ${resultCol} |\n| -------- | ------ |\n${TABLE_EXAMPLE}`;

  return (
    <div className="risn:grid risn:gap-2" data-risn-md="">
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
          <thead>
            <tr>
              <th className="risn:px-2 risn:py-1 risn:font-semibold">
                {markdownCol}
              </th>
              <th className="risn:px-2 risn:py-1 risn:font-semibold">
                {resultCol}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr className="risn:align-top">
              <ExampleColumn
                column={0}
                className="risn:font-mono risn:text-[11px]"
              />
              <ExampleColumn column={1} />
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function StickyNoteMarkdownHelp() {
  const messages = useStickyNotesMessages();

  return (
    <Popover
      content={<MarkdownHelpCheatsheet />}
      contentTestId="sticky-note-markdown-help-popover"
      contentClassName={STICKY_NOTES_HELP_POPOVER_CONTENT_CLASS}
    >
      <button
        type="button"
        data-testid="sticky-note-markdown-help"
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
