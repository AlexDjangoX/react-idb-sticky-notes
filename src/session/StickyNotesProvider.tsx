import { useMemo, type ReactNode } from "react";

import { StickyNotesMessagesProvider } from "../i18n/MessagesContext";
import type { StickyNotesMessages } from "../i18n/messages";
import type {
  StickyNotesColorScheme,
  StickyNotesThemeMode,
} from "../theme/colorScheme";
import { stickyNotesThemeStorageKey } from "../theme/colorScheme";
import { StickyNotesThemeProvider } from "../theme/StickyNotesThemeProvider";
import { StickyNotesHostConfigContext } from "./hostConfig";
import { StickyNotesContext } from "./stickyNotesContext";
import { useStickyNotesController } from "./useStickyNotesController";

export type StickyNotesProviderProps = {
  /** IndexedDB database name. Required so hosts on the same origin do not collide. */
  databaseName: string;
  /** Partition inside the store (user id, guest, workspace). Defaults to `default`. */
  scopeId?: string;
  messages?: Partial<StickyNotesMessages>;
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
  children,
  themeMode,
  defaultThemeMode,
  onThemeModeChange,
  onResolvedThemeChange,
  themeStorageKey,
  onStorageError,
}: StickyNotesProviderProps) {
  const hostConfig = useMemo(() => ({ databaseName }), [databaseName]);
  const resolvedThemeStorageKey =
    themeStorageKey === undefined
      ? stickyNotesThemeStorageKey(databaseName)
      : themeStorageKey;

  return (
    <StickyNotesHostConfigContext.Provider value={hostConfig}>
      <StickyNotesMessagesProvider messages={messages}>
        <StickyNotesThemeProvider
          mode={themeMode}
          defaultMode={defaultThemeMode}
          onModeChange={onThemeModeChange}
          onResolvedModeChange={onResolvedThemeChange}
          storageKey={resolvedThemeStorageKey}
        >
          <StickyNotesSession
            key={`${databaseName}:${scopeId}`}
            databaseName={databaseName}
            scopeId={scopeId}
            onStorageError={onStorageError}
          >
            {children}
          </StickyNotesSession>
        </StickyNotesThemeProvider>
      </StickyNotesMessagesProvider>
    </StickyNotesHostConfigContext.Provider>
  );
}
