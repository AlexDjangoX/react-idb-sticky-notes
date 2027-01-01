import { fireEvent, render, screen } from "@testing-library/react";

import { StickyNotesThemeProvider } from "../src/theme/StickyNotesThemeProvider";
import { Popover } from "../src/ui/Popover";

describe("Popover", () => {
  it("toggles on click, stays on content click, and closes on outside pointer or Escape", () => {
    render(
      <StickyNotesThemeProvider storageKey={null}>
        <Popover content={<div>cheatsheet</div>}>
          <button type="button">Help</button>
        </Popover>
      </StickyNotesThemeProvider>,
    );

    const help = screen.getByRole("button", { name: "Help" });
    expect(help).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(help);
    expect(help).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("dialog")).toHaveTextContent("cheatsheet");

    fireEvent.pointerDown(screen.getByRole("dialog"));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    fireEvent.click(help);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(help);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("pins the panel to the trigger and keeps it in the viewport", () => {
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 400,
    });
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: 800,
    });

    render(
      <StickyNotesThemeProvider storageKey={null}>
        <Popover
          content={<div style={{ width: 320, height: 80 }}>cheatsheet</div>}
        >
          <button type="button">Help</button>
        </Popover>
      </StickyNotesThemeProvider>,
    );

    const help = screen.getByRole("button", { name: "Help" });
    const trigger = help.parentElement!;
    vi.spyOn(trigger, "getBoundingClientRect").mockReturnValue({
      x: 16,
      y: 80,
      top: 80,
      left: 16,
      right: 44,
      bottom: 108,
      width: 28,
      height: 28,
      toJSON: () => ({}),
    });

    fireEvent.click(help);
    const panel = screen.getByRole("dialog");
    vi.spyOn(panel, "offsetWidth", "get").mockReturnValue(320);
    vi.spyOn(panel, "offsetHeight", "get").mockReturnValue(80);
    fireEvent.resize(window);

    expect(panel.style.left).toBe("16px");
    expect(panel.style.top).toBe("116px");
    expect(panel.style.position).toBe("fixed");
  });
});
