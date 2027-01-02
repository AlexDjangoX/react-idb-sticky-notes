import {
  SAMPLE_NOTE_MARKDOWN,
  WELCOME_NOTE_MARKDOWN,
} from "../demo/sampleNoteMarkdown";
import { unjamMarkdownTables } from "../src/content/markdownTable";
import { toggleMarkdownTask } from "../src/content/toggleMarkdownTask";

const JAMMED_TABLE = "| a | b | | --- | --- | | 1 | 2 |";

/** 1-based preview line of the last line equal to `text`. */
const lastPreviewLine = (content: string, text: string) =>
  unjamMarkdownTables(content).split("\n").lastIndexOf(text) + 1;

describe("toggleMarkdownTask", () => {
  const sample = "Task list:\n\n- [x] One\n- [ ] Two\n- [x] Three";

  it("unchecks one task and leaves the others", () => {
    expect(toggleMarkdownTask(sample, 5, false)).toBe(
      "Task list:\n\n- [x] One\n- [ ] Two\n- [ ] Three",
    );
  });

  it("checks a task", () => {
    expect(toggleMarkdownTask(sample, 4, true)).toBe(
      "Task list:\n\n- [x] One\n- [x] Two\n- [x] Three",
    );
  });

  it("toggles the right one of two identical tasks", () => {
    expect(toggleMarkdownTask("- [ ] Same\n- [ ] Same", 2, true)).toBe(
      "- [ ] Same\n- [x] Same",
    );
  });

  it.each(["\n\n", "\n\n\n", "\n\n\n\n\n"])(
    "finds the task after several blocks separated by %j",
    (gap) => {
      const before = ["# Title", "Intro", "> Quote", "- [ ] Same"].join(gap);
      const source = `${before}${gap}- [ ] Same\n- [ ] Other${gap}Outro`;
      const line = lastPreviewLine(source, "- [ ] Same");

      expect(toggleMarkdownTask(source, line, true)).toBe(
        `${before}${gap}- [x] Same\n- [ ] Other${gap}Outro`,
      );
    },
  );

  it("handles gaps of different lengths in one note", () => {
    const before = "Intro\n\n- [ ] one\n\n\n\nMid\n\n\n";
    const source = `${before}- [ ] two`;
    const line = lastPreviewLine(source, "- [ ] two");
    expect(toggleMarkdownTask(source, line, true)).toBe(`${before}- [x] two`);
  });

  it.each([
    ["welcome", WELCOME_NOTE_MARKDOWN],
    ["gallery", SAMPLE_NOTE_MARKDOWN],
  ])("changes a single character per task in the %s note", (_, source) => {
    const lines = source.split("\n");
    const tasks = lines.flatMap((line, i) =>
      /^- \[[ x]\]/.test(line) ? [i] : [],
    );
    expect(tasks.length).toBeGreaterThan(0);

    for (const i of tasks) {
      const checked = lines[i]!.startsWith("- [x]");
      const expected = [...lines];
      expected[i] = lines[i]!.replace(/\[.\]/, checked ? "[ ]" : "[x]");
      expect(toggleMarkdownTask(source, i + 1, !checked)).toBe(
        expected.join("\n"),
      );
    }
  });

  it("keeps Windows line breaks", () => {
    expect(toggleMarkdownTask("Intro\r\n\r\n- [ ] Milk", 3, true)).toBe(
      "Intro\r\n\r\n- [x] Milk",
    );
  });

  it("ignores lines that are not tasks", () => {
    expect(toggleMarkdownTask(sample, 1, true)).toBe(sample);
    expect(toggleMarkdownTask(sample, 2, true)).toBe(sample);
    expect(toggleMarkdownTask(sample, 99, true)).toBe(sample);
  });

  it.each(["Other", "Same"])(
    "skips a task folded into a repaired table (label: %s)",
    (label) => {
      const table = `${JAMMED_TABLE}\n- [ ] ${label}\n\n\n`;
      const source = `${table}- [ ] Same`;
      const line = lastPreviewLine(source, "- [ ] Same");
      expect(toggleMarkdownTask(source, line, true)).toBe(`${table}- [x] Same`);
    },
  );

  it("finds the task in the source when a repaired table shifts lines", () => {
    const source = `${JAMMED_TABLE}\n\n- [ ] Buy milk\n- [ ] Buy milk`;
    const line = lastPreviewLine(source, "- [ ] Buy milk");
    expect(line).toBeGreaterThan(4);

    expect(toggleMarkdownTask(source, line, true)).toBe(
      `${JAMMED_TABLE}\n\n- [ ] Buy milk\n- [x] Buy milk`,
    );
  });

  it("toggles a task that shares its line with a repaired table", () => {
    const source = `Intro\n\n- [ ] Compare ${JAMMED_TABLE}`;
    expect(unjamMarkdownTables(source)).not.toBe(source);
    expect(toggleMarkdownTask(source, 3, true)).toBe(
      `Intro\n\n- [x] Compare ${JAMMED_TABLE}`,
    );
  });

  it("finds a task directly above a repaired table", () => {
    const source = `Intro\n\n- [ ] Milk\n${JAMMED_TABLE}`;
    expect(toggleMarkdownTask(source, 3, true)).toBe(
      `Intro\n\n- [x] Milk\n${JAMMED_TABLE}`,
    );
  });
});
