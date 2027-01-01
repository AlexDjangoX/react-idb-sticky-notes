import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { STICKY_NOTES_DEFAULT_Z_INDEX } from "./colorScheme";

export type StickyNotesChromeApi = {
  zIndex: number;
  setZIndex: (value: number) => void;
  portalNode: HTMLElement | null;
  setPortalNode: (node: HTMLElement | null) => void;
};

const StickyNotesChromeContext = createContext<StickyNotesChromeApi | null>(
  null,
);

export function StickyNotesChromeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [zIndex, setZIndexState] = useState(STICKY_NOTES_DEFAULT_Z_INDEX);
  const [portalNode, setPortalNode] = useState<HTMLElement | null>(null);

  const setZIndex = useCallback((value: number) => {
    setZIndexState(value);
  }, []);

  const api = useMemo<StickyNotesChromeApi>(
    () => ({ zIndex, setZIndex, portalNode, setPortalNode }),
    [zIndex, setZIndex, portalNode],
  );

  return (
    <StickyNotesChromeContext.Provider value={api}>
      {children}
    </StickyNotesChromeContext.Provider>
  );
}

export function useStickyNotesChrome(): StickyNotesChromeApi {
  const value = useContext(StickyNotesChromeContext);
  if (!value) {
    throw new Error(
      "useStickyNotesChrome must be used within StickyNotesProvider",
    );
  }
  return value;
}

export function useOptionalStickyNotesChrome(): StickyNotesChromeApi | null {
  return useContext(StickyNotesChromeContext);
}
