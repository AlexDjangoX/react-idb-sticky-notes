import { normalizeStickyNote } from "../src/geometry/normalizeStickyNote";
import {
  STICKY_DEFAULT_WIDTH,
  STICKY_MIN_WIDTH,
} from "../src/model/constants";

describe("normalizeStickyNote", () => {
  it("fills defaults for missing fields", () => {
    const note = normalizeStickyNote({ id: "n1" });
    expect(note.id).toBe("n1");
    expect(note.content).toBe("");
    expect(note.visible).toBe(true);
    expect(STICKY_DEFAULT_WIDTH).toBe(STICKY_MIN_WIDTH);
    expect(note.size.width).toBe(STICKY_DEFAULT_WIDTH);
    expect(note.position.top).toBe(100);
  });

  it("maps legacy Tailwind color classes to tokens", () => {
    const note = normalizeStickyNote({
      id: "n-color",
      color: "bg-blue-100 dark:bg-blue-300",
    });
    expect(note.color).toBe("blue");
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
