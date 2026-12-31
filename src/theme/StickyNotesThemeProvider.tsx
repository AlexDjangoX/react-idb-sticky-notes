import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import {
  applyStickyNotesColorScheme,
  getSystemColorScheme,
  readStoredThemeMode,
  resolveStickyNotesColorScheme,
  STICKY_NOTES_DARK_CLASS,
  STICKY_NOTES_THEME_STORAGE_KEY,
  subscribeToSystemColorScheme,
  writeStoredThemeMode,
  type StickyNotesColorScheme,
  type StickyNotesThemeMode,
} from './colorScheme';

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
   * Default: `react-idb-sticky-notes-theme`.
   */
  storageKey?: string | null;
};

const StickyNotesThemeContext = createContext<StickyNotesThemeApi | null>(
  null,
);

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function initialMode(
  defaultMode: StickyNotesThemeMode,
  storageKey: string | null,
  controlled: boolean,
): StickyNotesThemeMode {
  if (controlled || !storageKey) return defaultMode;
  return readStoredThemeMode(storageKey) ?? defaultMode;
}

export function StickyNotesThemeProvider({
  children,
  mode: modeProp,
  defaultMode = 'system',
  onModeChange,
  onResolvedModeChange,
  storageKey = STICKY_NOTES_THEME_STORAGE_KEY,
}: StickyNotesThemeProviderProps) {
  const isControlled = modeProp !== undefined;
  const [uncontrolledMode, setUncontrolledMode] = useState(
    () => initialMode(defaultMode, storageKey, isControlled),
  );
  const [systemScheme, setSystemScheme] = useState(getSystemColorScheme);

  const mode = isControlled ? modeProp : uncontrolledMode;
  const resolvedMode =
    mode === 'system' ? systemScheme : resolveStickyNotesColorScheme(mode);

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

  useIsomorphicLayoutEffect(() => {
    const root = document.documentElement;
    const hadDark = root.classList.contains(STICKY_NOTES_DARK_CLASS);
    const previousColorScheme = root.style.colorScheme;
    applyStickyNotesColorScheme(resolvedMode, root);
    return () => {
      root.classList.toggle(STICKY_NOTES_DARK_CLASS, hadDark);
      root.style.colorScheme = previousColorScheme;
    };
  }, [resolvedMode]);

  useEffect(() => {
    if (mode !== 'system') return;
    return subscribeToSystemColorScheme(setSystemScheme);
  }, [mode]);

  useEffect(() => {
    onResolvedModeChange?.(resolvedMode);
  }, [onResolvedModeChange, resolvedMode]);

  const api = useMemo<StickyNotesThemeApi>(
    () => ({ mode, resolvedMode, setMode }),
    [mode, resolvedMode, setMode],
  );

  return (
    <StickyNotesThemeContext.Provider value={api}>
      {children}
    </StickyNotesThemeContext.Provider>
  );
}

export function useStickyNotesTheme(): StickyNotesThemeApi {
  const value = useContext(StickyNotesThemeContext);
  if (!value) {
    throw new Error(
      'useStickyNotesTheme must be used within StickyNotesProvider',
    );
  }
  return value;
}
