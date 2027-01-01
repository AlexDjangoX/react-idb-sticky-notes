import type { ReactNode } from "react";

import { StickyNotesMessagesProvider } from "../i18n/MessagesContext";
import type { StickyNotesMessages } from "../i18n/messages";
import type {
  StickyNotesColorScheme,
  StickyNotesThemeMode,
} from "../theme/colorScheme";
import { StickyNotesThemeProvider } from "../theme/StickyNotesThemeProvider";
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
   * Default: `react-idb-sticky-notes-theme`.
   */
  themeStorageKey?: string | null;
};

function StickyNotesSession({
  databaseName,
  scopeId,
  children,
}: {
  databaseName: string;
  scopeId: string;
  children: ReactNode;
}) {
  const api = useStickyNotesController(databaseName, scopeId);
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
}: StickyNotesProviderProps) {
  return (
    <StickyNotesMessagesProvider messages={messages}>
      <StickyNotesThemeProvider
        mode={themeMode}
        defaultMode={defaultThemeMode}
        onModeChange={onThemeModeChange}
        onResolvedModeChange={onResolvedThemeChange}
        storageKey={themeStorageKey}
      >
        <StickyNotesSession
          key={`${databaseName}:${scopeId}`}
          databaseName={databaseName}
          scopeId={scopeId}
        >
          {children}
        </StickyNotesSession>
      </StickyNotesThemeProvider>
    </StickyNotesMessagesProvider>
  );
}
