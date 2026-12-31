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
export const STICKY_MAX_SIZE = 800;
export const STICKY_DEFAULT_SIZE = 200;
export const STICKY_DEFAULT_WIDTH = STICKY_DEFAULT_SIZE + 32;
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

export const pastelPaperIconMotionClass =
  'group size-7 min-h-0 shrink-0 rounded-full p-0 transition-all duration-200 hover:shadow-sm active:scale-95 motion-reduce:transition-none motion-reduce:hover:shadow-none motion-reduce:active:scale-100 sm:size-8';

export const stickyNoteToolbarIconGlyphClass =
  'size-3.5 shrink-0 transition-transform duration-200 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100 sm:size-4';

export const stickyNoteToolbarCopyIconButtonClass = `${pastelPaperIconMotionClass} text-indigo-600 hover:bg-indigo-500/20 hover:text-indigo-800 dark:text-indigo-700 dark:hover:bg-indigo-500/25 dark:hover:text-indigo-900`;

export const stickyNoteToolbarEditIconButtonClass = `${pastelPaperIconMotionClass} text-amber-700 hover:bg-amber-500/25 hover:text-amber-900 dark:text-amber-800 dark:hover:bg-amber-500/30 dark:hover:text-amber-950`;

export const stickyNoteToolbarVisibilityIconButtonClass = `${pastelPaperIconMotionClass} text-teal-700 hover:bg-teal-500/20 hover:text-teal-900 dark:text-teal-800 dark:hover:bg-teal-500/25 dark:hover:text-teal-950`;

export const stickyNoteToolbarCopiedIconButtonClass =
  'text-emerald-600 hover:bg-emerald-500/20 hover:text-emerald-800 dark:text-emerald-700 dark:hover:bg-emerald-500/25 dark:hover:text-emerald-800';
