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

const TABLE_DIVIDER_ROW = /^\s*\|?\s*:?-{3,}.*\|/;

function hasMarkdownTable(content: string): boolean {
  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length - 1; i += 1) {
    const header = lines[i] ?? '';
    const divider = lines[i + 1] ?? '';
    if (
      header.includes('|') &&
      !TABLE_DIVIDER_ROW.test(header) &&
      TABLE_DIVIDER_ROW.test(divider)
    ) {
      return true;
    }
  }
  return false;
}

export function looksLikeMarkdown(content: string): boolean {
  const trimmed = content.trim();
  if (!trimmed) return false;

  if (STRONG_MARKDOWN_PATTERNS.some((pattern) => pattern.test(trimmed))) {
    return true;
  }

  if (hasMarkdownTable(trimmed)) {
    return true;
  }

  const weakHits = WEAK_MARKDOWN_PATTERNS.filter((pattern) =>
    pattern.test(trimmed),
  ).length;

  if (weakHits >= 2) return true;
  if (trimmed.includes('\n') && weakHits >= 1) return true;

  return false;
}
