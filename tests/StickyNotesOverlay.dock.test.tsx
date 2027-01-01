import { useState, type ReactElement } from "react";
import { fireEvent, render, screen } from "@testing-library/react";

import { StickyNotesOverlay } from "../src/overlay/StickyNotesOverlay";
import { StickyNotesDockToggle } from "../src/overlay/StickyNotesDockToggle";
import { StickyNotesProvider } from "../src/session/StickyNotesProvider";
import { deleteIndexedDb } from "./setup";
import { resetStickyNotesDbCacheForTests } from "../src/store/indexedDb";

function renderOverlay(ui: ReactElement = <StickyNotesOverlay />) {
  return render(
    <StickyNotesProvider
      databaseName="overlay-dock-test"
      defaultThemeMode="light"
      themeStorageKey={null}
    >
      {ui}
    </StickyNotesProvider>,
  );
}

describe("StickyNotesOverlay dock", () => {
  beforeEach(async () => {
    await resetStickyNotesDbCacheForTests();
    await deleteIndexedDb("overlay-dock-test");
  });

  it("reopens the dock from the launcher after close", () => {
    renderOverlay();

    const dock = screen.getByTestId("sticky-notes-dock");
    expect(dock).not.toHaveAttribute("hidden");

    fireEvent.click(screen.getByTestId("sticky-notes-dock-close"));
    expect(dock).toHaveAttribute("hidden");

    fireEvent.click(screen.getByTestId("sticky-notes-dock-toggle"));
    expect(dock).not.toHaveAttribute("hidden");
  });

  it("pins the launcher to the requested corner", () => {
    renderOverlay(<StickyNotesOverlay launcherPosition="bottom-left" />);

    const launcher = screen.getByTestId("sticky-notes-launcher");
    expect(launcher).toHaveAttribute("data-launcher-position", "bottom-left");
    expect(launcher).toHaveClass("left-4", "bottom-4");
  });

  it("hides the built-in launcher when launcher is false", () => {
    renderOverlay(<StickyNotesOverlay launcher={false} />);

    expect(
      screen.queryByTestId("sticky-notes-launcher"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("sticky-notes-dock-toggle"),
    ).not.toBeInTheDocument();
  });

  it("renders a host-supplied launcher in the same corner", () => {
    renderOverlay(
      <StickyNotesOverlay
        launcherPosition="top-right"
        launcher={
          <button type="button" data-testid="host-launcher">
            Notes
          </button>
        }
      />,
    );

    const launcher = screen.getByTestId("sticky-notes-launcher");
    expect(launcher).toHaveAttribute("data-launcher-position", "top-right");
    expect(launcher).toHaveClass("right-4", "top-4");
    expect(screen.getByTestId("host-launcher")).toBeInTheDocument();
    expect(
      screen.queryByTestId("sticky-notes-dock-toggle"),
    ).not.toBeInTheDocument();
  });

  it("lets a host StickyNotesDockToggle reopen the dock", () => {
    function Host() {
      const [open, setOpen] = useState(true);
      return (
        <>
          <StickyNotesDockToggle open={open} onOpenChange={setOpen} />
          <StickyNotesOverlay
            launcher={false}
            dockOpen={open}
            onDockOpenChange={setOpen}
          />
        </>
      );
    }

    renderOverlay(<Host />);

    const dock = screen.getByTestId("sticky-notes-dock");
    expect(dock).not.toHaveAttribute("hidden");
    expect(
      screen.queryByTestId("sticky-notes-launcher"),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("sticky-notes-dock-close"));
    expect(dock).toHaveAttribute("hidden");

    fireEvent.click(screen.getByTestId("sticky-notes-dock-toggle"));
    expect(dock).not.toHaveAttribute("hidden");
  });
});
