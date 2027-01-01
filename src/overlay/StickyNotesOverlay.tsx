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
import { useStickyNotesChrome } from "../theme/StickyNotesChrome";
import { useStickyNotesTheme } from "../theme/StickyNotesThemeProvider";
import { StickyNotesDockToggle } from "./StickyNotesDockToggle";

export type StickyNotesLauncherPosition =
  | "bottom-right"
  | "bottom-left"
  | "top-right"
  | "top-left";

const LAUNCHER_POSITION_CLASS: Record<StickyNotesLauncherPosition, string> = {
  "bottom-right": "risn:right-4 risn:bottom-4",
  "bottom-left": "risn:left-4 risn:bottom-4",
  "top-right": "risn:right-4 risn:top-4",
  "top-left": "risn:left-4 risn:top-4",
};

export type StickyNotesOverlayProps = {
  dockOpen?: boolean;
  onDockOpenChange?: (open: boolean) => void;
  /** Corner for the built-in (or `launcher`) button. Default: `bottom-right`. */
  launcherPosition?: StickyNotesLauncherPosition;
  /**
   * Dock open/close control.
   * Omit for the built-in button. Pass `false` to hide it and drive the dock
   * yourself. Pass a node to replace the default button in the same corner.
   */
  launcher?: ReactNode;
  /**
   * Stacking for the overlay, notes, launcher, and tooltips.
   * Default `40` so typical host dialogs (`z-50`) stay on top.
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
          data-launcher-position={launcherPosition}
          className={cn(
            "risn-launcher risn:pointer-events-auto risn:absolute",
            LAUNCHER_POSITION_CLASS[launcherPosition],
          )}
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
