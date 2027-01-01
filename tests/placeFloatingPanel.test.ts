import { placeFloatingPanel } from "../src/ui/placeFloatingPanel";

const panel = { width: 320, height: 400 };

describe("placeFloatingPanel", () => {
  it("end-aligns below a trigger that has room on the left", () => {
    expect(
      placeFloatingPanel(
        { top: 80, left: 400, right: 428, bottom: 108, width: 28, height: 28 },
        panel,
        { width: 1200, height: 800 },
      ),
    ).toEqual({ top: 116, left: 108 });
  });

  it("flips to start alignment when the note sits on the left edge", () => {
    expect(
      placeFloatingPanel(
        { top: 80, left: 16, right: 44, bottom: 108, width: 28, height: 28 },
        panel,
        { width: 400, height: 800 },
      ),
    ).toEqual({ top: 116, left: 16 });
  });

  it("clamps horizontally so a wide panel stays in the viewport", () => {
    expect(
      placeFloatingPanel(
        { top: 80, left: 10, right: 38, bottom: 108, width: 28, height: 28 },
        panel,
        { width: 300, height: 800 },
      ),
    ).toEqual({ top: 116, left: 8 });
  });

  it("flips above the trigger when there is no room below", () => {
    expect(
      placeFloatingPanel(
        {
          top: 500,
          left: 400,
          right: 428,
          bottom: 528,
          width: 28,
          height: 28,
        },
        panel,
        { width: 1200, height: 560 },
      ),
    ).toEqual({ top: 92, left: 108 });
  });
});
