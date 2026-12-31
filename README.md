# react-idb-sticky-notes

Draggable, resizable sticky notes for React. Notes persist in **IndexedDB** in the visitor's browser — nothing is sent to a server.

Type in a note, click away, and **markdown** (plain-text marks like `**bold**`) turns into formatted text. Hover icons for native tooltips — no extra UI kit.

## Install

```bash
npm install react-idb-sticky-notes
```

## Usage

Wrap your **app** (not only the overlay) so the page, notes, and tooltips share one theme.

```tsx
import {
  StickyNotesProvider,
  StickyNotesOverlay,
  StickyNotesThemeToggle,
} from 'react-idb-sticky-notes';
import 'react-idb-sticky-notes/styles.css';

export function App() {
  return (
    <StickyNotesProvider databaseName="my-app-sticky-notes">
      <StickyNotesThemeToggle />
      <StickyNotesOverlay />
    </StickyNotesProvider>
  );
}
```

The launcher reopens the dock after you close it. Default corner is bottom-right.

```tsx
<StickyNotesOverlay launcherPosition="bottom-left" />
```

Hide the built-in button and use your own:

```tsx
import { useState } from 'react';
import {
  StickyNotesProvider,
  StickyNotesOverlay,
  StickyNotesDockToggle,
} from 'react-idb-sticky-notes';
import 'react-idb-sticky-notes/styles.css';

export function App() {
  const [dockOpen, setDockOpen] = useState(true);

  return (
    <StickyNotesProvider databaseName="my-app-sticky-notes">
      <button type="button" onClick={() => setDockOpen(true)}>
        Open notes
      </button>
      {/* Or the packaged toggle, placed wherever you like: */}
      <StickyNotesDockToggle
        open={dockOpen}
        onOpenChange={setDockOpen}
      />
      <StickyNotesOverlay
        launcher={false}
        dockOpen={dockOpen}
        onDockOpenChange={setDockOpen}
      />
    </StickyNotesProvider>
  );
}
```

Pass a node as `launcher` to keep the package’s corner placement but swap the button.

### `StickyNotesProvider` props

- `databaseName` (required) — IndexedDB database name. Use a name unique to your app so notes do not collide with other sites on the same origin.
- `scopeId` (optional, default `"default"`) — partition inside the store. Pass a user id to keep profiles separate on a shared device.
- `messages` (optional) — partial English-string overrides for labels and aria text.
- `themeMode` / `onThemeModeChange` (optional) — controlled `'light' | 'dark' | 'system'`. Omit both to let the package own the mode.
- `defaultThemeMode` (optional, default `"system"`) — uncontrolled starting mode.
- `onResolvedThemeChange` (optional) — `'light' | 'dark'` after system preference is applied.
- `themeStorageKey` (optional) — localStorage key (default `react-idb-sticky-notes-theme`). Pass `null` to skip persistence.

### `StickyNotesOverlay` props

- `dockOpen` / `onDockOpenChange` (optional) — controlled dock. Omit both for an internal open state. The launcher still toggles either way.
- `launcherPosition` (optional, default `"bottom-right"`) — `"bottom-right" | "bottom-left" | "top-right" | "top-left"`.
- `launcher` (optional) — omit for the built-in button. `false` hides it so you can use your own control (or `StickyNotesDockToggle`). A React node replaces the button in the chosen corner.

## Markdown (what to type in a note)

**Markdown** is a tiny shorthand you type as normal text. The note stores those characters; when you leave the editor (or use the preview control), they become headings, lists, links, and so on. You do not need a toolbar or HTML.

Click the note to edit. Click outside it, or the notepad icon, to see the formatted preview.

| You type | You see |
| --- | --- |
| `**important**` | **important** |
| `*whisper*` | *whisper* |
| `` `code` `` | `code` |
| `# Title` | A large heading |
| `## Section` | A smaller heading |
| `- milk` | A bullet |
| `1. preheat oven` | A numbered step |
| `> remember this` | A quoted aside |
| `[Docs](https://example.com)` | A link labelled Docs |
| a GitHub-style pipe table | A formatted table |

A heading or list must sit at the **start of a line**. `**bold**` can sit in the middle of a sentence.

Paste this into a note to try several marks at once:

```md
# Shopping

Get **milk** and *bread*.

## Steps

1. Walk to the shop
2. Buy the `semi-skimmed` carton
3. Come back

- eggs
- butter

| Item | Qty |
| --- | --- |
| milk | 1 |
| eggs | 6 |

> Don't forget the receipt.

Read the [recipe](https://example.com).
```

Plain sentences with no marks stay plain. A lone `**word**` still becomes bold after you click away.

### Seed a note from your app

```tsx
import { useStickyNotes } from 'react-idb-sticky-notes';

function AddRecipeNote() {
  const { addNote } = useStickyNotes();

  return (
    <button
      type="button"
      onClick={() => {
        void addNote({
          content: `# Pancakes\n\n- 1 cup flour\n- 1 cup milk\n- 1 egg\n\nMix, then cook on **medium** heat.`,
        });
      }}
    >
      Add recipe
    </button>
  );
}
```

`useStickyNotes()` must run under `StickyNotesProvider`. It also exposes `notes`, `updateNote`, `deleteNote`, `toggleNoteVisibility`, `showAllNotes`, `hideAllNotes`, and `focusNote`.

## Light and dark

The package owns color scheme. `StickyNotesProvider` puts class `dark` on `<html>` (needed because tooltips portal to `document.body`) and sets `color-scheme`. Your page `dark:` styles follow automatically.

Hook your own UI in **inside** the provider:

```tsx
import { useStickyNotesTheme } from 'react-idb-sticky-notes';

function AppHeader() {
  const { mode, resolvedMode, setMode } = useStickyNotesTheme();
  return (
    <button
      type="button"
      onClick={() => setMode(resolvedMode === 'dark' ? 'light' : 'dark')}
    >
      {mode}
    </button>
  );
}
```

Or use `StickyNotesThemeToggle`, or listen with `onThemeModeChange` / `onResolvedThemeChange`. Do not run a second theme library that also writes `class="dark"` on `<html>`.

## Scripts

```bash
npm test
npm run build
npm run dev
```

`npm run dev` opens the Vite playground in `demo/`.

## Limits

Notes live only in that browser (and origin). They do not sync across devices or user accounts.
