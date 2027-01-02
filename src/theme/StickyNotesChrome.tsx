import {
  createContext,
  useContext,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { useIsClient, useIsomorphicLayoutEffect } from "../hooks/useIsClient";
import {
  STICKY_NOTES_DEFAULT_Z_INDEX,
  stickyNotesChromeClassName,
  type StickyNotesColorScheme,
} from "./colorScheme";
import {
  markdownColorsToStyle,
  useStickyNotesMarkdownColors,
} from "./markdownColors";

type Chrome = {
  portalNode: HTMLElement | null;
  setZIndex: (zIndex: number) => void;
};

const ChromeContext = createContext<Chrome | null>(null);

/** Class and style for a root element that carries the theme and stacking. */
export function useChromeProps(scheme: StickyNotesColorScheme, zIndex: number) {
  const markdownColors = useStickyNotesMarkdownColors();
  return {
    className: stickyNotesChromeClassName(scheme),
    style: {
      "--risn-z-overlay": String(zIndex),
      colorScheme: scheme,
      ...markdownColorsToStyle(markdownColors),
    } as CSSProperties,
  };
}

/** Hosts tooltips and popovers on `document.body`, themed like the overlay. */
export function StickyNotesChromeProvider({
  scheme,
  children,
}: {
  scheme: StickyNotesColorScheme;
  children: ReactNode;
}) {
  const [zIndex, setZIndex] = useState(STICKY_NOTES_DEFAULT_Z_INDEX);
  const [portalNode, setPortalNode] = useState<HTMLElement | null>(null);
  const chrome = useMemo(() => ({ portalNode, setZIndex }), [portalNode]);
  const rootProps = useChromeProps(scheme, zIndex);
  const isClient = useIsClient();

  return (
    <ChromeContext.Provider value={chrome}>
      {children}
      {isClient &&
        createPortal(
          <div
            ref={setPortalNode}
            data-testid="sticky-notes-portal-root"
            {...rootProps}
          />,
          document.body,
        )}
    </ChromeContext.Provider>
  );
}

/** Stacks tooltips and popovers with the overlay while it is mounted. */
export function useChromeZIndex(zIndex: number) {
  const setZIndex = useContext(ChromeContext)?.setZIndex;
  useIsomorphicLayoutEffect(() => {
    if (!setZIndex) return;
    setZIndex(zIndex);
    return () => setZIndex(STICKY_NOTES_DEFAULT_Z_INDEX);
  }, [setZIndex, zIndex]);
}

export function FloatingPortal({ children }: { children: ReactNode }) {
  const chrome = useContext(ChromeContext);
  return createPortal(children, chrome?.portalNode ?? document.body);
}
