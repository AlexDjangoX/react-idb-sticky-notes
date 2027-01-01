import { useEffect, useState } from "react";

import {
  StickyNotesOverlay,
  StickyNotesProvider,
  StickyNotesThemeToggle,
  useStickyNotes,
  type StickyNotesColorScheme,
  type StickyNotesLauncherPosition,
} from "../src/index";
import { SAMPLE_NOTE_MARKDOWN } from "./sampleNoteMarkdown";

const LAUNCHER_POSITIONS: StickyNotesLauncherPosition[] = [
  "bottom-right",
  "bottom-left",
  "top-right",
  "top-left",
];

function syncPageTheme(scheme: StickyNotesColorScheme) {
  document.documentElement.classList.toggle("dark", scheme === "dark");
  document.documentElement.style.colorScheme = scheme;
}

const DEMO_CREATE_NOTE_LABEL = "Markdown Gallery";
const REMEMBER_AI_NOTE = "Remember AI can write markdown for you";

let rememberAiNoteSeeded = false;

function DemoPage() {
  const { addNote, deleteNote, notes, loadNotes, updateNote } =
    useStickyNotes();
  const [dockOpen, setDockOpen] = useState(true);
  const [notesReady, setNotesReady] = useState(false);
  const [launcherPosition, setLauncherPosition] =
    useState<StickyNotesLauncherPosition>("bottom-right");
  const [showLauncher, setShowLauncher] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void loadNotes().then(() => {
      if (!cancelled) setNotesReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [loadNotes]);

  useEffect(() => {
    if (!notesReady || rememberAiNoteSeeded) return;
    rememberAiNoteSeeded = true;
    const matches = notes.filter((note) =>
      note.content.includes(REMEMBER_AI_NOTE),
    );
    const [keep, ...extras] = matches;
    for (const extra of extras) {
      void deleteNote(extra.id);
    }
    if (!keep) {
      void addNote({ content: REMEMBER_AI_NOTE });
      return;
    }
    if (keep.content !== REMEMBER_AI_NOTE) {
      void updateNote({ ...keep, content: REMEMBER_AI_NOTE });
    }
  }, [addNote, deleteNote, notes, notesReady, updateNote]);

  return (
    <div className="min-h-screen bg-slate-100 p-8 dark:bg-slate-950">
      <div className="flex max-w-xl items-start justify-between gap-4">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Sticky notes
        </h1>
        <StickyNotesThemeToggle />
      </div>
      <p className="mt-2 max-w-xl text-slate-600 dark:text-slate-400">
        Sticky notes that live in your app. Create one from the dock or your own
        button — refresh, and they come back from IndexedDB.
      </p>
      <p className="mt-2 max-w-xl text-slate-600 dark:text-slate-400">
        Full markdown: headings, tables, lists, links, strikethrough, inline
        code, code blocks, blockquotes, task lists, images, and footnotes,
        previewed when you leave the editor.
      </p>
      <button
        type="button"
        data-testid="demo-create-from-app"
        className="mt-2 cursor-pointer rounded-lg border border-red-500 bg-white px-3 py-1.5 text-sm text-slate-800 shadow-sm hover:border-red-600 hover:bg-slate-50 dark:border-red-400 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-red-300 dark:hover:bg-slate-800"
        onClick={() => {
          void addNote({ content: SAMPLE_NOTE_MARKDOWN });
        }}
      >
        {DEMO_CREATE_NOTE_LABEL}
      </button>
      <p className="mt-1 max-w-xl text-sm text-slate-600 dark:text-slate-400">
        <a
          href="https://www.markdownguide.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-slate-800 underline underline-offset-2 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white"
        >
          Markdown syntax guide
        </a>
      </p>
      <p className="mt-2 max-w-xl text-slate-600 dark:text-slate-400">
        Drag and resize anywhere. Color, copy, hide, two-step delete.
      </p>
      <p className="mt-2 max-w-xl text-slate-600 dark:text-slate-400">
        Dock and launcher stay in your chrome — they will not restyle the host
        page.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          data-testid="demo-open-dock"
          className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-800 shadow-sm hover:border-slate-400 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-500 dark:hover:bg-slate-800"
          onClick={() => setDockOpen(true)}
        >
          Open dock
        </button>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={showLauncher}
              onChange={(event) => setShowLauncher(event.target.checked)}
            />
            Built-in launcher
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            Corner
            <select
              className="cursor-pointer appearance-none rounded-lg border border-slate-300 bg-white py-1.5 pl-3 pr-9 text-sm text-slate-800 shadow-sm hover:border-slate-400 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-500 dark:hover:bg-slate-800 [--demo-chevron:url('data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20fill=%27none%27%20viewBox=%270%200%2024%2024%27%20stroke=%27%23334155%27%20stroke-width=%272%27%3E%3Cpath%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20d=%27m6%209%206%206%206-6%27/%3E%3C/svg%3E')] dark:[--demo-chevron:url('data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20fill=%27none%27%20viewBox=%270%200%2024%2024%27%20stroke=%27%23cbd5e1%27%20stroke-width=%272%27%3E%3Cpath%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20d=%27m6%209%206%206%206-6%27/%3E%3C/svg%3E')]"
              style={{
                backgroundImage: "var(--demo-chevron)",
                backgroundRepeat: "no-repeat",
                backgroundSize: "12px 12px",
                backgroundPosition: "right 0.75rem center",
              }}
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
  );
}

export function App() {
  useEffect(() => {
    return () => {
      document.documentElement.classList.remove("dark");
      document.documentElement.style.colorScheme = "";
    };
  }, []);

  return (
    <StickyNotesProvider
      databaseName="react-idb-sticky-notes-demo"
      onResolvedThemeChange={syncPageTheme}
    >
      <DemoPage />
    </StickyNotesProvider>
  );
}
