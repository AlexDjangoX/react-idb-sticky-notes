export const PASTEL_PAPER_COLOR_CLASSES = [
  "bg-yellow-100 dark:bg-yellow-300",
  "bg-green-100 dark:bg-green-300",
  "bg-blue-100 dark:bg-blue-300",
  "bg-pink-100 dark:bg-pink-300",
  "bg-purple-100 dark:bg-purple-300",
  "bg-orange-100 dark:bg-orange-300",
] as const;

export const STICKY_HEADER_HEIGHT = 60;
export const STICKY_CONTROLS_HEIGHT = 60;
export const STICKY_MIN_SIZE = 150;
/**
 * Preferred header width: palette capsule + copy + edit + visibility + delete
 * at size-7. Clamp may go below this when the viewport is narrower; the header
 * wraps so controls stay reachable.
 */
export const STICKY_MIN_WIDTH = 280;
export const STICKY_MAX_SIZE = 800;
export const STICKY_DEFAULT_SIZE = 200;
export const STICKY_DEFAULT_WIDTH = 280;
export const STICKY_CONTENT_PERSIST_DEBOUNCE_MS = 250;
export const STICKY_NOTE_COPY_FEEDBACK_MS = 2000;
export const STICKY_NOTE_CONTENT_MAX = 50_000;

export const STICKY_DOCK_TITLE_CLASS =
  "block min-w-0 w-full truncate text-sm text-gray-800 dark:text-gray-200";

export const STICKY_DOCK_CREATED_AT_CLASS =
  "shrink-0 text-xs whitespace-nowrap tabular-nums text-gray-500 dark:text-gray-400";

export const STICKY_NOTE_COLOR_CLASSES = PASTEL_PAPER_COLOR_CLASSES;

export const STICKY_NOTE_ERROR = {
  validation: "Validation failed",
  notFound: "Sticky note not found",
  quota: "Storage quota exceeded",
} as const;

/** Dock panel — frosted window chrome. Notes do not use this fill. */
export const STICKY_CHROME_SURFACE_CLASS =
  "overflow-hidden rounded-xl border border-gray-200 bg-white/95 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-900/95";

export const STICKY_CHROME_HEADER_CLASS =
  "flex items-center justify-between gap-2 border-b border-gray-200 dark:border-gray-700";

export const STICKY_CHROME_ICON_BUTTON_CLASS = "size-7 shrink-0 p-0";

export const STICKY_CHROME_ICON_GLYPH_CLASS = "size-3.5";

/**
 * Note card: same radius, border and shadow as the dock. Paper fill comes from
 * the selected pastel so the header is not a white title bar on a colored body.
 */
export const STICKY_NOTE_SURFACE_CLASS =
  "overflow-hidden rounded-xl border border-gray-200 shadow-xl dark:border-gray-700";

/**
 * Toolbar on the paper. Frosted so it shares the dock's chrome language while
 * the note still reads as one colored object.
 */
export const STICKY_NOTE_HEADER_CLASS =
  "flex flex-wrap items-center justify-between gap-2 border-b border-black/10 bg-white/45 px-3 py-2 backdrop-blur-sm dark:border-black/15 dark:bg-white/30";

/** Equal-height capsules for the palette and the action cluster. */
export const STICKY_NOTE_HEADER_ISLAND_CLASS =
  "flex h-8 shrink-0 items-center rounded-full bg-white/75 px-1.5 ring-1 ring-black/10 dark:bg-white/55 dark:ring-black/10";

/**
 * One muted ink for copy / edit / visibility. `IconButton` defaults to
 * rounded-md gray hover; `!` beats that without a Tailwind merge helper.
 * Delete stays the shared danger control.
 */
export const STICKY_NOTE_HEADER_ACTION_BUTTON_CLASS =
  "size-7 shrink-0 rounded-full p-0 !rounded-full !text-gray-600 hover:!bg-black/10 hover:!text-gray-900 dark:!text-gray-800 dark:hover:!bg-black/10 dark:hover:!text-gray-950";

export const STICKY_NOTE_HEADER_ACTION_GLYPH_CLASS = "size-3.5 shrink-0";

export const STICKY_NOTE_HEADER_COPIED_ACTION_CLASS =
  "!text-emerald-600 hover:!text-emerald-700 dark:!text-emerald-700 dark:hover:!text-emerald-800";
