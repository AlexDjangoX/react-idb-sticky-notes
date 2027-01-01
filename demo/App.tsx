import { useState } from "react";

import {
  StickyNotesOverlay,
  StickyNotesProvider,
  StickyNotesThemeToggle,
  type StickyNotesLauncherPosition,
} from "../src/index";

const LAUNCHER_POSITIONS: StickyNotesLauncherPosition[] = [
  "bottom-right",
  "bottom-left",
  "top-right",
  "top-left",
];

export function App() {
  const [dockOpen, setDockOpen] = useState(true);
  const [launcherPosition, setLauncherPosition] =
    useState<StickyNotesLauncherPosition>("bottom-right");
  const [showLauncher, setShowLauncher] = useState(true);

  return (
    <StickyNotesProvider databaseName="react-idb-sticky-notes-demo">
      <div className="min-h-screen bg-slate-100 p-8 dark:bg-slate-950">
        <div className="flex max-w-xl items-start justify-between gap-4">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
            Sticky notes
          </h1>
          <StickyNotesThemeToggle />
        </div>
        <p className="mt-2 max-w-xl text-slate-600 dark:text-slate-400">
          Notes persist in IndexedDB in this browser. Add one from the dock,
          then drag, resize, or hide it. Refresh to confirm they come back.
        </p>
        <p className="mt-2 max-w-xl text-slate-600 dark:text-slate-400">
          Notes use markdown. Headings, lists, links, and{" "}
          <code className="rounded bg-slate-200 px-1 dark:bg-slate-800">
            **bold**
          </code>{" "}
          preview when you leave the editor.
        </p>
        <p className="mt-2 max-w-xl text-slate-600 dark:text-slate-400">
          Close the dock with X. Reopen it with the note button (pick a corner
          below), or with Open dock. Uncheck the built-in launcher to use only
          your own control.
        </p>
        <p className="mt-2 max-w-xl text-slate-600 dark:text-slate-400">
          The package owns light and dark. Host apps wrap with
          StickyNotesProvider, then hook in with StickyNotesThemeToggle or
          useStickyNotesTheme().
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            data-testid="demo-open-dock"
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-800 shadow-sm hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            onClick={() => setDockOpen(true)}
          >
            Open dock
          </button>
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={showLauncher}
              onChange={(event) => setShowLauncher(event.target.checked)}
            />
            Built-in launcher
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            Corner
            <select
              className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
              value={launcherPosition}
              onChange={(event) =>
                setLauncherPosition(
                  event.target.value as StickyNotesLauncherPosition,
                )
              }
            >
              {LAUNCHER_POSITIONS.map((position) => (
                <option key={position} value={position}>
                  {position}
                </option>
              ))}
            </select>
          </label>
        </div>
        <StickyNotesOverlay
          dockOpen={dockOpen}
          onDockOpenChange={setDockOpen}
          launcherPosition={launcherPosition}
          launcher={showLauncher ? undefined : false}
        />
      </div>
    </StickyNotesProvider>
  );
}
