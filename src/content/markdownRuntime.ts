import type { ComponentType } from "react";
import type { Options } from "react-markdown";

export type MarkdownRuntime = {
  Markdown: ComponentType<Options>;
  remarkGfm: NonNullable<Options["remarkPlugins"]>[number];
};

let loadPromise: Promise<MarkdownRuntime> | null = null;

export function loadMarkdownRuntime(): Promise<MarkdownRuntime> {
  loadPromise ??= Promise.all([
    import("react-markdown"),
    import("remark-gfm"),
  ]).then(([markdown, gfm]) => ({
    Markdown: markdown.default,
    remarkGfm: gfm.default,
  }));
  return loadPromise;
}
