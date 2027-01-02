import type { ReactNode } from "react";
import { Fragment, useState } from "react";

import { StickyNotesCanvas } from "../components/StickyNotesCanvas";
import { StickyNotesDock } from "../dock/StickyNotesDock";
import { useIsClient } from "../hooks/useIsClient";
import { cn } from "../lib/cn";
import { useStickyNotesHostConfig } from "../session/hostConfig";
import { STICKY_NOTES_DEFAULT_Z_INDEX } from "../theme/colorScheme";
import { useChromeProps, useChromeZIndex } from "../theme/StickyNotesChrome";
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

/** Renders in the browser only, where notes and saved positions live. */
export function StickyNotesOverlay(props: StickyNotesOverlayProps = {}) {
  return useIsClient() ? <Overlay {...props} /> : null;
}

function Overlay({
  dockOpen: dockOpenProp,
  onDockOpenChange,
  launcherPosition = "bottom-right",
  launcher,
  zIndex = STICKY_NOTES_DEFAULT_Z_INDEX,
}: StickyNotesOverlayProps) {
  const { resolvedMode } = useStickyNotesTheme();
  const { scopeKey } = useStickyNotesHostConfig();
  const chrome = useChromeProps(resolvedMode, zIndex);
  useChromeZIndex(zIndex);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(true);
  const isControlled = dockOpenProp !== undefined;
  const dockOpen = isControlled ? dockOpenProp : uncontrolledOpen;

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

  return (
    <div
      data-testid="sticky-notes-overlay"
      className={cn(
        chrome.className,
        "risn-overlay risn:pointer-events-none risn:fixed risn:inset-0",
      )}
      style={chrome.style}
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
      <Fragment key={scopeKey}>
        <StickyNotesDock open={dockOpen} onOpenChange={setDockOpen} />
        <StickyNotesCanvas />
      </Fragment>
    </div>
  );
}
