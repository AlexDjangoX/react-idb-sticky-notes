import {
  hasJammedMarkdownTable,
  hasMarkdownTable,
  unjamMarkdownTables,
} from "../src/content/markdownTable";
import { looksLikeMarkdown } from "../src/content/looksLikeMarkdown";

const JAMMED =
  "| Person | Polish | English | | ------------ | ------------ | ------------------------ | | ja | rozstrzygnę | I will decide | | ty | rozstrzygniesz | you will decide |";

describe("markdown tables", () => {
  it("detects a proper GFM table", () => {
    const table = "| A | B |\n| --- | --- |\n| 1 | 2 |";
    expect(hasMarkdownTable(table)).toBe(true);
    expect(looksLikeMarkdown(table)).toBe(true);
  });

  it("detects a jammed one-line table", () => {
    expect(hasMarkdownTable(JAMMED)).toBe(false);
    expect(hasJammedMarkdownTable(JAMMED)).toBe(true);
    expect(looksLikeMarkdown(JAMMED)).toBe(true);
  });

  it("restores jammed tables into GFM rows", () => {
    const restored = unjamMarkdownTables(
      `**Title**\n\n${JAMMED}\n\nThis is part of the wider pattern.`,
    );
    expect(restored).toContain("| Person | Polish | English |");
    expect(restored).toContain("| --- | --- | --- |");
    expect(restored).toContain("| ja | rozstrzygnę | I will decide |");
    expect(restored).toContain("| ty | rozstrzygniesz | you will decide |");
    expect(hasMarkdownTable(restored)).toBe(true);
  });

  it.each([
    "| A | B | | --- | --- | | 1 | 2 | | 3 | 4 |",
    "| A | B || --- | --- || 1 | 2 || 3 | 4 |",
    "| A | B | --- | --- | 1 | 2 | 3 | 4 |",
  ])("keeps columns aligned in %s", (jammed) => {
    expect(unjamMarkdownTables(jammed)).toBe(
      "| A | B |\n| --- | --- |\n| 1 | 2 |\n| 3 | 4 |",
    );
  });

  it.each([
    ["| A |  | --- | --- | 1 | 2 |", "| A |  |\n| --- | --- |\n| 1 | 2 |"],
    [
      "| A | B |  | --- | --- | --- | 1 | 2 | 3 |",
      "| A | B |  |\n| --- | --- | --- |\n| 1 | 2 | 3 |",
    ],
    ["| A |  | | --- | --- | | 1 | 2 |", "| A |  |\n| --- | --- |\n| 1 | 2 |"],
  ])("keeps an empty last header cell in %s", (jammed, expected) => {
    expect(unjamMarkdownTables(jammed)).toBe(expected);
  });

  it("keeps an empty cell at the start of a row", () => {
    expect(
      unjamMarkdownTables("| A | B | | --- | --- | |  | 2 | | 3 | 4 |"),
    ).toBe("| A | B |\n| --- | --- |\n|  | 2 |\n| 3 | 4 |");
  });

  it("leaves an already valid table alone", () => {
    const table = "| A | B |\n| --- | --- |\n| 1 | 2 |";
    expect(unjamMarkdownTables(table)).toBe(table);
  });

  it("pads a short delimiter row so GFM will parse the table", () => {
    const broken =
      "| Element | Example | Notes |\n| --- | --- |\n| Emphasis | **bold** | Can nest |";
    const restored = unjamMarkdownTables(broken);
    expect(restored).toContain("| --- | --- | --- |");
    expect(hasMarkdownTable(restored)).toBe(true);
  });

  it("keeps column alignment when padding a short delimiter row", () => {
    const header = "| A | B | C | D |";
    const row = "| 1 | 2 | 3 | 4 |";
    expect(
      unjamMarkdownTables(`${header}\n| :--- | ---: | :---: |\n${row}`),
    ).toBe(`${header}\n| :--- | ---: | :---: | --- |\n${row}`);
  });
});
