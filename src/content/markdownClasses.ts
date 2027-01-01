export const MARKDOWN_TIGHT = {
  p: "risn:mt-0 risn:mb-1.5 risn:leading-snug risn:last:mb-0",
  ul: "risn:mt-0 risn:mb-0 risn:list-disc risn:space-y-2 risn:pl-4",
  ol: "risn:mt-0 risn:mb-0 risn:list-decimal risn:space-y-2 risn:pl-5",
  li: "risn:mt-0 risn:mb-0 risn:pl-0 risn:leading-snug",
} as const;

export const MARKDOWN_ON_LIGHT = {
  h1: "risn:mt-4 risn:mb-2 risn:text-base risn:font-bold risn:text-purple-700 risn:first:mt-0",
  h2: "risn:mt-3 risn:mb-2 risn:text-sm risn:font-bold risn:text-purple-600 risn:first:mt-0",
  h3: "risn:mt-3 risn:mb-1 risn:text-sm risn:font-semibold risn:text-gray-800 risn:first:mt-0",
  h4: "risn:mt-2 risn:mb-1 risn:text-sm risn:font-semibold risn:text-gray-700",
  strong: "risn:font-semibold risn:text-gray-900",
  em: "risn:text-purple-600 risn:italic",
  code: "risn:rounded-sm risn:bg-purple-100 risn:px-1.5 risn:py-0.5 risn:font-mono risn:text-xs risn:text-purple-800",
  pre: "risn:my-2 risn:overflow-x-auto risn:rounded-lg risn:border risn:border-gray-200 risn:bg-gray-100 risn:p-3 risn:text-xs risn:text-gray-900",
  tableWrap:
    "risn:my-3 risn:overflow-x-auto risn:rounded-lg risn:border risn:border-gray-300",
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

export const MARKDOWN_WRAPPER_CLASS = "risn:max-w-none risn:text-gray-900";
