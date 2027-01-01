import { fireEvent, render, screen } from "@testing-library/react";

import {
  StickyNotesProvider,
  StickyNotesThemeProvider,
  StickyNotesThemeToggle,
  useStickyNotesTheme,
} from "../src/index";
import { STICKY_NOTES_DARK_CLASS } from "../src/theme/colorScheme";
import { deleteIndexedDb } from "./setup";
import { resetStickyNotesDbCacheForTests } from "../src/store/indexedDb";

function ModeLabel() {
  const { mode, resolvedMode } = useStickyNotesTheme();
  return (
    <div>
      <span data-testid="theme-mode">{mode}</span>
      <span data-testid="theme-resolved">{resolvedMode}</span>
    </div>
  );
}

describe("StickyNotesThemeProvider", () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it("does not mutate the document element", () => {
    render(
      <StickyNotesThemeProvider mode="dark" storageKey={null}>
        <ModeLabel />
      </StickyNotesThemeProvider>,
    );

    expect(screen.getByTestId("theme-mode")).toHaveTextContent("dark");
    expect(screen.getByTestId("theme-resolved")).toHaveTextContent("dark");
    expect(document.documentElement).not.toHaveClass(STICKY_NOTES_DARK_CLASS);
    expect(document.documentElement.style.colorScheme).not.toBe("dark");
    expect(screen.getByTestId("sticky-notes-portal-root")).toHaveClass(
      STICKY_NOTES_DARK_CLASS,
    );
  });

  it("toggles light and dark from StickyNotesThemeToggle on chrome only", () => {
    render(
      <StickyNotesThemeProvider defaultMode="light" storageKey={null}>
        <StickyNotesThemeToggle />
      </StickyNotesThemeProvider>,
    );

    const toggle = screen.getByTestId("sticky-notes-theme-toggle");
    const portal = screen.getByTestId("sticky-notes-portal-root");
    expect(portal).not.toHaveClass(STICKY_NOTES_DARK_CLASS);

    fireEvent.click(toggle);
    expect(portal).toHaveClass(STICKY_NOTES_DARK_CLASS);
    expect(document.documentElement).not.toHaveClass(STICKY_NOTES_DARK_CLASS);

    fireEvent.click(toggle);
    expect(portal).not.toHaveClass(STICKY_NOTES_DARK_CLASS);
  });

  it("persists the mode when a storage key is set", () => {
    const storageKey = "sticky-notes-theme-test";
    const { unmount } = render(
      <StickyNotesThemeProvider defaultMode="light" storageKey={storageKey}>
        <StickyNotesThemeToggle />
      </StickyNotesThemeProvider>,
    );

    fireEvent.click(screen.getByTestId("sticky-notes-theme-toggle"));
    expect(window.localStorage.getItem(storageKey)).toBe("dark");
    unmount();

    render(
      <StickyNotesThemeProvider defaultMode="light" storageKey={storageKey}>
        <ModeLabel />
      </StickyNotesThemeProvider>,
    );
    expect(screen.getByTestId("theme-mode")).toHaveTextContent("dark");
  });

  it("lets the host hook into theme from StickyNotesProvider", async () => {
    await resetStickyNotesDbCacheForTests();
    await deleteIndexedDb("theme-host-hook");
    const onThemeModeChange = vi.fn();
    const onResolvedThemeChange = vi.fn();

    render(
      <StickyNotesProvider
        databaseName="theme-host-hook"
        defaultThemeMode="light"
        themeStorageKey={null}
        onThemeModeChange={onThemeModeChange}
        onResolvedThemeChange={onResolvedThemeChange}
      >
        <ModeLabel />
        <StickyNotesThemeToggle />
      </StickyNotesProvider>,
    );

    expect(screen.getByTestId("theme-mode")).toHaveTextContent("light");
    expect(onResolvedThemeChange).toHaveBeenCalledWith("light");

    fireEvent.click(screen.getByTestId("sticky-notes-theme-toggle"));
    expect(document.documentElement).not.toHaveClass(STICKY_NOTES_DARK_CLASS);
    expect(onThemeModeChange).toHaveBeenCalledWith("dark");
    expect(onResolvedThemeChange).toHaveBeenCalledWith("dark");
    expect(screen.getByTestId("theme-resolved")).toHaveTextContent("dark");
  });

  it("namespaces theme storage by databaseName and migrates the legacy key", async () => {
    await resetStickyNotesDbCacheForTests();
    await deleteIndexedDb("theme-ns-test");
    window.localStorage.setItem("react-idb-sticky-notes-theme", "dark");

    render(
      <StickyNotesProvider databaseName="theme-ns-test">
        <ModeLabel />
      </StickyNotesProvider>,
    );

    expect(screen.getByTestId("theme-mode")).toHaveTextContent("dark");
    expect(
      window.localStorage.getItem("react-idb-sticky-notes:theme-ns-test:theme"),
    ).toBe("dark");
    expect(document.documentElement).not.toHaveClass(STICKY_NOTES_DARK_CLASS);
  });
});
