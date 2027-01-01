export const STICKY_HEADER_HEIGHT = 60;
export const STICKY_CONTROLS_HEIGHT = 60;
export const STICKY_MIN_SIZE = 150;
/**
 * Preferred header width: palette + markdown help + copy + edit + visibility +
 * confirm/cancel circles on one row. Clamp may go below this when the viewport
 * is narrower.
 */
export const STICKY_MIN_WIDTH = 300;
export const STICKY_MAX_SIZE = 800;
export const STICKY_DEFAULT_SIZE = 200;
/** New notes start at the header min width so clamp does not grow them on first paint. */
export const STICKY_DEFAULT_WIDTH = STICKY_MIN_WIDTH;
export const STICKY_CONTENT_PERSIST_DEBOUNCE_MS = 250;
export const STICKY_NOTE_COPY_FEEDBACK_MS = 2000;
export const STICKY_NOTE_CONTENT_MAX = 50_000;

export const STICKY_DOCK_TITLE_CLASS =
  "risn:block risn:min-w-0 risn:w-full risn:truncate risn:text-sm risn:text-gray-800 risn:dark:text-gray-200";

export const STICKY_DOCK_CREATED_AT_CLASS =
  "risn:shrink-0 risn:text-xs risn:whitespace-nowrap risn:tabular-nums risn:text-gray-500 risn:dark:text-gray-400";

export const STICKY_NOTE_ERROR = {
  validation: "Validation failed",
  quota: "Storage quota exceeded",
} as const;

/** Dock panel — frosted window chrome. Notes do not use this fill. */
export const STICKY_CHROME_SURFACE_CLASS =
  "risn:overflow-hidden risn:rounded-xl risn:border risn:border-gray-200 risn:bg-white/95 risn:shadow-xl risn:backdrop-blur-sm risn:dark:border-gray-700 risn:dark:bg-gray-900/95";

export const STICKY_CHROME_HEADER_CLASS =
  "risn:flex risn:items-center risn:justify-between risn:gap-2 risn:border-b risn:border-gray-200 risn:dark:border-gray-700";

export const STICKY_CHROME_ICON_BUTTON_CLASS =
  "risn:size-7 risn:shrink-0 risn:p-0";

export const STICKY_CHROME_ICON_GLYPH_CLASS = "risn:size-3.5";

/**
 * Note card: same radius, border and shadow as the dock. Paper fill comes from
 * the selected pastel so the header is not a white title bar on a colored body.
 */
export const STICKY_NOTE_SURFACE_CLASS =
  "risn:overflow-hidden risn:rounded-xl risn:border risn:border-gray-200 risn:shadow-xl risn:dark:border-gray-700";

/**
 * Toolbar on the paper. Frosted so it shares the dock's chrome language while
 * the note still reads as one colored object.
 */
export const STICKY_NOTE_HEADER_CLASS =
  "risn:flex risn:flex-nowrap risn:items-center risn:justify-between risn:gap-2 risn:border-b risn:border-black/10 risn:bg-white/45 risn:px-3 risn:py-2 risn:backdrop-blur-sm risn:dark:border-black/15 risn:dark:bg-white/30";

/** Equal-height capsules for the palette and the action cluster. */
export const STICKY_NOTE_HEADER_ISLAND_CLASS =
  "risn:flex risn:h-8 risn:shrink-0 risn:items-center risn:rounded-full risn:bg-white/75 risn:px-1.5 risn:ring-1 risn:ring-black/10 risn:dark:bg-white/55 risn:dark:ring-black/10";

/**
 * One muted ink for copy / edit / visibility. `IconButton` defaults to
 * rounded-md gray hover; `!` beats that without a Tailwind merge helper.
 * Delete stays the shared danger control.
 */
export const STICKY_NOTE_HEADER_ACTION_BUTTON_CLASS =
  "risn:size-7 risn:shrink-0 risn:rounded-full risn:p-0 risn:!rounded-full risn:!text-gray-600 risn:hover:!bg-black/10 risn:hover:!text-gray-900 risn:dark:!text-gray-800 risn:dark:hover:!bg-black/10 risn:dark:hover:!text-gray-950";

export const STICKY_NOTE_HEADER_ACTION_GLYPH_CLASS =
  "risn:size-3.5 risn:shrink-0";

export const STICKY_NOTE_HEADER_COPIED_ACTION_CLASS =
  "risn:!text-emerald-600 risn:hover:!text-emerald-700 risn:dark:!text-emerald-700 risn:dark:hover:!text-emerald-800";

/** Cheatsheet panel for the markdown help control. */
export const STICKY_NOTES_HELP_POPOVER_CONTENT_CLASS =
  "risn:h-fit risn:w-80 risn:max-w-[min(20rem,calc(100vw-1.5rem))] risn:overflow-hidden risn:p-2 risn:text-left risn:text-xs risn:leading-snug risn:whitespace-normal";
