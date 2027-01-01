import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import {
  getSystemColorScheme,
  readStoredThemeMode,
  resolveStickyNotesColorScheme,
  STICKY_NOTES_DEFAULT_Z_INDEX,
  STICKY_NOTES_THEME_STORAGE_KEY,
  stickyNotesChromeClassName,
  subscribeToSystemColorScheme,
  writeStoredThemeMode,
  type StickyNotesColorScheme,
  type StickyNotesThemeMode,
} from "./colorScheme";
import {
  markdownColorsToStyle,
  useStickyNotesMarkdownColors,
} from "./markdownColors";
import {
  StickyNotesChromeProvider,
  useStickyNotesChrome,
} from "./StickyNotesChrome";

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

function StickyNotesThemeInner({
  children,
  mode: modeProp,
  defaultMode = "system",
  onModeChange,
  onResolvedModeChange,
  storageKey = STICKY_NOTES_THEME_STORAGE_KEY,
}: StickyNotesThemeProviderProps) {
  const chrome = useStickyNotesChrome();
  const isControlled = modeProp !== undefined;
  const [uncontrolledMode, setUncontrolledMode] = useState(() =>
    initialMode(defaultMode, storageKey, isControlled),
  );
  const [systemScheme, setSystemScheme] = useState(getSystemColorScheme);

  const mode = isControlled ? modeProp : uncontrolledMode;
  const resolvedMode =
    mode === "system" ? systemScheme : resolveStickyNotesColorScheme(mode);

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
    if (mode !== "system") return;
    return subscribeToSystemColorScheme(setSystemScheme);
  }, [mode]);

  useEffect(() => {
    onResolvedModeChange?.(resolvedMode);
  }, [onResolvedModeChange, resolvedMode]);

  const api = useMemo<StickyNotesThemeApi>(
    () => ({ mode, resolvedMode, setMode }),
    [mode, resolvedMode, setMode],
  );

  const markdownColors = useStickyNotesMarkdownColors();
  const portalStyle = {
    "--risn-z-overlay": String(chrome.zIndex),
    colorScheme: resolvedMode,
    ...markdownColorsToStyle(markdownColors),
  } as CSSProperties;

  return (
    <StickyNotesThemeContext.Provider value={api}>
      {children}
      {typeof document !== "undefined"
        ? createPortal(
            <div
              ref={chrome.setPortalNode}
              data-testid="sticky-notes-portal-root"
              className={stickyNotesChromeClassName(resolvedMode)}
              style={portalStyle}
            />,
            document.body,
          )
        : null}
    </StickyNotesThemeContext.Provider>
  );
}

export function StickyNotesThemeProvider(props: StickyNotesThemeProviderProps) {
  return (
    <StickyNotesChromeProvider>
      <StickyNotesThemeInner {...props} />
    </StickyNotesChromeProvider>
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

export { STICKY_NOTES_DEFAULT_Z_INDEX };
