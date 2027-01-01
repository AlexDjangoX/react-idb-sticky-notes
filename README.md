# react-idb-sticky-notes

<p>
  <img src="demo/public/sticky-note-icon.jpg" width="128" height="128" alt="A yellow sticky note pinned to a dark card" />
</p>

Draggable, resizable sticky notes for React. Notes persist in **IndexedDB** in the visitor's browser — nothing is sent to a server.

Type in a note, click away, and **markdown** (plain-text marks like `**bold**`) turns into formatted text. Hover icons show the package’s own tooltips (not native `title` tips).

## Install

```bash
npm install react-idb-sticky-notes
```

Live demo (GitHub Pages): https://alexdjangox.github.io/react-idb-sticky-notes/

**Peer dependencies:** React **18 or later** and React DOM **18 or later**. Install `react` and `react-dom` in the host app; they are not bundled with this package. Developing this repo needs **Node 22 or later**.

The main extra cost is **dnd-kit** (`@dnd-kit/react` and `@dnd-kit/dom`), which is how notes drag on desktop and mobile. That stack is a dependency, not a peer. Apps already on `@dnd-kit/react` **0.5** can share one copy; `@dnd-kit/core` v6 is a different package and does **not** dedupe.

Markdown preview still pulls `react-markdown` and `remark-gfm`, but those load only when a note is previewed. Icons and enter/exit motion are in the package (no Lucide or Framer Motion). `idb` is small. For a lightweight one-off with no drag library already in the app, a smaller custom control will weigh less.

Import the CSS **once** next to the overlay. Without it, notes and the dock have no layout or colors:

```ts
import "react-idb-sticky-notes/styles.css";
```

That stylesheet is scoped to the package (`risn:` utilities, no Tailwind Preflight). It does not reset host buttons, lists, or images, and it does not redefine global classes like `.flex`. If the host also uses Tailwind, import the host stylesheet **first** so Preflight stays in `@layer base` under the utilities.

TypeScript types ship with the package (`StickyNotesOverlay`, `useStickyNotes`, `StickyNotesMessages`, …). No extra `@types` package.

### Next.js and SSR

IndexedDB, `localStorage`, and the overlay DOM are **browser-only**. They must not run during server render.

- Mount `StickyNotesProvider` and `StickyNotesOverlay` from a `'use client'` module.
- In the App Router, if that module is pulled in from a server layout, load it with `next/dynamic` and `ssr: false`.
- Pages Router: dynamic import with `{ ssr: false }`, or only render after `useEffect`.
- Do not import this package from a Server Component, a Route Handler, or any file that runs at build time.

Sketch:

```tsx
"use client";

import dynamic from "next/dynamic";

const StickyNotesHost = dynamic(
  () => import("./StickyNotesHost").then((mod) => mod.StickyNotesHost),
  { ssr: false },
);
```

`StickyNotesHost` is your client file that imports the provider, overlay, and `react-idb-sticky-notes/styles.css`.

## Usage

Wrap your **app** (not only the overlay) so notes, the dock, and tooltips share one session. Theme applies to package chrome only — not to `<html>`.

```tsx
import {
  StickyNotesProvider,
  StickyNotesOverlay,
  StickyNotesThemeToggle,
} from "react-idb-sticky-notes";
import "react-idb-sticky-notes/styles.css";

export function App() {
  return (
    <StickyNotesProvider databaseName="my-app-sticky-notes">
      <StickyNotesThemeToggle />
      <StickyNotesOverlay />
    </StickyNotesProvider>
  );
}
```

The launcher reopens the dock after you close it. Default corner is bottom-right. Pass `{ top, left }` (CSS pixels from the viewport top-left) to place it exactly:

```tsx
<StickyNotesOverlay launcherPosition="bottom-left" />
<StickyNotesOverlay launcherPosition={{ top: 80, left: 24 }} />
```

Hide the built-in button and use your own:

```tsx
import { useState } from "react";
import {
  StickyNotesProvider,
  StickyNotesOverlay,
  StickyNotesDockToggle,
} from "react-idb-sticky-notes";
import "react-idb-sticky-notes/styles.css";

export function App() {
  const [dockOpen, setDockOpen] = useState(true);

  return (
    <StickyNotesProvider databaseName="my-app-sticky-notes">
      <button type="button" onClick={() => setDockOpen(true)}>
        Open notes
      </button>
      {/* Or the packaged toggle, placed wherever you like: */}
      <StickyNotesDockToggle open={dockOpen} onOpenChange={setDockOpen} />
      <StickyNotesOverlay
        launcher={false}
        dockOpen={dockOpen}
        onDockOpenChange={setDockOpen}
      />
    </StickyNotesProvider>
  );
}
```

`StickyNotesDockToggle` only needs `StickyNotesProvider` if you pass custom `messages` (defaults work without it). `useStickyNotes` and `StickyNotesThemeToggle` always need the provider.

Pass a node as `launcher` to keep the package’s corner placement but swap the button. That node is **not** wired for you — give it your own `onClick` that calls `onDockOpenChange`, and still pass `dockOpen` / `onDockOpenChange` on the overlay.

Hide the launcher and drive the dock from your own controls (toggle + add). Keep `dockOpen` in the host and pass it to the overlay. `useStickyNotes()` must run under `StickyNotesProvider`:

```tsx
import { useState } from "react";
import {
  StickyNotesProvider,
  StickyNotesOverlay,
  useStickyNotes,
} from "react-idb-sticky-notes";

function NotesChrome({
  dockOpen,
  onDockOpenChange,
}: {
  dockOpen: boolean;
  onDockOpenChange: (open: boolean) => void;
}) {
  const { addNote } = useStickyNotes();

  return (
    <>
      <button type="button" onClick={() => onDockOpenChange(!dockOpen)}>
        {dockOpen ? "Hide notes" : "Show notes"}
      </button>
      <button
        type="button"
        onClick={() => {
          onDockOpenChange(true);
          void addNote();
        }}
      >
        Add note
      </button>
    </>
  );
}

export function App() {
  const [dockOpen, setDockOpen] = useState(false);

  return (
    <StickyNotesProvider databaseName="my-app-sticky-notes">
      <NotesChrome dockOpen={dockOpen} onDockOpenChange={setDockOpen} />
      <StickyNotesOverlay
        launcher={false}
        dockOpen={dockOpen}
        onDockOpenChange={setDockOpen}
      />
    </StickyNotesProvider>
  );
}
```

When you omit `dockOpen`, the overlay keeps its own open state and **starts open**. Closing the dock hides the panel only; notes already on the canvas stay visible until you hide or delete them.

The overlay is `position: fixed` over the viewport.

### Host integration

The compiled CSS is prefixed (`risn:`) and does **not** include Tailwind Preflight. Import it once; it will not reset host buttons, lists, or images, and it will not emit global utilities such as `.flex`.

Theme is scoped to package chrome (`.risn-root` / `.risn-dark` on the overlay and tooltip portal). The package never writes `dark` or `color-scheme` on `<html>`. Use `onResolvedThemeChange` if the page should follow, or pass `themeMode` + `themeStorageKey={null}` when the host already owns document theme (for example next-themes).

Stacking defaults to **`z-index: 40`** (`--risn-z-overlay`). Notes sit at +1, the focused note at +2, the dock at +3, the launcher at +4, and tooltips at +5, so typical Radix/shadcn dialogs (`z-50`) stay on top. Pass `zIndex` on `StickyNotesOverlay` when notes should sit above host UI.

localStorage keys are namespaced by `databaseName`: `react-idb-sticky-notes:${databaseName}:theme` and `react-idb-sticky-notes:${databaseName}:dock-position`. Older un-namespaced keys are read once and copied over.

### `StickyNotesProvider` props

- `databaseName` (required) — IndexedDB database name. Use a name unique to your app so notes do not collide with other sites on the same origin. The store is `notes` at schema version `1` and **requires** a `scopeId` index. Do not reuse an existing database that is not this schema; the package does not bump the version for you.
- `scopeId` (optional, default `"default"`) — partition inside the store. Pass a user id to keep profiles separate on a shared device.
- `messages` (optional) — `Partial<StickyNotesMessages>`. Missing keys fall back to `DEFAULT_STICKY_NOTES_MESSAGES` (English).
- `themeMode` / `onThemeModeChange` (optional) — controlled `'light' | 'dark' | 'system'`. Omit both to let the package own the mode.
- `defaultThemeMode` (optional, default `"system"`) — uncontrolled starting mode.
- `onResolvedThemeChange` (optional) — `'light' | 'dark'` after system preference is applied. Use this if the **host page** should follow the notes theme (toggle `html` class yourself). The package never writes `dark` on `<html>`.
- `themeStorageKey` (optional) — localStorage key (default `react-idb-sticky-notes:${databaseName}:theme`). Pass `null` to skip persistence.
- `onStorageError` (optional) — `(error: Error) => void` when IndexedDB load/save/delete fails. `StickyNotesQuotaError` is exported for quota.
- `markdownColors` (optional) — see [Markdown colors](#markdown-colors).

Changing `databaseName` or `scopeId` remounts the session (notes reload for that pair).

### `messages` keys

Pass any subset. `createdAt` is a template: keep the `{date}` placeholder (it is replaced with a short date).

| Key                       | Default                                |
| ------------------------- | -------------------------------------- |
| `showNotes`               | Show Notes                             |
| `hideNotes`               | Hide Notes                             |
| `toggleNotes`             | Open notes dock                        |
| `addNote`                 | Add Note                               |
| `addNoteError`            | Could not create sticky note           |
| `typePlaceholder`         | Type your note here...                 |
| `dockTitle`               | Sticky notes                           |
| `dockAriaLabel`           | Sticky notes list — drag to reposition |
| `dockEmpty`               | No notes yet. Add one to get started.  |
| `closeDock`               | Close notes dock                       |
| `showAll`                 | Show all                               |
| `hideAll`                 | Hide all                               |
| `showNote`                | Show note on canvas                    |
| `hideNote`                | Hide note from canvas                  |
| `deleteNote`              | Delete note                            |
| `editNoteContent`         | Edit note                              |
| `previewNoteContent`      | Preview note                           |
| `copyNoteContent`         | Copy note to clipboard                 |
| `copiedNoteContent`       | Note copied to clipboard               |
| `copyFailed`              | Could not copy note                    |
| `markdownHelpAria`        | Markdown you can use in this note      |
| `markdownHelpIntro`       | Remember AI can write your markup      |
| `markdownHelpMarkdownCol` | Markdown                               |
| `markdownHelpResultCol`   | Result                                 |
| `untitledNote`            | Untitled note                          |
| `createdAt`               | Created `{date}`                       |
| `resizeNote`              | Resize note                            |
| `selectColorYellow`       | Select yellow color                    |
| `selectColorGreen`        | Select green color                     |
| `selectColorBlue`         | Select blue color                      |
| `selectColorPink`         | Select pink color                      |
| `selectColorPurple`       | Select purple color                    |
| `selectColorOrange`       | Select orange color                    |
| `delete`                  | Delete                                 |
| `confirmDelete`           | Confirm delete                         |
| `cancel`                  | Cancel                                 |
| `switchToLight`           | Switch to light mode                   |
| `switchToDark`            | Switch to dark mode                    |

Import `DEFAULT_STICKY_NOTES_MESSAGES` if you want to spread and override a few keys.

### `StickyNotesOverlay` props

- `dockOpen` / `onDockOpenChange` (optional) — controlled dock. Omit both for an internal open state (default **open**). The launcher still toggles either way. If you pass `dockOpen`, you must update it from `onDockOpenChange` (including when the dock’s own close control fires).
- `launcherPosition` (optional, default `"bottom-right"`) — a corner (`"bottom-right" | "bottom-left" | "top-right" | "top-left"`) or `{ top: number; left: number }` in CSS pixels from the overlay’s top-left. Positions the built-in button **or** a custom `launcher` node. It does **not** move the dock panel.
- `launcher` (optional) — omit (or `true`) for the built-in button. `false` or `null` hides it so you can use your own control (or `StickyNotesDockToggle`). A React node replaces the button in the chosen corner.
- `zIndex` (optional, default `40`) — sets `--risn-z-overlay` for the overlay, notes, dock, launcher, and tooltips (notes +1, focused note +2, dock +3, launcher +4, tooltips +5). Raise it if notes must sit above host chrome.

### Dock panel (not the launcher)

The **dock** is the list of notes. The **launcher** is the round button that opens it. They are separate.

- Drag the panel (not its buttons) to move it. Arrow keys also nudge it when the panel is focused; Shift increases the step.
- There is **no API and no overlay prop** to set the dock’s starting position.
- First visit (nothing in storage) uses `{ top: 120, left: 24 }`.
- After a drag, the spot is written to `localStorage` under **`react-idb-sticky-notes:${databaseName}:dock-position`** as `{ top, left }` numbers.
- Clearing that key restores the default. Different `databaseName` values do not share dock position.
- Closing the dock does not move or delete notes.

### `StickyNotesDockToggle` props

Use this when `launcher={false}` and you still want the packaged round button, placed yourself. Render it under `StickyNotesProvider` if you override `messages`.

- `open` (required) — whether the dock is open (`boolean`).
- `onOpenChange` (required) — `(open: boolean) => void`. Called with the next open state when the button is clicked.
- `className` (optional) — extra classes on the button.

`StickyNotesThemeToggle` takes only optional `className`.

## Markdown (what to type in a note)

**Markdown** is a tiny shorthand you type as normal text. The note stores those characters; when you leave the editor (or use the preview control), they become headings, lists, links, and so on. You do not need a toolbar or HTML.

Click the note to edit. Click outside it, or the notepad icon, to see the formatted preview.

| You type                      | You see              |
| ----------------------------- | -------------------- |
| `**important**`               | **important**        |
| `*whisper*`                   | _whisper_            |
| `` `code` ``                  | `code`               |
| `# Title`                     | A large heading      |
| `## Section`                  | A smaller heading    |
| `- milk`                      | A bullet             |
| `1. preheat oven`             | A numbered step      |
| `> remember this`             | A quoted aside       |
| `[Docs](https://example.com)` | A link labelled Docs |
| a GitHub-style pipe table     | A formatted table    |

A heading or list must sit at the **start of a line**. `**bold**` can sit in the middle of a sentence.

The live demo seeds a how-to note whenever IndexedDB has no notes (toolbar icons, drag, recolor, dock, gallery, demo controls). A hard refresh keeps that note, or creates it again if the store is empty. The **Markdown Gallery** button adds a syntax tour with this:

````md
# Markdown gallery

A compact tour of common syntax.[^1] Package listing: [react-idb-sticky-notes on npm](https://www.npmjs.com/package/react-idb-sticky-notes).

| Element  | Example                                                     | Notes              |
| -------- | ----------------------------------------------------------- | ------------------ |
| Emphasis | **bold**, _italic_                                          | Can nest           |
| Strike   | ~~removed~~                                                 | GFM                |
| Code     | `map()`                                                     | Fenced block below |
| Link     | [npm](https://www.npmjs.com/package/react-idb-sticky-notes) | Opens in a new tab |

## Headings

### Level 3

#### Level 4

Mix **bold**, _italic_, _**both**_, and ~~strikethrough~~ in one sentence, plus `inline code` such as `Array.prototype.map`.

```js
function greet(name) {
  return `hello, ${name}`;
}
```

> Blockquotes can carry a short aside.
>
> They may span more than one paragraph.

---

## Lists

1. First ordered item
2. Second ordered item
   1. Nested ordered item
3. Third ordered item

- Unordered item
- Another item
  - Nested unordered item

Task list:

- [x] Write the outline
- [x] Add a table near the top
- [ ] Review on a narrow note

See the [npm package page](https://www.npmjs.com/package/react-idb-sticky-notes) and the [Markdown guide](https://www.markdownguide.org/).

![Markdown logo](markdown-logo.svg)

[^1]: Footnotes are part of GitHub Flavored Markdown. Support depends on the renderer.
````

Plain sentences with no marks stay plain. A lone `**word**` still becomes bold after you click away.

Headings and table headers render in purple unless you set [Markdown colors](#markdown-colors).

### Seed a note from your app

```tsx
import { useStickyNotes } from "react-idb-sticky-notes";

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

`useStickyNotes()` **must** run under `StickyNotesProvider`. Outside it, the hook throws. It returns:

- `notes` — `StickyNoteData[]` for this `databaseName` + `scopeId` (newest first). Each note has `id`, `content`, `color`, `position: { top, left }`, `size: { width, height }`, `visible`, `createdAt`, `updatedAt`.
- `focusedNoteId` — id of the note in focus, or `null`.
- `loadNotes()` — loads from IndexedDB. The provider already calls this on mount. After a **successful** load, further calls are a no-op. You rarely need to call it yourself.
- `addNote({ content }?)` — creates a note (`content` defaults to `""`). Returns the new id, or `null` if the write failed or the tree unmounted.
- `updateNote(note)` — persist a full `StickyNoteData` (position, size, color, content, visibility). Returns `false` if the write failed.
- `deleteNote(id)`
- `toggleNoteVisibility(id)` / `setNoteVisibility(id, visible)` — hidden notes stay in the dock and in IndexedDB; they are not shown on the canvas.
- `showAllNotes()` / `hideAllNotes()`
- `focusNote(id, { revealIfHidden }?)` — focus a note; pass `revealIfHidden: true` to show it if it was hidden.

## Markdown colors

Headings stay a different color from body copy. Headings and table headers default to **purple**; body text defaults to **gray**. That ink is a host theme, not a per-note picker.

Pass CSS color strings on `StickyNotesProvider`:

```tsx
<StickyNotesProvider
  databaseName="my-app-sticky-notes"
  markdownColors={{ heading: "#0f766e", text: "#1e293b" }}
>
```

| Key       | What it colors                                  |
| --------- | ----------------------------------------------- |
| `heading` | `h1`–`h4` and table header text                 |
| `text`    | Body copy, lists, table cells, bold, and quotes |
| `accent`  | Links, italic, inline code, and quote bars      |

Omit `accent` and it follows `heading` (not `text`). Omit `text` and body stays `#111827`. Omit `heading` and headings stay `#7e22ce`.

The same tokens apply to the markdown help popover. Note paper color (yellow, green, …) is unchanged. The live demo keeps Cycle colors and the hex fields in **Demo controls**.

Or set the CSS variables on package roots (`.risn-root` is on the overlay and the tooltip portal):

```css
.risn-root {
  --risn-md-heading: #0f766e;
  --risn-md-text: #1e293b;
  --risn-md-accent: #0f766e; /* optional; defaults to heading */
}
```

## Light and dark

The package themes **only its chrome** (overlay, dock, notes, tooltips) with class `risn-dark` on those roots. It does **not** toggle `<html class="dark">` and does not set `document.documentElement.style.colorScheme`.

`StickyNotesThemeToggle` / `useStickyNotesTheme()` change note chrome. To keep the host page in sync, listen and apply the host’s own dark class:

```tsx
<StickyNotesProvider
  databaseName="my-app-sticky-notes"
  onResolvedThemeChange={(scheme) => {
    document.documentElement.classList.toggle("dark", scheme === "dark");
  }}
>
```

If the host already owns `<html class="dark">` (for example **next-themes**), pass that mode in and skip package persistence so the two do not fight. Package chrome still follows `themeMode`:

```tsx
<StickyNotesProvider
  databaseName="my-app-sticky-notes"
  themeMode={theme === 'light' || theme === 'dark' || theme === 'system' ? theme : 'system'}
  themeStorageKey={null}
>
```

Hook your own UI **inside** the provider:

```tsx
import { useStickyNotesTheme } from "react-idb-sticky-notes";

function AppHeader() {
  const { mode, resolvedMode, setMode } = useStickyNotesTheme();
  return (
    <button
      type="button"
      onClick={() => setMode(resolvedMode === "dark" ? "light" : "dark")}
    >
      {mode}
    </button>
  );
}
```

`useStickyNotesTheme()` throws outside the provider. It returns `mode` (`light` / `dark` / `system`), `resolvedMode` (`light` / `dark`), and `setMode`.

## Scripts

These are for developing **this package**, not for apps that depend on it:

```bash
npm test
npm run typecheck
npm run lint
npm run format
npm run build
npm run build:demo
npm run dev
```

`npm run dev` opens the Vite playground in `demo/`. `npm run build:demo` writes `demo/dist` (used by GitHub Pages). CI also runs `npm run format:check` and tests against React 18 and 19.

## Limits

Notes live only in that browser (and origin). They do not sync across devices, tabs in real time, or user accounts. A second tab sees new notes after it reloads (or remounts the provider).

Private / quota-restricted storage can fail writes; `addNote` then returns `null`. Listen with `onStorageError`.

Dock position uses `react-idb-sticky-notes:${databaseName}:dock-position`. Theme (when uncontrolled) uses `react-idb-sticky-notes:${databaseName}:theme`. Note `color` is stored as a token (`yellow`, `green`, …); older class-string values are mapped on read.
