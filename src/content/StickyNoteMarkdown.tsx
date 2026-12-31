import { useMemo } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { unjamMarkdownTables } from './markdownTable';

const TIGHT = {
  p: 'mt-0 mb-1.5 leading-snug last:mb-0',
  ul: 'mt-0 mb-0 list-disc space-y-2 pl-4',
  ol: 'mt-0 mb-0 list-decimal space-y-2 pl-5',
  li: 'mt-0 mb-0 pl-0 leading-snug',
} as const;

const ON_LIGHT = {
  h1: 'mt-4 mb-2 text-base font-bold text-purple-700 first:mt-0',
  h2: 'mt-3 mb-2 text-sm font-bold text-purple-600 first:mt-0',
  h3: 'mt-3 mb-1 text-sm font-semibold text-gray-800 first:mt-0',
  h4: 'mt-2 mb-1 text-sm font-semibold text-gray-700',
  strong: 'font-semibold text-gray-900',
  em: 'text-purple-600 italic',
  code: 'rounded-sm bg-purple-100 px-1.5 py-0.5 font-mono text-xs text-purple-800',
  pre: 'my-2 overflow-x-auto rounded-lg border border-gray-200 bg-gray-100 p-3 text-xs text-gray-900',
  tableWrap: 'my-3 overflow-x-auto rounded-lg border border-gray-300',
  thead: 'bg-purple-100',
  tbody: 'divide-y divide-gray-200',
  tr: 'hover:bg-black/5',
  th: 'px-3 py-2 text-left font-semibold text-purple-800',
  td: 'px-3 py-2 text-gray-800',
  hr: 'my-4 border-gray-300',
  blockquote: 'my-2 border-l-4 border-purple-500 pl-3 text-gray-700 italic',
  a: 'text-purple-700 underline hover:text-purple-900',
} as const;

type StickyNoteMarkdownProps = {
  content: string;
};

export function StickyNoteMarkdown({ content }: StickyNoteMarkdownProps) {
  const markdown = useMemo(() => unjamMarkdownTables(content), [content]);

  return (
    <div
      data-testid="sticky-note-markdown"
      className="max-w-none text-gray-900"
    >
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => <h1 className={ON_LIGHT.h1}>{children}</h1>,
          h2: ({ children }) => <h2 className={ON_LIGHT.h2}>{children}</h2>,
          h3: ({ children }) => <h3 className={ON_LIGHT.h3}>{children}</h3>,
          h4: ({ children }) => <h4 className={ON_LIGHT.h4}>{children}</h4>,
          p: ({ children }) => <p className={TIGHT.p}>{children}</p>,
          ul: ({ children }) => <ul className={TIGHT.ul}>{children}</ul>,
          ol: ({ children }) => <ol className={TIGHT.ol}>{children}</ol>,
          li: ({ children }) => <li className={TIGHT.li}>{children}</li>,
          strong: ({ children }) => (
            <strong className={ON_LIGHT.strong}>{children}</strong>
          ),
          em: ({ children }) => <em className={ON_LIGHT.em}>{children}</em>,
          code: ({ children }) => (
            <code className={ON_LIGHT.code}>{children}</code>
          ),
          pre: ({ children }) => (
            <pre className={ON_LIGHT.pre}>{children}</pre>
          ),
          table: ({ children }) => (
            <div className={ON_LIGHT.tableWrap}>
              <table className="min-w-full border-collapse text-xs">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className={ON_LIGHT.thead}>{children}</thead>
          ),
          tbody: ({ children }) => (
            <tbody className={ON_LIGHT.tbody}>{children}</tbody>
          ),
          tr: ({ children }) => <tr className={ON_LIGHT.tr}>{children}</tr>,
          th: ({ children }) => <th className={ON_LIGHT.th}>{children}</th>,
          td: ({ children }) => <td className={ON_LIGHT.td}>{children}</td>,
          hr: () => <hr className={ON_LIGHT.hr} />,
          blockquote: ({ children }) => (
            <blockquote className={ON_LIGHT.blockquote}>{children}</blockquote>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              className={ON_LIGHT.a}
              target="_blank"
              rel="noopener noreferrer"
            >
              {children}
            </a>
          ),
        }}
      >
        {markdown}
      </Markdown>
    </div>
  );
}
