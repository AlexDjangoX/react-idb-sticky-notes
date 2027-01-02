import { fireEvent, render, screen } from "@testing-library/react";
import { StrictMode, type ReactNode } from "react";

import type { StickyNoteData } from "../src/model/types";
import {
  StickyNotesOverlay,
  type StickyNotesOverlayProps,
} from "../src/overlay/StickyNotesOverlay";
import { waitForPendingStickyNoteWrites } from "../src/persistence/stickyNotesWriteQueue";
import { StickyNotesProvider } from "../src/session/StickyNotesProvider";
import { createStickyNotesStore } from "../src/store/indexedDb";
import { createStickyNote } from "./fixtures";

let databaseCount = 0;

/** A fresh database per test, with helpers to seed and inspect it. */
export function createTestDatabase() {
  databaseCount += 1;
  const databaseName = `sticky-notes-test-${databaseCount}`;
  const store = createStickyNotesStore(databaseName);

  return {
    async seed(overrides: Partial<StickyNoteData> = {}, scopeId = "default") {
      const note = createStickyNote({
        position: { top: 100, left: 100 },
        size: { width: 300, height: 200 },
        ...overrides,
      });
      await store.put(scopeId, note);
      return note;
    },

    async stored(scopeId = "default") {
      await waitForPendingStickyNoteWrites();
      return store.list(scopeId);
    },

    render({
      scopeId = "default",
      children,
      strict = false,
      overlay,
      onStorageError,
    }: {
      scopeId?: string;
      children?: ReactNode;
      strict?: boolean;
      overlay?: StickyNotesOverlayProps;
      onStorageError?: (error: Error) => void;
    } = {}) {
      const tree = (scope: string, content: ReactNode) => {
        const app = (
          <StickyNotesProvider
            databaseName={databaseName}
            scopeId={scope}
            defaultThemeMode="light"
            themeStorageKey={null}
            onStorageError={onStorageError}
          >
            {content}
            <StickyNotesOverlay {...overlay} />
          </StickyNotesProvider>
        );
        return strict ? <StrictMode>{app}</StrictMode> : app;
      };

      const view = render(tree(scopeId, children));
      return {
        unmount: view.unmount,
        switchScope: (scope: string, content: ReactNode = children) =>
          view.rerender(tree(scope, content)),
      };
    },
  };
}

export async function findNote() {
  const note = await screen.findByTestId("sticky-note");
  return {
    note,
    header: screen.getByTestId("sticky-note-header"),
    position: () => ({
      top: parseFloat(note.style.top),
      left: parseFloat(note.style.left),
    }),
  };
}

export function typeInNote(text: string) {
  const toggle = screen.queryByTestId("sticky-note-content-toggle-edit");
  if (toggle) fireEvent.click(toggle);
  fireEvent.change(screen.getByTestId("sticky-note-content"), {
    target: { value: text },
  });
}

/** Presses on `target` and returns controls for the rest of the gesture. */
export function press(target: Element, init: PointerEventInit = {}) {
  const pointer = { pointerId: 1, isPrimary: true, button: 0, ...init };
  const at = (x: number, y: number, extra?: PointerEventInit) => ({
    ...pointer,
    clientX: 200 + x,
    clientY: 200 + y,
    ...extra,
  });

  fireEvent.pointerDown(target, at(0, 0));
  return {
    move: (x: number, y: number, extra?: PointerEventInit) =>
      fireEvent.pointerMove(target, at(x, y, extra)),
    release: (x: number, y: number, extra?: PointerEventInit) =>
      fireEvent.pointerUp(target, at(x, y, extra)),
    cancel: () => fireEvent.pointerCancel(target, at(0, 0)),
  };
}

export function drag(
  target: Element,
  x: number,
  y: number,
  init?: PointerEventInit,
) {
  const gesture = press(target, init);
  gesture.move(x, y);
  gesture.release(x, y);
}
