import { clampStickyNoteToViewport } from "../src/geometry/clampStickyNotePosition";
import { STICKY_MIN_SIZE, STICKY_MIN_WIDTH } from "../src/model/constants";
import { createStickyNote } from "./fixtures";

describe("clampStickyNoteToViewport", () => {
  it("enforces minimum size when the viewport can fit it", () => {
    const clamped = clampStickyNoteToViewport(
      createStickyNote({
        size: { width: 50, height: 50 },
        position: { top: 100, left: 100 },
      }),
      { width: 1000, height: 800 },
    );

    expect(clamped.size.width).toBe(STICKY_MIN_WIDTH);
    expect(clamped.size.height).toBe(STICKY_MIN_SIZE);
  });

  it("shrinks width below STICKY_MIN_WIDTH when the viewport is narrower", () => {
    const clamped = clampStickyNoteToViewport(
      createStickyNote({
        size: { width: STICKY_MIN_WIDTH, height: STICKY_MIN_SIZE },
        position: { top: 80, left: 40 },
      }),
      { width: 200, height: 800 },
    );

    expect(clamped.size.width).toBe(200);
    expect(clamped.position.left).toBe(0);
  });
});
