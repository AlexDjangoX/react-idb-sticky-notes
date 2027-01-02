import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { useIsClient } from "../hooks/useIsClient";
import {
  getSystemColorScheme,
  readStoredThemeMode,
  STICKY_NOTES_THEME_STORAGE_KEY,
  subscribeToSystemColorScheme,
  writeStoredThemeMode,
  type StickyNotesColorScheme,
  type StickyNotesThemeMode,
} from "./colorScheme";
import { StickyNotesChromeProvider } from "./StickyNotesChrome";

export type StickyNotesThemeApi = {
  mode: StickyNotesThemeMode;
  resolvedMode: StickyNotesColorScheme;
  setMode: (mode: StickyNotesThemeMode) => void;
};

export type StickyNotesThemeProviderProps = {
  children: ReactNode;
  /** Controlled mode. Omit for internal state. */
  mode?: StickyNotesThemeMode;
  defaultMode?: StickyNotesThemeMode;
  onModeChange?: (mode: StickyNotesThemeMode) => void;
  /** Fires when the applied light/dark value changes (including system). */
  onResolvedModeChange?: (scheme: StickyNotesColorScheme) => void;
  /**
   * localStorage key for the uncontrolled mode. Pass `null` to skip persistence.
   * Default: `react-idb-sticky-notes:${databaseName}:theme` when a namespaced
   * key is passed, otherwise `react-idb-sticky-notes-theme`.
   */
  storageKey?: string | null;
};

const StickyNotesThemeContext = createContext<StickyNotesThemeApi | null>(null);

const getServerColorScheme = (): StickyNotesColorScheme => "light";

function initialMode(
  defaultMode: StickyNotesThemeMode,
  storageKey: string | null,
  controlled: boolean,
): StickyNotesThemeMode {
  if (controlled || !storageKey) return defaultMode;
  return (
    readStoredThemeMode(storageKey, STICKY_NOTES_THEME_STORAGE_KEY) ??
    defaultMode
  );
}

export function StickyNotesThemeProvider({
  children,
  mode: modeProp,
  defaultMode = "system",
  onModeChange,
  onResolvedModeChange,
  storageKey = STICKY_NOTES_THEME_STORAGE_KEY,
}: StickyNotesThemeProviderProps) {
  const isControlled = modeProp !== undefined;
  const [uncontrolledMode, setUncontrolledMode] = useState(() =>
    initialMode(defaultMode, storageKey, isControlled),
  );
  const systemScheme = useSyncExternalStore(
    subscribeToSystemColorScheme,
    getSystemColorScheme,
    getServerColorScheme,
  );

  const isClient = useIsClient();
  // The server cannot see the stored mode, so hydration starts from the default.
  const ownMode = isClient ? uncontrolledMode : defaultMode;
  const mode = isControlled ? modeProp : ownMode;
  const resolvedMode = mode === "system" ? systemScheme : mode;

  const setMode = useCallback(
    (next: StickyNotesThemeMode) => {
      if (!isControlled) {
        setUncontrolledMode(next);
        if (storageKey) writeStoredThemeMode(storageKey, next);
      }
      onModeChange?.(next);
    },
    [isControlled, onModeChange, storageKey],
  );

  useEffect(() => {
    if (isClient) onResolvedModeChange?.(resolvedMode);
  }, [isClient, onResolvedModeChange, resolvedMode]);

  const api = useMemo<StickyNotesThemeApi>(
    () => ({ mode, resolvedMode, setMode }),
    [mode, resolvedMode, setMode],
  );

  return (
    <StickyNotesThemeContext.Provider value={api}>
      <StickyNotesChromeProvider scheme={resolvedMode}>
        {children}
      </StickyNotesChromeProvider>
    </StickyNotesThemeContext.Provider>
  );
}

export function useStickyNotesTheme(): StickyNotesThemeApi {
  const value = useContext(StickyNotesThemeContext);
  if (!value) {
    throw new Error(
      "useStickyNotesTheme must be used within StickyNotesProvider",
    );
  }
  return value;
}
