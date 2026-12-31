import { useState } from 'react';

import {
  StickyNotesOverlay,
  StickyNotesProvider,
  StickyNotesThemeToggle,
} from '../src/index';

export function App() {
  const [dockOpen, setDockOpen] = useState(true);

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
          Notes persist in IndexedDB in this browser. Add one from the dock, then
          drag, resize, or hide it. Refresh to confirm they come back.
        </p>
        <p className="mt-2 max-w-xl text-slate-600 dark:text-slate-400">
          Notes use markdown. Headings, lists, links, and{' '}
          <code className="rounded bg-slate-200 px-1 dark:bg-slate-800">
            **bold**
          </code>{' '}
          preview when you leave the editor.
        </p>
        <p className="mt-2 max-w-xl text-slate-600 dark:text-slate-400">
          Close the dock with X. Reopen it with the note button in the
          bottom-right, or with Open dock below.
        </p>
        <p className="mt-2 max-w-xl text-slate-600 dark:text-slate-400">
          The package owns light and dark. Host apps wrap with
          StickyNotesProvider, then hook in with StickyNotesThemeToggle or
          useStickyNotesTheme().
        </p>
        <button
          type="button"
          data-testid="demo-open-dock"
          className="mt-4 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-800 shadow-sm hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
          onClick={() => setDockOpen(true)}
        >
          Open dock
        </button>
        <StickyNotesOverlay
          dockOpen={dockOpen}
          onDockOpenChange={setDockOpen}
        />
      </div>
    </StickyNotesProvider>
  );
}
