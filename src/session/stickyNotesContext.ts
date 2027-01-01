import { createContext, useContext } from "react";

import type { StickyNotesApi } from "./useStickyNotesController";

export const StickyNotesContext = createContext<StickyNotesApi | null>(null);

export function useStickyNotes(): StickyNotesApi {
  const value = useContext(StickyNotesContext);
  if (!value) {
    throw new Error("useStickyNotes must be used within StickyNotesProvider");
  }
  return value;
}
