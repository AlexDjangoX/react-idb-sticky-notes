import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import { StickyNote } from "../src/components/StickyNote";
import { STICKY_DEFAULT_SIZE, STICKY_MIN_WIDTH } from "../src/model/constants";
import type { StickyNoteData } from "../src/model/types";
import { createStickyNote } from "./fixtures";

vi.mock("@dnd-kit/react", () => ({
  useDraggable: () => ({
    ref: (element: HTMLElement | null) => element,
    handleRef: (element: HTMLElement | null) => element,
    isDragging: false,
  }),
  useDragDropMonitor: () => {},
}));

function defineViewport(width: number, height: number) {
  Object.defineProperty(document.documentElement, "clientWidth", {
    configurable: true,
    value: width,
  });
  Object.defineProperty(document.documentElement, "clientHeight", {
    configurable: true,
    value: height,
  });
  Object.defineProperty(window, "innerWidth", {
    configurable: true,
    writable: true,
    value: width,
  });
  Object.defineProperty(window, "innerHeight", {
    configurable: true,
    writable: true,
    value: height,
  });
}

describe("StickyNote", () => {
  const originalViewport = {
    clientWidth: document.documentElement.clientWidth,
    clientHeight: document.documentElement.clientHeight,
    innerWidth: window.innerWidth,
    innerHeight: window.innerHeight,
  };

  afterEach(() => {
    defineViewport(originalViewport.innerWidth, originalViewport.innerHeight);
    Object.defineProperty(document.documentElement, "clientWidth", {
      configurable: true,
      value: originalViewport.clientWidth,
    });
    Object.defineProperty(document.documentElement, "clientHeight", {
      configurable: true,
      value: originalViewport.clientHeight,
    });
  });

  function renderNote(
    props: Partial<{
      note: StickyNoteData;
      onUpdate: (updatedNote: StickyNoteData) => Promise<boolean>;
      onDelete: (id: string) => void;
      onToggleVisibility: () => void;
      onActivate: (id: string) => void;
    }> = {},
  ) {
    const onUpdate = props.onUpdate ?? vi.fn(async () => true);
    const onDelete = vi.fn(props.onDelete ?? (() => undefined));
    const onToggleVisibility = vi.fn(
      props.onToggleVisibility ?? (() => undefined),
    );
    const onActivate = vi.fn(props.onActivate ?? (() => undefined));

    render(
      <StickyNote
        note={props.note ?? createStickyNote()}
        onUpdate={onUpdate}
        onDelete={onDelete}
        onToggleVisibility={onToggleVisibility}
        onActivate={onActivate}
      />,
    );

    return { onUpdate, onDelete, onToggleVisibility, onActivate };
  }

  it("raises the note from color, copy, and visibility controls", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    const { onActivate, onUpdate, onToggleVisibility } = renderNote({
      note: createStickyNote({ content: "hello" }),
    });

    fireEvent.pointerDown(screen.getByTestId("sticky-note-color-2"));
    fireEvent.click(screen.getByTestId("sticky-note-color-2"));
    expect(onActivate).toHaveBeenCalled();
    await waitFor(() => {
      expect(onUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          color: "blue",
        }),
      );
    });
    onActivate.mockClear();

    fireEvent.click(screen.getByTestId("sticky-note-copy"));
    expect(onActivate).toHaveBeenCalled();
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith("hello");
    });
    onActivate.mockClear();

    fireEvent.click(screen.getByTestId("sticky-note-visibility"));
    expect(onActivate).toHaveBeenCalled();
    expect(onToggleVisibility).toHaveBeenCalled();
  });

  it("renders at the clamped width when the viewport is narrower than the header min", () => {
    defineViewport(200, 800);
    renderNote({
      note: createStickyNote({
        size: { width: STICKY_MIN_WIDTH, height: STICKY_DEFAULT_SIZE },
        position: { top: 80, left: 0 },
      }),
    });

    const note = screen.getByTestId("sticky-note");
    expect(note).toHaveStyle({ width: "200px" });
    expect(note.style.minWidth).toBe("");
    expect(screen.getByTestId("sticky-note-header")).toHaveClass(
      "risn:flex-nowrap",
    );
  });

  it("plays the enter animation only on mount, not when position is committed", () => {
    vi.useFakeTimers();
    try {
      const note = createStickyNote({ position: { top: 80, left: 40 } });
      const { rerender } = render(
        <StickyNote
          note={note}
          onUpdate={async () => true}
          onDelete={() => undefined}
          onToggleVisibility={() => undefined}
        />,
      );

      expect(screen.getByTestId("sticky-note")).toHaveClass(
        "sticky-note-enter",
      );

      rerender(
        <StickyNote
          note={{ ...note, position: { top: 120, left: 90 } }}
          onUpdate={async () => true}
          onDelete={() => undefined}
          onToggleVisibility={() => undefined}
        />,
      );
      expect(screen.getByTestId("sticky-note")).toHaveClass(
        "sticky-note-enter",
      );

      act(() => {
        vi.advanceTimersByTime(300);
      });
      expect(screen.getByTestId("sticky-note")).not.toHaveClass(
        "sticky-note-enter",
      );

      rerender(
        <StickyNote
          note={{ ...note, position: { top: 160, left: 20 } }}
          onUpdate={async () => true}
          onDelete={() => undefined}
          onToggleVisibility={() => undefined}
        />,
      );
      expect(screen.getByTestId("sticky-note")).not.toHaveClass(
        "sticky-note-enter",
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it("deletes only after the confirm control is used", () => {
    const note = createStickyNote({ id: "to-delete" });
    const { onDelete } = renderNote({ note });

    fireEvent.click(screen.getByTestId("delete-initiate-button"));
    expect(onDelete).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId("delete-cancel-button"));
    expect(onDelete).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId("delete-initiate-button"));
    fireEvent.click(screen.getByTestId("delete-confirm-button"));
    expect(onDelete).toHaveBeenCalledWith("to-delete");
  });

  it("persists a larger size after resize", async () => {
    defineViewport(1200, 900);
    const note = createStickyNote({
      size: { width: STICKY_MIN_WIDTH, height: STICKY_DEFAULT_SIZE },
      position: { top: 80, left: 40 },
    });
    const { onUpdate } = renderNote({ note });
    const handle = screen.getByTestId("sticky-note-resize-handle");

    fireEvent.pointerDown(handle, {
      clientX: 340,
      clientY: 280,
      pointerId: 1,
    });
    fireEvent.pointerMove(handle, {
      clientX: 420,
      clientY: 360,
      pointerId: 1,
    });
    fireEvent.pointerUp(handle, {
      clientX: 420,
      clientY: 360,
      pointerId: 1,
    });

    await waitFor(() => {
      expect(onUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          size: { width: 380, height: 280 },
        }),
      );
    });
  });
});
