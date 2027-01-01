import { createContext, useContext, type CSSProperties } from "react";

/**
 * Markdown ink on the paper. CSS colors (hex, `rgb()`, named, …).
 * Omit keys to keep the package defaults (purple headings, gray body).
 */
export type StickyNotesMarkdownColors = {
  /** h1–h4 and table header text. Distinct from `text` by default. */
  heading?: string;
  /** Body copy, lists, table cells, bold, and quotes. */
  text?: string;
  /** Emphasis, links, inline code, and quote bar. Defaults to `heading`. */
  accent?: string;
};

export const STICKY_NOTES_MARKDOWN_HEADING_VAR = "--risn-md-heading";
export const STICKY_NOTES_MARKDOWN_TEXT_VAR = "--risn-md-text";
export const STICKY_NOTES_MARKDOWN_ACCENT_VAR = "--risn-md-accent";

const EMPTY_MARKDOWN_COLORS: StickyNotesMarkdownColors = {};

export const StickyNotesMarkdownColorsContext =
  createContext<StickyNotesMarkdownColors>(EMPTY_MARKDOWN_COLORS);

export function useStickyNotesMarkdownColors(): StickyNotesMarkdownColors {
  return useContext(StickyNotesMarkdownColorsContext);
}

export function markdownColorsToStyle(
  colors: StickyNotesMarkdownColors | undefined,
): CSSProperties {
  if (!colors) return {};
  const style: Record<string, string> = {};
  if (colors.heading) {
    style[STICKY_NOTES_MARKDOWN_HEADING_VAR] = colors.heading;
  }
  if (colors.text) {
    style[STICKY_NOTES_MARKDOWN_TEXT_VAR] = colors.text;
  }
  if (colors.accent) {
    style[STICKY_NOTES_MARKDOWN_ACCENT_VAR] = colors.accent;
  }
  return style as CSSProperties;
}
