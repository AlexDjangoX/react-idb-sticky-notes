import { useMemo, type ReactNode } from "react";

import { StickyNotesMessagesProvider } from "../i18n/MessagesContext";
import type { StickyNotesMessages } from "../i18n/messages";
import type {
  StickyNotesColorScheme,
  StickyNotesThemeMode,
} from "../theme/colorScheme";
import { stickyNotesThemeStorageKey } from "../theme/colorScheme";
import { StickyNotesThemeProvider } from "../theme/StickyNotesThemeProvider";
import {
  StickyNotesMarkdownColorsContext,
  type StickyNotesMarkdownColors,
} from "../theme/markdownColors";
import { StickyNotesHostConfigContext } from "./hostConfig";
import { StickyNotesContext } from "./stickyNotesContext";
import { useStickyNotesController } from "./useStickyNotesController";

const EMPTY_MARKDOWN_COLORS: StickyNotesMarkdownColors = {};

export type StickyNotesProviderProps = {
  /** IndexedDB database name. Required so hosts on the same origin do not collide. */
  databaseName: string;
  /** Partition inside the store (user id, guest, workspace). Defaults to `default`. */
  scopeId?: string;
  messages?: Partial<StickyNotesMessages>;
  /**
   * Markdown heading and accent ink. Defaults to package purple.
   * Also overridable in CSS: `.risn-root { --risn-md-heading: navy; --risn-md-text: #111827; }`.
   */
  markdownColors?: StickyNotesMarkdownColors;
  children: ReactNode;
  /** Controlled theme. Omit to let the package own and persist the mode. */
  themeMode?: StickyNotesThemeMode;
  defaultThemeMode?: StickyNotesThemeMode;
  onThemeModeChange?: (mode: StickyNotesThemeMode) => void;
  onResolvedThemeChange?: (scheme: StickyNotesColorScheme) => void;
  /**
   * localStorage key for the uncontrolled theme. Pass `null` to skip persistence.
   * Default: `react-idb-sticky-notes:${databaseName}:theme`.
   */
  themeStorageKey?: string | null;
  /** Called when IndexedDB load/save/delete fails. */
  onStorageError?: (error: Error) => void;
};

function StickyNotesSession({
  databaseName,
  scopeId,
  onStorageError,
  children,
}: {
  databaseName: string;
  scopeId: string;
  onStorageError?: (error: Error) => void;
  children: ReactNode;
}) {
  const api = useStickyNotesController(
    databaseName,
    scopeId,
    undefined,
    onStorageError,
  );
  return (
    <StickyNotesContext.Provider value={api}>
      {children}
    </StickyNotesContext.Provider>
  );
}

export function StickyNotesProvider({
  databaseName,
  scopeId = "default",
  messages,
  markdownColors,
  children,
  themeMode,
  defaultThemeMode,
  onThemeModeChange,
  onResolvedThemeChange,
  themeStorageKey,
  onStorageError,
}: StickyNotesProviderProps) {
  const hostConfig = useMemo(
    () => ({
      databaseName,
      scopeKey: JSON.stringify([databaseName, scopeId]),
    }),
    [databaseName, scopeId],
  );
  const resolvedThemeStorageKey =
    themeStorageKey === undefined
      ? stickyNotesThemeStorageKey(databaseName)
      : themeStorageKey;

  return (
    <StickyNotesHostConfigContext.Provider value={hostConfig}>
      <StickyNotesMarkdownColorsContext.Provider
        value={markdownColors ?? EMPTY_MARKDOWN_COLORS}
      >
        <StickyNotesMessagesProvider messages={messages}>
          <StickyNotesThemeProvider
            mode={themeMode}
            defaultMode={defaultThemeMode}
            onModeChange={onThemeModeChange}
            onResolvedModeChange={onResolvedThemeChange}
            storageKey={resolvedThemeStorageKey}
          >
            <StickyNotesSession
              databaseName={databaseName}
              scopeId={scopeId}
              onStorageError={onStorageError}
            >
              {children}
            </StickyNotesSession>
          </StickyNotesThemeProvider>
        </StickyNotesMessagesProvider>
      </StickyNotesMarkdownColorsContext.Provider>
    </StickyNotesHostConfigContext.Provider>
  );
}
