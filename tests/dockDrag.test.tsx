import { fireEvent, screen } from "@testing-library/react";

import { createTestDatabase, drag, press } from "./renderStickyNotes";

function renderDock() {
  createTestDatabase().render();
  return screen.getByRole("group", { name: /drag to reposition/ });
}

describe("dock dragging", () => {
  it("follows the pointer and remembers where it was dropped", () => {
    const dock = renderDock();

    const gesture = press(dock);
    gesture.move(100, 50);
    expect(dock).toHaveStyle({ top: "170px", left: "124px" });

    gesture.release(100, 50);
    expect(dock).toHaveStyle({ top: "170px", left: "124px" });
    expect(Object.values(localStorage)).toContain(
      JSON.stringify({ top: 170, left: 124 }),
    );
  });

  it("stays inside the viewport", () => {
    const dock = renderDock();
    drag(dock, -500, -500);
    expect(dock).toHaveStyle({ top: "60px", left: "0px" });
  });

  it("does not move when a button is pressed", () => {
    const dock = renderDock();
    drag(screen.getByTestId("sticky-notes-dock-add"), 100, 50);
    expect(dock).toHaveStyle({ top: "120px", left: "24px" });
  });

  it("accepts the first tap on a button after a touch drag", async () => {
    const dock = renderDock();
    const touch = { pointerType: "touch" };
    // Browsers send no click after a touch drag.
    drag(dock, 100, 50, touch);

    const add = screen.getByTestId("sticky-notes-dock-add");
    drag(add, 0, 0, touch);
    fireEvent.click(add);
    expect(await screen.findByTestId("sticky-note")).toBeInTheDocument();
  });

  it("moves with the arrow keys", () => {
    const dock = renderDock();
    fireEvent.keyDown(dock, { key: "ArrowRight" });
    fireEvent.keyDown(dock, { key: "ArrowDown", shiftKey: true });
    expect(dock).toHaveStyle({ top: "140px", left: "28px" });
  });
});
