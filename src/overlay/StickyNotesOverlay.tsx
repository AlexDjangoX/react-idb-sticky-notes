import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useState } from "react";

import { StickyNoteDragDropShell } from "../components/StickyNoteDragDropShell";
import { StickyNotesCanvas } from "../components/StickyNotesCanvas";
import { StickyNotesDock } from "../dock/StickyNotesDock";
import { cn } from "../lib/cn";
import {
  STICKY_NOTES_DEFAULT_Z_INDEX,
  stickyNotesChromeClassName,
} from "../theme/colorScheme";
import {
  markdownColorsToStyle,
  useStickyNotesMarkdownColors,
} from "../theme/markdownColors";
import { useStickyNotesChrome } from "../theme/StickyNotesChrome";
import { useStickyNotesTheme } from "../theme/StickyNotesThemeProvider";
import { StickyNotesDockToggle } from "./StickyNotesDockToggle";

export type StickyNotesLauncherCorner =
  "bottom-right" | "bottom-left" | "top-right" | "top-left";

/** CSS pixels from the overlay’s top-left (`fixed inset-0`, so the viewport). */
export type StickyNotesLauncherCoordinates = {
  top: number;
  left: number;
};

export type StickyNotesLauncherPosition =
  StickyNotesLauncherCorner | StickyNotesLauncherCoordinates;

const LAUNCHER_POSITION_CLASS: Record<StickyNotesLauncherCorner, string> = {
  "bottom-right": "risn:right-4 risn:bottom-4",
  "bottom-left": "risn:left-4 risn:bottom-4",
  "top-right": "risn:right-4 risn:top-4",
  "top-left": "risn:left-4 risn:top-4",
};

function isLauncherCorner(
  position: StickyNotesLauncherPosition,
): position is StickyNotesLauncherCorner {
  return typeof position === "string";
}

export type StickyNotesOverlayProps = {
  dockOpen?: boolean;
  onDockOpenChange?: (open: boolean) => void;
  /**
   * Corner or `{ top, left }` for the built-in (or `launcher`) button.
   * Default: `bottom-right`. Does not move the dock panel.
   */
  launcherPosition?: StickyNotesLauncherPosition;
  /**
   * Dock open/close control.
   * Omit for the built-in button. Pass `false` to hide it and drive the dock
   * yourself. Pass a node to replace the default button in the same corner.
   */
  launcher?: ReactNode;
  /**
   * Stacking for the overlay, notes, dock, launcher, and tooltips.
   * Default `40` so typical host dialogs (`z-50`) stay on top.
   * Notes sit at +1, the focused note at +2, the dock at +3,
   * the launcher at +4, and tooltips at +5.
   */
  zIndex?: number;
};

function launcherContent(launcher: ReactNode, fallback: ReactNode): ReactNode {
  if (launcher === undefined || launcher === true) return fallback;
  if (launcher === false || launcher === null) return null;
  return launcher;
}

export function StickyNotesOverlay({
  dockOpen: dockOpenProp,
  onDockOpenChange,
  launcherPosition = "bottom-right",
  launcher,
  zIndex = STICKY_NOTES_DEFAULT_Z_INDEX,
}: StickyNotesOverlayProps = {}) {
  const { resolvedMode } = useStickyNotesTheme();
  const { setZIndex } = useStickyNotesChrome();
  const markdownColors = useStickyNotesMarkdownColors();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(true);
  const isControlled = dockOpenProp !== undefined;
  const dockOpen = isControlled ? dockOpenProp : uncontrolledOpen;

  useLayoutEffect(() => {
    setZIndex(zIndex);
    return () => {
      setZIndex(STICKY_NOTES_DEFAULT_Z_INDEX);
    };
  }, [setZIndex, zIndex]);

  const setDockOpen = (open: boolean) => {
    if (!isControlled) {
      setUncontrolledOpen(open);
    }
    onDockOpenChange?.(open);
  };

  const launcherNode = launcherContent(
    launcher,
    <StickyNotesDockToggle open={dockOpen} onOpenChange={setDockOpen} />,
  );

  const overlayStyle = {
    "--risn-z-overlay": String(zIndex),
    colorScheme: resolvedMode,
    ...markdownColorsToStyle(markdownColors),
  } as CSSProperties;

  return (
    <div
      data-testid="sticky-notes-overlay"
      className={cn(
        stickyNotesChromeClassName(resolvedMode),
        "risn-overlay risn:pointer-events-none risn:fixed risn:inset-0",
      )}
      style={overlayStyle}
    >
      {launcherNode != null ? (
        <div
          data-testid="sticky-notes-launcher"
          data-launcher-position={
            isLauncherCorner(launcherPosition) ? launcherPosition : undefined
          }
          className={cn(
            "risn-launcher risn:pointer-events-auto risn:absolute",
            isLauncherCorner(launcherPosition)
              ? LAUNCHER_POSITION_CLASS[launcherPosition]
              : undefined,
          )}
          style={
            isLauncherCorner(launcherPosition)
              ? undefined
              : {
                  top: launcherPosition.top,
                  left: launcherPosition.left,
                }
          }
        >
          {launcherNode}
        </div>
      ) : null}
      <StickyNoteDragDropShell>
        <StickyNotesDock open={dockOpen} onOpenChange={setDockOpen} />
        <StickyNotesCanvas />
      </StickyNoteDragDropShell>
    </div>
  );
}
