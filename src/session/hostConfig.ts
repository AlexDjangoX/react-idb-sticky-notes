import { createContext, useContext } from "react";

export type StickyNotesHostConfig = {
  databaseName: string;
  /** Identifies the current database and scope. */
  scopeKey: string;
};

export const StickyNotesHostConfigContext =
  createContext<StickyNotesHostConfig | null>(null);

export function useStickyNotesHostConfig(): StickyNotesHostConfig {
  const value = useContext(StickyNotesHostConfigContext);
  if (!value) {
    throw new Error(
      "Sticky notes host config must be used within StickyNotesProvider",
    );
  }
  return value;
}
