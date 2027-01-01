import { render, screen } from "@testing-library/react";

import { StickyNoteMarkdown } from "../src/content/StickyNoteMarkdown";

describe("StickyNoteMarkdown", () => {
  it("renders headings, emphasis, and lists", () => {
    render(
      <StickyNoteMarkdown
        content={"# Title\n\n**bold** and *italic*\n\n- milk"}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Title" }),
    ).toBeInTheDocument();
    expect(screen.getByText("bold").tagName).toBe("STRONG");
    expect(screen.getByText("italic").tagName).toBe("EM");
    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.getByText("milk")).toBeInTheDocument();
  });

  it("renders a GFM table", () => {
    render(
      <StickyNoteMarkdown
        content={"| Person | Polish |\n| --- | --- |\n| ja | rozstrzygnę |"}
      />,
    );

    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByText("Person")).toBeInTheDocument();
    expect(screen.getByText("rozstrzygnę")).toBeInTheDocument();
  });

  it("renders a jammed one-line table as a real table", () => {
    render(
      <StickyNoteMarkdown
        content={
          "**Complete future simple conjugation of rozstrzygnąć**\n\n| Person | Polish | English | | --- | --- | --- | | ja | rozstrzygnę | I will decide |"
        }
      />,
    );

    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByText("I will decide")).toBeInTheDocument();
    expect(
      screen.getByText("Complete future simple conjugation of rozstrzygnąć")
        .tagName,
    ).toBe("STRONG");
  });
});
