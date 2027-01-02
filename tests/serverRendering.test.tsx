import { act, screen } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";

import {
  StickyNotesOverlay,
  StickyNotesProvider,
  StickyNotesThemeToggle,
  stickyNotesDockStorageKey,
  stickyNotesThemeStorageKey,
} from "../src/index";

const DB = "server-rendering";

it("hydrates server HTML and then applies saved preferences", async () => {
  localStorage.setItem(stickyNotesThemeStorageKey(DB), "dark");
  localStorage.setItem(
    stickyNotesDockStorageKey(DB),
    JSON.stringify({ top: 200, left: 300 }),
  );
  const onResolvedThemeChange = vi.fn();
  const app = (
    <StickyNotesProvider
      databaseName={DB}
      onResolvedThemeChange={onResolvedThemeChange}
    >
      <StickyNotesThemeToggle />
      <StickyNotesOverlay />
    </StickyNotesProvider>
  );

  const container = document.createElement("div");
  container.innerHTML = renderToString(app);
  document.body.append(container);
  const serverButton = container.querySelector("button");
  expect(serverButton).toHaveAccessibleName("Switch to dark mode");

  const onRecoverableError = vi.fn();
  const root = await act(async () =>
    hydrateRoot(container, app, { onRecoverableError }),
  );

  expect(onRecoverableError).not.toHaveBeenCalled();
  expect(screen.getByTestId("sticky-notes-theme-toggle")).toBe(serverButton);
  expect(serverButton).toHaveAccessibleName("Switch to light mode");
  expect(onResolvedThemeChange.mock.calls).toEqual([["dark"]]);
  expect(screen.getByRole("group", { name: /drag/ })).toHaveStyle({
    top: "200px",
    left: "300px",
  });
  expect(screen.getByTestId("sticky-notes-portal-root")).toBeInTheDocument();

  act(() => root.unmount());
  container.remove();
});
