import {
  applyStickyNotesColorScheme,
  getSystemColorScheme,
  resolveStickyNotesColorScheme,
  STICKY_NOTES_DARK_CLASS,
  STICKY_NOTES_ROOT_CLASS,
  stickyNotesThemeStorageKey,
} from "../src/theme/colorScheme";

function mockMatchMedia(matches: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: query.includes("prefers-color-scheme: dark") ? matches : false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
    onchange: null,
  })) as typeof window.matchMedia;
}

describe("colorScheme", () => {
  it("toggles the dark class and color-scheme on the given root", () => {
    const root = document.createElement("div");
    applyStickyNotesColorScheme("dark", root);
    expect(root).toHaveClass(STICKY_NOTES_ROOT_CLASS);
    expect(root).toHaveClass(STICKY_NOTES_DARK_CLASS);
    expect(root.style.colorScheme).toBe("dark");

    applyStickyNotesColorScheme("light", root);
    expect(root).toHaveClass(STICKY_NOTES_ROOT_CLASS);
    expect(root).not.toHaveClass(STICKY_NOTES_DARK_CLASS);
    expect(root.style.colorScheme).toBe("light");
    expect(document.documentElement).not.toHaveClass(STICKY_NOTES_DARK_CLASS);
    expect(document.documentElement).not.toHaveClass(STICKY_NOTES_ROOT_CLASS);
    expect(document.documentElement.style.colorScheme).not.toBe("dark");
  });

  it("resolves system from matchMedia", () => {
    mockMatchMedia(true);
    expect(getSystemColorScheme()).toBe("dark");
    expect(resolveStickyNotesColorScheme("system")).toBe("dark");
    expect(resolveStickyNotesColorScheme("light")).toBe("light");

    mockMatchMedia(false);
    expect(resolveStickyNotesColorScheme("system")).toBe("light");
  });

  it("namespaces the theme storage key by database name", () => {
    expect(stickyNotesThemeStorageKey("react-idb-sticky-notes-demo")).toBe(
      "react-idb-sticky-notes:react-idb-sticky-notes-demo:theme",
    );
  });
});
