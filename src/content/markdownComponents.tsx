import type { ComponentProps, MouseEvent, ReactNode } from "react";
import type { Components, ExtraProps } from "react-markdown";

import { cn } from "../lib/cn";
import { MARKDOWN_ON_LIGHT, MARKDOWN_TIGHT } from "./markdownClasses";
import { MarkdownTaskCheckbox, TaskLineContext } from "./markdownTaskCheckbox";
import { scrollMarkdownHash } from "./scrollMarkdownHash";

type StyledTag =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "p"
  | "ol"
  | "strong"
  | "em"
  | "code"
  | "pre"
  | "tbody"
  | "tr"
  | "th"
  | "td"
  | "hr"
  | "blockquote";

function styled(Tag: StyledTag, className: string) {
  return function StyledElement({ children }: { children?: ReactNode }) {
    return <Tag className={className}>{children}</Tag>;
  };
}

function isTaskListItem(node: ExtraProps["node"]): boolean {
  const first = node?.children[0];
  return (
    first?.type === "element" &&
    first.tagName === "input" &&
    first.properties.type === "checkbox"
  );
}

function MarkdownLink({
  href,
  children,
  node: _node,
  className,
  ...props
}: ComponentProps<"a"> & ExtraProps) {
  const isHash = Boolean(href?.startsWith("#"));

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isHash || !href) return;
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

export const markdownComponents: Components = {
  h1: styled("h1", MARKDOWN_ON_LIGHT.h1),
  h2: styled("h2", MARKDOWN_ON_LIGHT.h2),
  h3: styled("h3", MARKDOWN_ON_LIGHT.h3),
  h4: styled("h4", MARKDOWN_ON_LIGHT.h4),
  p: styled("p", MARKDOWN_TIGHT.p),
  ol: styled("ol", MARKDOWN_TIGHT.ol),
  strong: styled("strong", MARKDOWN_ON_LIGHT.strong),
  em: styled("em", MARKDOWN_ON_LIGHT.em),
  code: styled("code", MARKDOWN_ON_LIGHT.code),
  pre: styled("pre", MARKDOWN_ON_LIGHT.pre),
  tbody: styled("tbody", MARKDOWN_ON_LIGHT.tbody),
  tr: styled("tr", MARKDOWN_ON_LIGHT.tr),
  th: styled("th", MARKDOWN_ON_LIGHT.th),
  td: styled("td", MARKDOWN_ON_LIGHT.td),
  hr: styled("hr", MARKDOWN_ON_LIGHT.hr),
  blockquote: styled("blockquote", MARKDOWN_ON_LIGHT.blockquote),
  ul: ({ children, className }) => (
    <ul
      className={cn(
        MARKDOWN_TIGHT.ul,
        className,
        className?.includes("contains-task-list") && "risn:list-none risn:pl-1",
      )}
    >
      {children}
    </ul>
  ),
  li: ({ children, node, id }) => {
    const taskLine = isTaskListItem(node)
      ? node?.position?.start.line
      : undefined;
    const item = (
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
    if (taskLine === undefined) return item;
    return (
      <TaskLineContext.Provider value={taskLine}>
        {item}
      </TaskLineContext.Provider>
    );
  },
  table: ({ children }) => (
    <div className={MARKDOWN_ON_LIGHT.tableWrap}>
      <table className="risn:min-w-full risn:border-collapse risn:text-xs">
        {children}
      </table>
    </div>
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
  input: ({ node: _node, ...props }) =>
    props.type === "checkbox" ? (
      <MarkdownTaskCheckbox checked={Boolean(props.checked)} />
    ) : (
      <input {...props} />
    ),
};
