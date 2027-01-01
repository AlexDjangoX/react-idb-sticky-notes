import { act, fireEvent, render, screen } from "@testing-library/react";

import { StickyNotesThemeProvider } from "../src/theme/StickyNotesThemeProvider";
import { Tooltip } from "../src/ui/Tooltip";

describe("Tooltip", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the label on hover after a short delay", () => {
    render(
      <StickyNotesThemeProvider storageKey={null}>
        <Tooltip label="Copy note to clipboard">
          <button type="button">Copy</button>
        </Tooltip>
      </StickyNotesThemeProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Copy" }).parentElement;
    expect(trigger).toBeTruthy();
    fireEvent.mouseEnter(trigger!);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(screen.getByRole("tooltip")).toHaveTextContent(
      "Copy note to clipboard",
    );

    fireEvent.mouseLeave(trigger!);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("renders a React node label", () => {
    render(
      <StickyNotesThemeProvider storageKey={null}>
        <Tooltip label={<strong>bold help</strong>}>
          <button type="button">Help</button>
        </Tooltip>
      </StickyNotesThemeProvider>,
    );

    fireEvent.mouseEnter(
      screen.getByRole("button", { name: "Help" }).parentElement!,
    );
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(
      screen.getByRole("tooltip").querySelector("strong"),
    ).toHaveTextContent("bold help");
  });
});
