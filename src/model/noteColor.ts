export const STICKY_NOTE_COLOR_TOKENS = [
  "yellow",
  "green",
  "blue",
  "pink",
  "purple",
  "orange",
] as const;

export type StickyNoteColorToken = (typeof STICKY_NOTE_COLOR_TOKENS)[number];

const LEGACY_COLOR_TO_TOKEN: Record<string, StickyNoteColorToken> = {
  "bg-yellow-100 dark:bg-yellow-300": "yellow",
  "bg-green-100 dark:bg-green-300": "green",
  "bg-blue-100 dark:bg-blue-300": "blue",
  "bg-pink-100 dark:bg-pink-300": "pink",
  "bg-purple-100 dark:bg-purple-300": "purple",
  "bg-orange-100 dark:bg-orange-300": "orange",
};

/** Prefixed paper fills for the compiled package CSS. */
export const STICKY_NOTE_COLOR_CLASSES: Record<StickyNoteColorToken, string> = {
  yellow: "risn:bg-yellow-100 risn:dark:bg-yellow-300",
  green: "risn:bg-green-100 risn:dark:bg-green-300",
  blue: "risn:bg-blue-100 risn:dark:bg-blue-300",
  pink: "risn:bg-pink-100 risn:dark:bg-pink-300",
  purple: "risn:bg-purple-100 risn:dark:bg-purple-300",
  orange: "risn:bg-orange-100 risn:dark:bg-orange-300",
};

export function isStickyNoteColorToken(
  value: string,
): value is StickyNoteColorToken {
  return (STICKY_NOTE_COLOR_TOKENS as readonly string[]).includes(value);
}

export function stickyNoteColorToken(color: string): StickyNoteColorToken {
  if (isStickyNoteColorToken(color)) return color;
  return LEGACY_COLOR_TO_TOKEN[color] ?? "yellow";
}

export function stickyNoteColorClass(color: string): string {
  return STICKY_NOTE_COLOR_CLASSES[stickyNoteColorToken(color)];
}
