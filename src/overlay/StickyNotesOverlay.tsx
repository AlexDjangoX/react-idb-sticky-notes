import type { ReactNode } from 'react';
import { useState } from 'react';

import { StickyNoteDragDropShell } from '../components/StickyNoteDragDropShell';
import { StickyNotesCanvas } from '../components/StickyNotesCanvas';
import { StickyNotesDock } from '../dock/StickyNotesDock';
import { StickyNotesDockToggle } from './StickyNotesDockToggle';

export type StickyNotesLauncherPosition =
  | 'bottom-right'
  | 'bottom-left'
  | 'top-right'
  | 'top-left';

const LAUNCHER_POSITION_CLASS: Record<StickyNotesLauncherPosition, string> = {
  'bottom-right': 'right-4 bottom-4',
  'bottom-left': 'left-4 bottom-4',
  'top-right': 'right-4 top-4',
  'top-left': 'left-4 top-4',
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
};

function launcherContent(
  launcher: ReactNode,
  fallback: ReactNode,
): ReactNode {
  if (launcher === undefined || launcher === true) return fallback;
  if (launcher === false || launcher === null) return null;
  return launcher;
}

export function StickyNotesOverlay({
  dockOpen: dockOpenProp,
  onDockOpenChange,
  launcherPosition = 'bottom-right',
  launcher,
}: StickyNotesOverlayProps = {}) {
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
      className="pointer-events-none fixed inset-0 z-[9999]"
    >
      {launcherNode != null ? (
        <div
          data-testid="sticky-notes-launcher"
          data-launcher-position={launcherPosition}
          className={`pointer-events-auto absolute z-[10050] ${LAUNCHER_POSITION_CLASS[launcherPosition]}`}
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
