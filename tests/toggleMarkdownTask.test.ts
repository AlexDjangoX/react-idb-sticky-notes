import {
  toggleMarkdownTaskAt,
  toggleMarkdownTaskFromPreviewLine,
} from "../src/content/toggleMarkdownTask";
import { unjamMarkdownTables } from "../src/content/markdownTable";

describe("toggleMarkdownTaskAt", () => {
  const sample = `Task list:

- [x] One
- [ ] Two
- [x] Three`;

  it("unchecks the second task", () => {
    expect(toggleMarkdownTaskAt(sample, 1, false)).toContain("- [ ] Two");
    expect(toggleMarkdownTaskAt(sample, 1, false)).toContain("- [x] One");
  });

  it("checks the second task", () => {
    expect(toggleMarkdownTaskAt(sample, 1, true)).toContain("- [x] Two");
  });

  it("does not inject newlines into the first task line", () => {
    const multiline = "Intro\n\n- [x] One\n- [ ] Two";
    const toggled = toggleMarkdownTaskAt(multiline, 0, false);
    expect(toggled.split("\n")[2]).toBe("- [ ] One");
  });

  it("toggles by preview line but writes into jammed source text", () => {
    const source =
      "Task list:\n\n- [ ] Buy milk\n\nTable | a | b | | --- | --- | | 1 | 2 |";
    const display = unjamMarkdownTables(source);
    const taskLine =
      display.split("\n").findIndex((line) => line.includes("Buy milk")) + 1;

    const toggled = toggleMarkdownTaskFromPreviewLine(
      source,
      display,
      taskLine,
      true,
    );

    expect(toggled).toContain("- [x] Buy milk");
    expect(toggled).not.toContain("- [ ] Buy milk");
    expect(toggled).toContain("| a | b |");
  });
});
