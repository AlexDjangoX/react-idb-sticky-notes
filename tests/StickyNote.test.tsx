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

  it("toggles a markdown cheatsheet popover from the header help control", () => {
    const { onActivate } = renderNote();
    const help = screen.getByTestId("sticky-note-markdown-help");
    expect(help).toHaveAttribute(
      "aria-label",
      "Markdown you can use in this note",
    );
    expect(help).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByTestId("sticky-note-markdown-help-popover"),
    ).not.toBeInTheDocument();

    fireEvent.pointerDown(help);
    fireEvent.click(help);
    expect(onActivate).toHaveBeenCalled();
    expect(help).toHaveAttribute("aria-expanded", "true");

    expect(
      screen.getByTestId("sticky-note-markdown-help-intro"),
    ).toHaveTextContent("Remember AI can write your markup");
    const source = screen.getByTestId("sticky-note-markdown-help-source");
    expect(source).toHaveTextContent("| Markdown | Result |");
    expect(source).toHaveTextContent("| # heading | heading |");
    const table = screen.getByTestId("sticky-note-markdown-help-table");
    expect(table.querySelectorAll("thead th")).toHaveLength(2);
    expect(table.querySelectorAll("tbody tr")).toHaveLength(1);
    expect(table).toHaveTextContent("# heading");
    expect(table).toHaveTextContent("**bold**");
    expect(table).toHaveTextContent("*italic*");
    expect(table).toHaveTextContent("`code`");
    expect(table).toHaveTextContent("[text](url)");
    expect(table).toHaveTextContent("- [ ] task");
    expect(table).toHaveTextContent("[^1] footnote");
    expect(table.querySelector("strong")).toHaveTextContent("bold");
    expect(table.querySelector("em")).toHaveTextContent("italic");

    fireEvent.click(help);
    expect(
      screen.queryByTestId("sticky-note-markdown-help-popover"),
    ).not.toBeInTheDocument();

    fireEvent.click(help);
    expect(
      screen.getByTestId("sticky-note-markdown-help-popover"),
    ).toBeInTheDocument();
    fireEvent.pointerDown(document.body);
    expect(
      screen.queryByTestId("sticky-note-markdown-help-popover"),
    ).not.toBeInTheDocument();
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

  it("marks the focused note without an inline 1-based z-index", () => {
    const note = createStickyNote();
    const { rerender } = render(
      <StickyNote
        note={note}
        onUpdate={async () => true}
        onDelete={() => undefined}
        onToggleVisibility={() => undefined}
      />,
    );
    const card = screen.getByTestId("sticky-note");
    expect(card).toHaveClass("sticky-note");
    expect(card).not.toHaveClass("sticky-note-focused");
    expect(card.style.zIndex).toBe("");

    rerender(
      <StickyNote
        note={note}
        onUpdate={async () => true}
        onDelete={() => undefined}
        onToggleVisibility={() => undefined}
        isFocused
      />,
    );
    expect(screen.getByTestId("sticky-note")).toHaveClass(
      "sticky-note-focused",
    );
    expect(screen.getByTestId("sticky-note").style.zIndex).toBe("");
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
