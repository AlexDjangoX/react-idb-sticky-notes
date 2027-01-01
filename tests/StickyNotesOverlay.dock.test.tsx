import { useState, type ReactElement } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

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
    expect(launcher).toHaveClass("risn:left-4", "risn:bottom-4");
  });

  it("places the launcher at explicit top and left coordinates", () => {
    renderOverlay(
      <StickyNotesOverlay launcherPosition={{ top: 80, left: 24 }} />,
    );

    const launcher = screen.getByTestId("sticky-notes-launcher");
    expect(launcher).not.toHaveAttribute("data-launcher-position");
    expect(launcher).not.toHaveClass("risn:right-4", "risn:bottom-4");
    expect(launcher).toHaveStyle({ top: "80px", left: "24px" });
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
    expect(launcher).toHaveClass("risn:right-4", "risn:top-4");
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

  it("uses overlay stacking 40 by default and honors zIndex", () => {
    const { unmount } = renderOverlay(<StickyNotesOverlay />);
    expect(
      screen
        .getByTestId("sticky-notes-overlay")
        .style.getPropertyValue("--risn-z-overlay"),
    ).toBe("40");
    unmount();

    renderOverlay(<StickyNotesOverlay zIndex={80} />);
    const overlay = screen.getByTestId("sticky-notes-overlay");
    expect(overlay.style.getPropertyValue("--risn-z-overlay")).toBe("80");
    expect(overlay).toHaveClass("risn-root");
    expect(document.documentElement).not.toHaveClass("risn-root");
    expect(
      screen.getByTestId("sticky-notes-dock").querySelector(".risn-dock"),
    ).not.toBeNull();
  });

  it("namespaces dock position by databaseName and migrates the legacy key", async () => {
    window.localStorage.setItem(
      "sticky-notes-dock-position",
      JSON.stringify({ top: 88, left: 42 }),
    );
    renderOverlay();
    await waitFor(() => {
      expect(
        window.localStorage.getItem(
          "react-idb-sticky-notes:overlay-dock-test:dock-position",
        ),
      ).toBe(JSON.stringify({ top: 88, left: 42 }));
    });
  });
});

describe("StickyNotesOverlay markdown colors", () => {
  beforeEach(async () => {
    await resetStickyNotesDbCacheForTests();
    await deleteIndexedDb("overlay-md-colors");
  });

  it("applies markdownColors to the overlay and tooltip portal", () => {
    render(
      <StickyNotesProvider
        databaseName="overlay-md-colors"
        defaultThemeMode="light"
        themeStorageKey={null}
        markdownColors={{
          heading: "#0f766e",
          text: "#1e293b",
          accent: "#115e59",
        }}
      >
        <StickyNotesOverlay />
      </StickyNotesProvider>,
    );

    const overlay = screen.getByTestId("sticky-notes-overlay");
    const portal = screen.getByTestId("sticky-notes-portal-root");
    expect(overlay.style.getPropertyValue("--risn-md-heading")).toBe("#0f766e");
    expect(overlay.style.getPropertyValue("--risn-md-text")).toBe("#1e293b");
    expect(overlay.style.getPropertyValue("--risn-md-accent")).toBe("#115e59");
    expect(portal.style.getPropertyValue("--risn-md-heading")).toBe("#0f766e");
    expect(portal.style.getPropertyValue("--risn-md-text")).toBe("#1e293b");
    expect(portal.style.getPropertyValue("--risn-md-accent")).toBe("#115e59");
  });
});
