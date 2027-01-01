import { hasJammedMarkdownTable, hasMarkdownTable } from "./markdownTable";

const STRONG_MARKDOWN_PATTERNS = [
  /^#{1,6}\s+\S/m,
  /^\s*[-*+]\s+\S/m,
  /^\s*\d+\.\s+\S/m,
  /^\s*>\s+\S/m,
  /^```/m,
  /^\s*-{3,}\s*\|/m,
] as const;

const WEAK_MARKDOWN_PATTERNS = [
  /(?<![\w*])\*\*[^*\n]+\*\*(?![\w*])/,
  /(?<![\w*])__[^_\n]+__(?![\w*(])/,
  /\[[^\]]+\]\([^)]+\)/,
  /^-{3,}$|^\*{3,}$/m,
] as const;

export function looksLikeMarkdown(content: string): boolean {
  const trimmed = content.trim();
  if (!trimmed) return false;

  if (STRONG_MARKDOWN_PATTERNS.some((pattern) => pattern.test(trimmed))) {
    return true;
  }

  if (hasMarkdownTable(trimmed) || hasJammedMarkdownTable(trimmed)) {
    return true;
  }

  const weakHits = WEAK_MARKDOWN_PATTERNS.filter((pattern) =>
    pattern.test(trimmed),
  ).length;

  if (weakHits >= 2) return true;
  if (trimmed.includes("\n") && weakHits >= 1) return true;

  return false;
}
