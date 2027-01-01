import type { Element } from "hast";
import {
  lazy,
  Suspense,
  useMemo,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";

import type { Components } from "react-markdown";

import { cn } from "../lib/cn";
import { loadMarkdownRuntime } from "./markdownRuntime";
import { MarkdownTaskLineContext } from "./markdownTaskLineContext";
import { unjamMarkdownTables } from "./markdownTable";
import {
  isMarkdownTaskCheckboxProps,
  MarkdownTaskCheckbox,
} from "./markdownTaskCheckbox";
import { scrollMarkdownHash } from "./scrollMarkdownHash";

type MarkdownElementProps = {
  children?: ReactNode;
  node?: Element;
};

const TIGHT = {
  p: "risn:mt-0 risn:mb-1.5 risn:leading-snug risn:last:mb-0",
  ul: "risn:mt-0 risn:mb-0 risn:list-disc risn:space-y-2 risn:pl-4",
  ol: "risn:mt-0 risn:mb-0 risn:list-decimal risn:space-y-2 risn:pl-5",
  li: "risn:mt-0 risn:mb-0 risn:pl-0 risn:leading-snug",
} as const;

const ON_LIGHT = {
  h1: "risn:mt-4 risn:mb-2 risn:text-base risn:font-bold risn:text-purple-700 risn:first:mt-0",
  h2: "risn:mt-3 risn:mb-2 risn:text-sm risn:font-bold risn:text-purple-600 risn:first:mt-0",
  h3: "risn:mt-3 risn:mb-1 risn:text-sm risn:font-semibold risn:text-gray-800 risn:first:mt-0",
  h4: "risn:mt-2 risn:mb-1 risn:text-sm risn:font-semibold risn:text-gray-700",
  strong: "risn:font-semibold risn:text-gray-900",
  em: "risn:text-purple-600 risn:italic",
  code: "risn:rounded-sm risn:bg-purple-100 risn:px-1.5 risn:py-0.5 risn:font-mono risn:text-xs risn:text-purple-800",
  pre: "risn:my-2 risn:overflow-x-auto risn:rounded-lg risn:border risn:border-gray-200 risn:bg-gray-100 risn:p-3 risn:text-xs risn:text-gray-900",
  tableWrap: "risn:my-3 risn:overflow-x-auto risn:rounded-lg risn:border risn:border-gray-300",
  thead: "risn:bg-purple-100",
  tbody: "risn:divide-y risn:divide-gray-200",
  tr: "risn:hover:bg-black/5",
  th: "risn:px-3 risn:py-2 risn:text-left risn:font-semibold risn:text-purple-800",
  td: "risn:px-3 risn:py-2 risn:text-gray-800",
  hr: "risn:my-4 risn:border-gray-300",
  blockquote:
    "risn:my-2 risn:border-l-4 risn:border-purple-500 risn:pl-3 risn:text-gray-700 risn:italic",
  a: "risn:text-purple-700 risn:underline risn:hover:text-purple-900",
} as const;

const WRAPPER_CLASS = "risn:max-w-none risn:text-gray-900";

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

function isTaskListItemNode(node: Element | undefined): boolean {
  const first = node?.children?.[0];
  return (
    first?.type === "element" &&
    first.tagName === "input" &&
    first.properties?.type === "checkbox"
  );
}

function MarkdownLink({
  href,
  children,
  node: _node,
  className,
  onClick,
  ...props
}: ComponentProps<"a"> & MarkdownElementProps) {
  const isHash = Boolean(href?.startsWith("#"));

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || !isHash || !href) return;
    event.preventDefault();
    event.stopPropagation();
    scrollMarkdownHash(event.currentTarget, href);
  };

  return (
    <a
      {...props}
      href={href}
      className={cn(ON_LIGHT.a, className)}
      target={isHash ? undefined : "_blank"}
      rel={isHash ? undefined : "noopener noreferrer"}
      onClick={handleClick}
    >
      {children}
    </a>
  );
}

const MarkdownEngine = lazy(async () => {
  const { Markdown, remarkGfm } = await loadMarkdownRuntime();

  function Engine({
    sourceContent,
    displayContent,
    onContentChange,
  }: EngineProps) {
    const components = useMemo<Components>(
      () => ({
            h1: ({ children }) => <h1 className={ON_LIGHT.h1}>{children}</h1>,
            h2: ({ children }) => <h2 className={ON_LIGHT.h2}>{children}</h2>,
            h3: ({ children }) => <h3 className={ON_LIGHT.h3}>{children}</h3>,
            h4: ({ children }) => <h4 className={ON_LIGHT.h4}>{children}</h4>,
            p: ({ children }) => <p className={TIGHT.p}>{children}</p>,
            ul: ({ children }) => <ul className={TIGHT.ul}>{children}</ul>,
            ol: ({ children }) => <ol className={TIGHT.ol}>{children}</ol>,
            li: ({
              children,
              node,
              id,
            }: MarkdownElementProps & { id?: string }) => {
              const taskLine = isTaskListItemNode(node)
                ? node?.position?.start?.line
                : undefined;
              const listItem = (
                <li id={id} className={TIGHT.li}>
                  {children}
                </li>
              );
              if (taskLine === undefined) return listItem;
              return (
                <MarkdownTaskLineContext.Provider value={taskLine}>
                  {listItem}
                </MarkdownTaskLineContext.Provider>
              );
            },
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
                <table className="risn:min-w-full risn:border-collapse risn:text-xs">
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
              <blockquote className={ON_LIGHT.blockquote}>
                {children}
              </blockquote>
            ),
            a: MarkdownLink,
            img: ({ src, alt }) => (
              <img
                src={src}
                alt={alt ?? ""}
                referrerPolicy="no-referrer"
                className="risn:my-1.5 risn:block risn:h-auto risn:max-h-16 risn:max-w-full risn:rounded-sm"
              />
            ),
            input: (inputProps: ComponentProps<"input">) => {
              if (!isMarkdownTaskCheckboxProps(inputProps)) {
                const { type, ...rest } = inputProps;
                return <input type={type} {...rest} />;
              }
              return (
                <MarkdownTaskCheckbox
                  checked={Boolean(inputProps.checked)}
                  sourceContent={sourceContent}
                  displayContent={displayContent}
                  onContentChange={onContentChange}
                />
              );
            },
          }),
      [displayContent, onContentChange, sourceContent],
    );

    return (
      <div data-testid="sticky-note-markdown" className={WRAPPER_CLASS}>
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
    <div data-testid="sticky-note-markdown" className={WRAPPER_CLASS}>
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
