export type StickyNotesColorScheme = "light" | "dark";
export type StickyNotesThemeMode = StickyNotesColorScheme | "system";

/** Class the compiled CSS uses for `dark:` utilities (`@custom-variant dark`). */
export const STICKY_NOTES_DARK_CLASS = "risn-dark";

export const STICKY_NOTES_ROOT_CLASS = "risn-root";

export const STICKY_NOTES_THEME_STORAGE_KEY = "react-idb-sticky-notes-theme";

export const STICKY_NOTES_DEFAULT_Z_INDEX = 40;

const THEME_MODES = new Set<StickyNotesThemeMode>(["light", "dark", "system"]);

export function isStickyNotesThemeMode(
  value: string | null | undefined,
): value is StickyNotesThemeMode {
  return value != null && THEME_MODES.has(value as StickyNotesThemeMode);
}

export function getSystemColorScheme(): StickyNotesColorScheme {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function resolveStickyNotesColorScheme(
  mode: StickyNotesThemeMode,
): StickyNotesColorScheme {
  return mode === "system" ? getSystemColorScheme() : mode;
}

export function stickyNotesThemeStorageKey(databaseName: string): string {
  return `react-idb-sticky-notes:${databaseName}:theme`;
}

export function stickyNotesDockStorageKey(databaseName: string): string {
  return `react-idb-sticky-notes:${databaseName}:dock-position`;
}

export const STICKY_NOTES_LEGACY_DOCK_STORAGE_KEY =
  "sticky-notes-dock-position";

export function applyStickyNotesColorScheme(
  scheme: StickyNotesColorScheme,
  root: HTMLElement,
): void {
  root.classList.toggle(STICKY_NOTES_DARK_CLASS, scheme === "dark");
  root.classList.add(STICKY_NOTES_ROOT_CLASS);
  root.style.colorScheme = scheme;
}

export function stickyNotesChromeClassName(
  scheme: StickyNotesColorScheme,
): string {
  return scheme === "dark"
    ? `${STICKY_NOTES_ROOT_CLASS} ${STICKY_NOTES_DARK_CLASS}`
    : STICKY_NOTES_ROOT_CLASS;
}

export function readStoredThemeMode(
  storageKey: string,
  legacyStorageKey?: string,
): StickyNotesThemeMode | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (isStickyNotesThemeMode(stored)) return stored;
    if (!legacyStorageKey) return null;
    const legacy = window.localStorage.getItem(legacyStorageKey);
    if (!isStickyNotesThemeMode(legacy)) return null;
    window.localStorage.setItem(storageKey, legacy);
    return legacy;
  } catch {
    return null;
  }
}

export function writeStoredThemeMode(
  storageKey: string,
  mode: StickyNotesThemeMode,
): void {
  if (typeof window === "undefined") return;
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
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return () => {};
  }
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const handleChange = () => {
    onChange(media.matches ? "dark" : "light");
  };
  media.addEventListener("change", handleChange);
  return () => media.removeEventListener("change", handleChange);
}
