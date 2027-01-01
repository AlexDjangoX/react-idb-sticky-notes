import type { Element } from "hast";
import type { ComponentProps, MouseEvent, ReactNode } from "react";

import type { Components } from "react-markdown";

import { cn } from "../lib/cn";
import { MARKDOWN_ON_LIGHT, MARKDOWN_TIGHT } from "./markdownClasses";
import { MarkdownTaskLineContext } from "./markdownTaskLineContext";
import {
  isMarkdownTaskCheckboxProps,
  MarkdownTaskCheckbox,
} from "./markdownTaskCheckbox";
import { scrollMarkdownHash } from "./scrollMarkdownHash";

type MarkdownElementProps = {
  children?: ReactNode;
  node?: Element;
};

export function isTaskListItemNode(node: Element | undefined): boolean {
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
      className={cn(MARKDOWN_ON_LIGHT.a, className)}
      target={isHash ? undefined : "_blank"}
      rel={isHash ? undefined : "noopener noreferrer"}
      onClick={handleClick}
    >
      {children}
    </a>
  );
}

export function createStickyNoteMarkdownComponents({
  sourceContent,
  displayContent,
  onContentChange,
}: {
  sourceContent: string;
  displayContent: string;
  onContentChange?: (content: string) => void;
}): Components {
  return {
    h1: ({ children }) => <h1 className={MARKDOWN_ON_LIGHT.h1}>{children}</h1>,
    h2: ({ children }) => <h2 className={MARKDOWN_ON_LIGHT.h2}>{children}</h2>,
    h3: ({ children }) => <h3 className={MARKDOWN_ON_LIGHT.h3}>{children}</h3>,
    h4: ({ children }) => <h4 className={MARKDOWN_ON_LIGHT.h4}>{children}</h4>,
    p: ({ children }) => <p className={MARKDOWN_TIGHT.p}>{children}</p>,
    ul: ({ children, className }) => (
      <ul
        className={cn(
          MARKDOWN_TIGHT.ul,
          className,
          className?.includes("contains-task-list") &&
            "risn:list-none risn:pl-1",
        )}
      >
        {children}
      </ul>
    ),
    ol: ({ children }) => <ol className={MARKDOWN_TIGHT.ol}>{children}</ol>,
    li: ({ children, node, id }: MarkdownElementProps & { id?: string }) => {
      const taskLine = isTaskListItemNode(node)
        ? node?.position?.start?.line
        : undefined;
      const listItem = (
        <li
          id={id}
          className={cn(
            MARKDOWN_TIGHT.li,
            taskLine !== undefined && "risn:list-none",
          )}
        >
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
      <strong className={MARKDOWN_ON_LIGHT.strong}>{children}</strong>
    ),
    em: ({ children }) => <em className={MARKDOWN_ON_LIGHT.em}>{children}</em>,
    code: ({ children }) => (
      <code className={MARKDOWN_ON_LIGHT.code}>{children}</code>
    ),
    pre: ({ children }) => (
      <pre className={MARKDOWN_ON_LIGHT.pre}>{children}</pre>
    ),
    table: ({ children }) => (
      <div className={MARKDOWN_ON_LIGHT.tableWrap}>
        <table className="risn:min-w-full risn:border-collapse risn:text-xs">
          {children}
        </table>
      </div>
    ),
    thead: ({ children }) => <thead>{children}</thead>,
    tbody: ({ children }) => (
      <tbody className={MARKDOWN_ON_LIGHT.tbody}>{children}</tbody>
    ),
    tr: ({ children }) => <tr className={MARKDOWN_ON_LIGHT.tr}>{children}</tr>,
    th: ({ children }) => <th className={MARKDOWN_ON_LIGHT.th}>{children}</th>,
    td: ({ children }) => <td className={MARKDOWN_ON_LIGHT.td}>{children}</td>,
    hr: () => <hr className={MARKDOWN_ON_LIGHT.hr} />,
    blockquote: ({ children }) => (
      <blockquote className={MARKDOWN_ON_LIGHT.blockquote}>
        {children}
      </blockquote>
    ),
    a: MarkdownLink,
    img: ({ src, alt }) => (
      <img
        src={src}
        alt={alt ?? ""}
        referrerPolicy="no-referrer"
        className="risn:my-0.5 risn:inline-block risn:h-auto risn:max-h-16 risn:max-w-full risn:rounded-sm risn:align-middle"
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
  };
}
