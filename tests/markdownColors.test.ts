import {
  markdownColorsToStyle,
  STICKY_NOTES_MARKDOWN_ACCENT_VAR,
  STICKY_NOTES_MARKDOWN_HEADING_VAR,
  STICKY_NOTES_MARKDOWN_TEXT_VAR,
} from "../src/theme/markdownColors";

describe("markdownColorsToStyle", () => {
  it("returns no inline vars when colors are omitted", () => {
    expect(markdownColorsToStyle(undefined)).toEqual({});
    expect(markdownColorsToStyle({})).toEqual({});
  });

  it("sets heading without forcing accent", () => {
    expect(markdownColorsToStyle({ heading: "#0f766e" })).toEqual({
      [STICKY_NOTES_MARKDOWN_HEADING_VAR]: "#0f766e",
    });
  });

  it("sets heading, text, and accent independently", () => {
    expect(
      markdownColorsToStyle({
        heading: "navy",
        text: "#1e293b",
        accent: "teal",
      }),
    ).toEqual({
      [STICKY_NOTES_MARKDOWN_HEADING_VAR]: "navy",
      [STICKY_NOTES_MARKDOWN_TEXT_VAR]: "#1e293b",
      [STICKY_NOTES_MARKDOWN_ACCENT_VAR]: "teal",
    });
  });
});
