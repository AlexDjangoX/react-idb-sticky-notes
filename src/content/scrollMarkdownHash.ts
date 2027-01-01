const MARKDOWN_ROOT = '[data-testid="sticky-note-markdown"]';

/** Parse a same-document hash href (`#id`) into a decoded element id. */
export function hashIdFromHref(href: string): string | null {
  if (!href.startsWith("#") || href.length < 2) return null;
  const raw = href.slice(1);
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export function findMarkdownHashTarget(
  from: Element,
  href: string,
): Element | null {
  const id = hashIdFromHref(href);
  if (!id) return null;
  const root = from.closest(MARKDOWN_ROOT);
  if (!root) return null;
  try {
    return root.querySelector(`#${CSS.escape(id)}`);
  } catch {
    return null;
  }
}

/** Scroll a footnote (or other in-note hash) into view without changing the page URL. */
export function scrollMarkdownHash(from: Element, href: string): boolean {
  const target = findMarkdownHashTarget(from, href);
  if (!target) return false;
  target.scrollIntoView({ block: "start", inline: "nearest" });
  return true;
}
