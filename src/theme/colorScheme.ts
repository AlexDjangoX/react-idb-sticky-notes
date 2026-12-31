export type StickyNotesColorScheme = 'light' | 'dark';
export type StickyNotesThemeMode = StickyNotesColorScheme | 'system';

/** Class the compiled CSS uses for `dark:` utilities (`@custom-variant dark`). */
export const STICKY_NOTES_DARK_CLASS = 'dark';

export const STICKY_NOTES_THEME_STORAGE_KEY = 'react-idb-sticky-notes-theme';

const THEME_MODES = new Set<StickyNotesThemeMode>([
  'light',
  'dark',
  'system',
]);

export function isStickyNotesThemeMode(
  value: string | null | undefined,
): value is StickyNotesThemeMode {
  return value != null && THEME_MODES.has(value as StickyNotesThemeMode);
}

export function getSystemColorScheme(): StickyNotesColorScheme {
  if (
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function'
  ) {
    return 'light';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function resolveStickyNotesColorScheme(
  mode: StickyNotesThemeMode,
): StickyNotesColorScheme {
  return mode === 'system' ? getSystemColorScheme() : mode;
}

export function applyStickyNotesColorScheme(
  scheme: StickyNotesColorScheme,
  root: HTMLElement = document.documentElement,
): void {
  root.classList.toggle(STICKY_NOTES_DARK_CLASS, scheme === 'dark');
  root.style.colorScheme = scheme;
}

export function readStoredThemeMode(
  storageKey: string,
): StickyNotesThemeMode | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.localStorage.getItem(storageKey);
    return isStickyNotesThemeMode(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function writeStoredThemeMode(
  storageKey: string,
  mode: StickyNotesThemeMode,
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey, mode);
  } catch {
    // private mode / quota
  }
}

export function subscribeToSystemColorScheme(
  onChange: (scheme: StickyNotesColorScheme) => void,
): () => void {
  if (
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function'
  ) {
    return () => {};
  }
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const handleChange = () => {
    onChange(media.matches ? 'dark' : 'light');
  };
  media.addEventListener('change', handleChange);
  return () => media.removeEventListener('change', handleChange);
}
