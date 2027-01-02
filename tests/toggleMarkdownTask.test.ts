import { unjamMarkdownTables } from "../src/content/markdownTable";
import { toggleMarkdownTask } from "../src/content/toggleMarkdownTask";

const toggle = (content: string, line: number, checked: boolean) =>
  toggleMarkdownTask(content, unjamMarkdownTables(content), line, checked);

describe("toggleMarkdownTask", () => {
  const sample = "Task list:\n\n- [x] One\n- [ ] Two\n- [x] Three";

  it("unchecks one task and leaves the others", () => {
    expect(toggle(sample, 5, false)).toBe(
      "Task list:\n\n- [x] One\n- [ ] Two\n- [ ] Three",
    );
  });

  it("checks a task", () => {
    expect(toggle(sample, 4, true)).toContain("- [x] Two");
  });

  it("toggles the right one of two identical tasks", () => {
    expect(toggle("- [ ] Same\n- [ ] Same", 2, true)).toBe(
      "- [ ] Same\n- [x] Same",
    );
  });

  it("ignores lines that are not tasks", () => {
    expect(toggle(sample, 1, true)).toBe(sample);
  });

  it.each(["Other", "Same"])(
    "skips a task folded into a repaired table (label: %s)",
    (label) => {
      const table = `| a | b | | --- | --- | | 1 | 2 |\n- [ ] ${label}\n\n\n`;
      const source = `${table}- [ ] Same`;
      const line = unjamMarkdownTables(source).split("\n").length;
      expect(toggle(source, line, true)).toBe(`${table}- [x] Same`);
    },
  );

  it("finds the task in the source when a repaired table shifts lines", () => {
    const source =
      "| a | b | | --- | --- | | 1 | 2 |\n\n- [ ] Buy milk\n- [ ] Buy milk";
    const preview = unjamMarkdownTables(source);
    const line = preview.split("\n").lastIndexOf("- [ ] Buy milk") + 1;
    expect(line).toBeGreaterThan(4);

    expect(toggleMarkdownTask(source, preview, line, true)).toBe(
      "| a | b | | --- | --- | | 1 | 2 |\n\n- [ ] Buy milk\n- [x] Buy milk",
    );
  });
});
