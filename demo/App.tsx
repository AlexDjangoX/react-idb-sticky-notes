import { StickyNotesOverlay, StickyNotesProvider } from '../src/index';

export function App() {
  return (
    <div className="min-h-screen bg-slate-100 p-8 dark:bg-slate-950">
      <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
        Sticky notes
      </h1>
      <p className="mt-2 max-w-xl text-slate-600 dark:text-slate-400">
        Notes persist in IndexedDB in this browser. Add one from the dock, then
        drag, resize, or hide it. Refresh to confirm they come back.
      </p>
      <StickyNotesProvider databaseName="react-idb-sticky-notes-demo">
        <StickyNotesOverlay />
      </StickyNotesProvider>
    </div>
  );
}
