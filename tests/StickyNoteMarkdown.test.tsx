import { fireEvent, render, screen } from "@testing-library/react";

import { StickyNoteMarkdown } from "../src/content/StickyNoteMarkdown";

describe("StickyNoteMarkdown", () => {
  it("renders headings, emphasis, and lists", async () => {
    render(
      <StickyNoteMarkdown
        content={"# Title\n\n**bold** and *italic*\n\n- milk"}
      />,
    );

    expect(
      await screen.findByRole("heading", { level: 1, name: "Title" }),
    ).toBeInTheDocument();
    expect(screen.getByText("bold").tagName).toBe("STRONG");
    expect(screen.getByText("italic").tagName).toBe("EM");
    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.getByText("milk")).toBeInTheDocument();
    expect(screen.getByTestId("sticky-note-markdown")).toHaveAttribute(
      "data-risn-md",
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "Title" }).className,
    ).not.toMatch(/purple/);
  });

  it("keeps heading levels free of gray body classes", async () => {
    render(
      <StickyNoteMarkdown
        content={"# One\n\n## Two\n\n### Three\n\n#### Four"}
      />,
    );

    for (const level of [1, 2, 3, 4] as const) {
      const heading = await screen.findByRole("heading", { level });
      expect(heading.className).not.toMatch(/gray/);
    }
  });

  it("renders a GFM table", async () => {
    render(
      <StickyNoteMarkdown
        content={"| Person | Polish |\n| --- | --- |\n| ja | rozstrzygnę |"}
      />,
    );

    expect(await screen.findByRole("table")).toBeInTheDocument();
    expect(screen.getByText("Person")).toBeInTheDocument();
    expect(screen.getByText("rozstrzygnę")).toBeInTheDocument();
    expect(screen.getByText("Person").className).not.toMatch(/purple/);
  });

  it("renders a three-column table even when the divider is short", async () => {
    render(
      <StickyNoteMarkdown
        content={
          "| Element | Example | Notes |\n| --- | --- |\n| Emphasis | **bold** | Can nest |"
        }
      />,
    );

    expect(await screen.findByRole("table")).toBeInTheDocument();
    expect(screen.getByText("Notes")).toBeInTheDocument();
    expect(screen.getByText("Can nest")).toBeInTheDocument();
  });

  it("does not draw disc bullets on GFM task lists", async () => {
    render(
      <StickyNoteMarkdown
        content={"- [ ] Todo"}
        onContentChange={() => undefined}
      />,
    );

    await screen.findByRole("checkbox");
    expect(screen.getByRole("list").className).toMatch(/list-none/);
    expect(screen.getByRole("listitem").className).toMatch(/list-none/);
  });

  it("provides source line positions on task checkboxes", async () => {
    const lines = new Set<number>();
    render(
      <StickyNoteMarkdown
        content={"- [x] Done\n- [ ] Todo"}
        onContentChange={() => undefined}
      />,
    );

    const boxes = await screen.findAllByRole("checkbox");
    for (const box of boxes) {
      const line = Number(box.getAttribute("data-task-line"));
      expect(line).toBeGreaterThan(0);
      lines.add(line);
    }
    expect(lines.size).toBe(2);
  });

  it("renders interactive task checkboxes without disabled or readOnly", async () => {
    render(
      <StickyNoteMarkdown
        content={"- [x] Done\n- [ ] Todo"}
        onContentChange={() => undefined}
      />,
    );

    const boxes = await screen.findAllByRole("checkbox");
    for (const box of boxes) {
      expect(box).not.toHaveAttribute("disabled");
      expect(box).not.toHaveAttribute("readonly");
    }
  });

  it("toggles GFM task checkboxes when onContentChange is provided", async () => {
    const onContentChange = vi.fn();
    render(
      <StickyNoteMarkdown
        content={"- [x] Done\n- [ ] Todo"}
        onContentChange={onContentChange}
      />,
    );

    const boxes = await screen.findAllByRole("checkbox");
    expect(boxes).toHaveLength(2);
    expect(boxes[0]).toBeChecked();
    expect(boxes[1]).not.toBeChecked();

    expect(boxes[1]).not.toHaveAttribute("disabled");
    fireEvent.click(boxes[1]!);
    expect(onContentChange).toHaveBeenCalledWith("- [x] Done\n- [x] Todo");
  });

  it("jumps from a footnote marker to the definition and back", async () => {
    const scrollIntoView = vi.fn();
    const originalScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollIntoView;

    try {
      render(
        <StickyNoteMarkdown content={"See this.[^1]\n\n[^1]: Extra detail."} />,
      );

      const marker = await screen.findByRole("link", { name: "1" });
      expect(marker).toHaveAttribute("href", "#user-content-fn-1");
      expect(marker).toHaveAttribute("id", "user-content-fnref-1");

      const definition = document.getElementById("user-content-fn-1");
      expect(definition).toBeTruthy();

      fireEvent.click(marker);
      expect(scrollIntoView).toHaveBeenCalled();
      expect(scrollIntoView.mock.instances[0]).toBe(definition);

      const back = screen.getByRole("link", { name: /back to reference/i });
      expect(back).toHaveAttribute("href", "#user-content-fnref-1");
      fireEvent.click(back);
      expect(scrollIntoView.mock.instances.at(-1)).toBe(marker);
    } finally {
      Element.prototype.scrollIntoView = originalScrollIntoView;
    }
  });

  it("renders a jammed one-line table as a real table", async () => {
    render(
      <StickyNoteMarkdown
        content={
          "**Complete future simple conjugation of rozstrzygnąć**\n\n| Person | Polish | English | | --- | --- | --- | | ja | rozstrzygnę | I will decide |"
        }
      />,
    );

    expect(await screen.findByRole("table")).toBeInTheDocument();
    expect(screen.getByText("I will decide")).toBeInTheDocument();
    expect(
      screen.getByText("Complete future simple conjugation of rozstrzygnąć")
        .tagName,
    ).toBe("STRONG");
  });
});
