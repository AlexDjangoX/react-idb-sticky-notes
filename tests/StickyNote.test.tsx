import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";

import { StickyNote } from "../src/components/StickyNote";
import { STICKY_DEFAULT_SIZE, STICKY_MIN_WIDTH } from "../src/model/constants";
import { createStickyNote } from "./fixtures";

vi.mock("framer-motion", () => ({
  motion: {
    div: ({
      children,
      initial: _initial,
      animate: _animate,
      exit: _exit,
      transition: _transition,
      layout: _layout,
      ...props
    }: {
      children?: ReactNode;
      initial?: unknown;
      animate?: unknown;
      exit?: unknown;
      transition?: unknown;
      layout?: unknown;
    }) => <div {...props}>{children}</div>,
  },
}));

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
      note: ReturnType<typeof createStickyNote>;
      onUpdate: ReturnType<typeof vi.fn>;
      onDelete: ReturnType<typeof vi.fn>;
      onToggleVisibility: ReturnType<typeof vi.fn>;
      onActivate: ReturnType<typeof vi.fn>;
    }> = {},
  ) {
    const onUpdate = props.onUpdate ?? vi.fn().mockResolvedValue(true);
    const onDelete = props.onDelete ?? vi.fn();
    const onToggleVisibility = props.onToggleVisibility ?? vi.fn();
    const onActivate = props.onActivate ?? vi.fn();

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
          color: "bg-blue-100 dark:bg-blue-300",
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
    expect(screen.getByTestId("sticky-note-header")).toHaveClass("flex-wrap");
  });
});
