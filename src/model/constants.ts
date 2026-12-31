export const PASTEL_PAPER_COLOR_CLASSES = [
  'bg-yellow-100 dark:bg-yellow-300',
  'bg-green-100 dark:bg-green-300',
  'bg-blue-100 dark:bg-blue-300',
  'bg-pink-100 dark:bg-pink-300',
  'bg-purple-100 dark:bg-purple-300',
  'bg-orange-100 dark:bg-orange-300',
] as const;

export const STICKY_HEADER_HEIGHT = 60;
export const STICKY_CONTROLS_HEIGHT = 60;
export const STICKY_MIN_SIZE = 150;
/**
 * Header is color well + copy + edit + visibility + delete (size-7 buttons).
 * Narrower than this clips the trash icon.
 */
export const STICKY_MIN_WIDTH = 280;
export const STICKY_MAX_SIZE = 800;
export const STICKY_DEFAULT_SIZE = 200;
export const STICKY_DEFAULT_WIDTH = 280;
export const STICKY_CONTENT_PERSIST_DEBOUNCE_MS = 250;
export const STICKY_NOTE_COPY_FEEDBACK_MS = 2000;
export const STICKY_NOTE_CONTENT_MAX = 50_000;

export const STICKY_DOCK_TITLE_CLASS =
  'block min-w-0 w-full truncate text-sm text-gray-800 dark:text-gray-200';

export const STICKY_DOCK_CREATED_AT_CLASS =
  'shrink-0 text-xs whitespace-nowrap tabular-nums text-gray-500 dark:text-gray-400';

export const STICKY_NOTE_COLOR_CLASSES = PASTEL_PAPER_COLOR_CLASSES;

export const STICKY_NOTE_ERROR = {
  validation: 'Validation failed',
  notFound: 'Sticky note not found',
  quota: 'Storage quota exceeded',
} as const;

/** Dock panel and note shell — one chrome language. */
export const STICKY_CHROME_SURFACE_CLASS =
  'overflow-hidden rounded-xl border border-gray-200 bg-white/95 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-900/95';

export const STICKY_CHROME_HEADER_CLASS =
  'flex items-center justify-between gap-2 border-b border-gray-200 dark:border-gray-700';

export const STICKY_CHROME_ICON_BUTTON_CLASS = 'size-7 shrink-0 p-0';

export const STICKY_CHROME_ICON_GLYPH_CLASS = 'size-3.5';

export const STICKY_CHROME_COPIED_ICON_BUTTON_CLASS =
  'text-emerald-600 dark:text-emerald-400';
