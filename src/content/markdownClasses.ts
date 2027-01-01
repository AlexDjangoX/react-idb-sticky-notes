export const MARKDOWN_TIGHT = {
  p: "risn:mt-0 risn:mb-1.5 risn:leading-snug risn:last:mb-0",
  ul: "risn:mt-0 risn:mb-0 risn:list-disc risn:space-y-2 risn:pl-4",
  ol: "risn:mt-0 risn:mb-0 risn:list-decimal risn:space-y-2 risn:pl-5",
  li: "risn:mt-0 risn:mb-0 risn:pl-0 risn:leading-snug",
} as const;

export const MARKDOWN_ON_LIGHT = {
  h1: "risn:mt-4 risn:mb-2 risn:text-base risn:font-bold risn:first:mt-0",
  h2: "risn:mt-3 risn:mb-2 risn:text-sm risn:font-bold risn:first:mt-0",
  h3: "risn:mt-3 risn:mb-1 risn:text-sm risn:font-semibold risn:first:mt-0",
  h4: "risn:mt-2 risn:mb-1 risn:text-sm risn:font-semibold",
  strong: "risn:font-semibold",
  em: "risn:italic",
  code: "risn:rounded-sm risn:px-1.5 risn:py-0.5 risn:font-mono risn:text-xs",
  pre: "risn:my-2 risn:overflow-x-auto risn:rounded-lg risn:border risn:border-gray-200 risn:bg-gray-100 risn:p-3 risn:text-xs",
  tableWrap:
    "risn:my-3 risn:overflow-x-auto risn:rounded-lg risn:border risn:border-gray-300",
  tbody: "risn:divide-y risn:divide-gray-200",
  tr: "risn:hover:bg-black/5",
  th: "risn:px-3 risn:py-2 risn:text-left risn:font-semibold",
  td: "risn:px-3 risn:py-2",
  hr: "risn:my-4 risn:border-gray-300",
  blockquote: "risn:my-2 risn:border-l-4 risn:pl-3 risn:italic",
  a: "risn:underline",
} as const;

export const MARKDOWN_WRAPPER_CLASS = "risn:max-w-none";
