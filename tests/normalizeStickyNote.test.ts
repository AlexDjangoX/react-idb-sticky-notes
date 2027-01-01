import { normalizeStickyNote } from "../src/geometry/normalizeStickyNote";

describe("normalizeStickyNote", () => {
  it("fills defaults for missing fields", () => {
    const note = normalizeStickyNote({ id: "n1" });
    expect(note.id).toBe("n1");
    expect(note.content).toBe("");
    expect(note.visible).toBe(true);
    expect(note.size.width).toBeGreaterThan(0);
    expect(note.position.top).toBe(100);
  });

  it("keeps finite stored geometry", () => {
    const note = normalizeStickyNote({
      id: "n2",
      content: "hello",
      position: { top: 40, left: 80 },
      size: { width: 220, height: 180 },
    });
    expect(note.content).toBe("hello");
    expect(note.position).toEqual({ top: 40, left: 80 });
    expect(note.size).toEqual({ width: 220, height: 180 });
  });
});
