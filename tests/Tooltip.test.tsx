import { act, fireEvent, render, screen } from "@testing-library/react";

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
      <Tooltip label="Copy note to clipboard">
        <button type="button">Copy</button>
      </Tooltip>,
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
});
