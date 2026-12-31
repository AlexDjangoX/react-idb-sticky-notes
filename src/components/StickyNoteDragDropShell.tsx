import type { ReactNode } from 'react';
import { Feedback, PointerActivationConstraints } from '@dnd-kit/dom';
import { RestrictToWindow } from '@dnd-kit/dom/modifiers';
import {
  DragDropProvider,
  KeyboardSensor,
  PointerSensor,
} from '@dnd-kit/react';

const DRAG_ACTIVATION_DISTANCE = 8;

export function StickyNoteDragDropShell({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <DragDropProvider
      plugins={(defaults) =>
        defaults.map((plugin) =>
          plugin === Feedback
            ? Feedback.configure({ dropAnimation: null })
            : plugin,
        )
      }
      sensors={[
        PointerSensor.configure({
          activationConstraints: [
            new PointerActivationConstraints.Distance({
              value: DRAG_ACTIVATION_DISTANCE,
            }),
          ],
        }),
        KeyboardSensor,
      ]}
      modifiers={[RestrictToWindow]}
    >
      {children}
    </DragDropProvider>
  );
}
