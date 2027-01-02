# react-idb-sticky-notes

<p>
  <img src="demo/public/sticky-note-icon.jpg" width="128" height="128" alt="A yellow sticky note pinned to a dark card" />
</p>

Draggable, resizable sticky notes for React apps. Notes float above your page, render Markdown, and are saved in the browser with IndexedDB, so you don't need a backend.

**[Live demo](https://alexdjangox.github.io/react-idb-sticky-notes/)** · [Changelog](https://github.com/AlexDjangoX/react-idb-sticky-notes/blob/main/CHANGELOG.md) · [Issues](https://github.com/AlexDjangoX/react-idb-sticky-notes/issues)

<img src="docs/screenshot.png" width="720" alt="Four colorful sticky notes in dark mode showing a checklist, a bulleted list with a footnote, a code block, and a table" />

## Features

- **Local persistence.** Notes save automatically and survive page reloads, with no server involved.
- **Markdown.** GitHub Flavored Markdown with tables, interactive task lists, code blocks, footnotes, and a built-in cheatsheet.
- **Mouse, touch, and keyboard.** Move notes with any pointer or with the arrow keys.
- **Dock.** A movable panel lists every note and lets users show, hide, or delete them.
- **Separate notes per user.** Scope notes to a user or workspace on a shared browser.
- **Theming.** Light, dark, and system themes, six note colors, and configurable Markdown colors.
- **Customizable text.** Rename or translate the interface labels.
- **Safe to embed.** Styles and theme are scoped to the notes and leave the rest of your app alone.
- **Typed.** Written in TypeScript and shipped as ESM and CommonJS.

## Contents

- [Getting started](#getting-started)
- [Guides](#guides)
- [Theming](#theming)
- [Markdown](#markdown)
- [Markdown colors](#markdown-colors)
- [Customizing text](#customizing-text)
- [Styling and layout](#styling-and-layout)
- [Storage](#storage)
- [API reference](#api-reference)
- [Bundle size](#bundle-size)

## Getting started

Install the package. It requires React and React DOM 18 or later.

```bash
npm install react-idb-sticky-notes
```

Wrap your app in `StickyNotesProvider`, render `StickyNotesOverlay`, and import the stylesheet once.

```tsx
import {
  StickyNotesProvider,
  StickyNotesOverlay,
} from "react-idb-sticky-notes";
import "react-idb-sticky-notes/styles.css";

export default function App() {
  return (
    <StickyNotesProvider databaseName="my-app-notes">
      <main>Your app</main>
      <StickyNotesOverlay />
    </StickyNotesProvider>
  );
}
```

This adds three elements to the page:

- **Notes** float above your content and can be moved, resized, and recolored.
- **The dock** is a panel that lists all notes. Users create new notes here.
- **The launcher** is the button in the corner that opens and closes the dock.

### Next.js

In the App Router, put the provider in a client component. Import the package only from files marked `"use client"`, because importing it from a Server Component fails the build.

```tsx
// app/providers.tsx
"use client";

import type { ReactNode } from "react";
import {
  StickyNotesProvider,
  StickyNotesOverlay,
} from "react-idb-sticky-notes";
import "react-idb-sticky-notes/styles.css";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <StickyNotesProvider databaseName="my-app-notes">
      {children}
      <StickyNotesOverlay />
    </StickyNotesProvider>
  );
}
```

Then use it in your root layout:

```tsx
// app/layout.tsx
import type { ReactNode } from "react";
import { Providers } from "./providers";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

Your pages are still rendered on the server, and the notes appear after the page loads in the browser. Client components inside `Providers` can call `useStickyNotes()`.

With the Pages Router, wrap `<Component {...pageProps} />` the same way in `pages/_app` and import the stylesheet there.

This was tested with production builds of Next.js 14, 15, and 16. The same pattern also works in React Router 7 with server rendering, with the provider around `<Outlet />` in `app/root.tsx`.

## Guides

### Controlling the dock

By default the dock starts open, with the launcher in the bottom-right corner. Use `launcherPosition` to pick another corner, such as `"bottom-left"`, or exact coordinates in pixels:

```tsx
<StickyNotesOverlay launcherPosition={{ top: 80, left: 24 }} />
```

To control the dock yourself, for example to start with it closed, pass `dockOpen` and `onDockOpenChange`. This example hides the launcher and uses a button in the header:

```tsx
import { useState } from "react";
import {
  StickyNotesProvider,
  StickyNotesOverlay,
} from "react-idb-sticky-notes";

export default function App() {
  const [dockOpen, setDockOpen] = useState(false);

  return (
    <StickyNotesProvider databaseName="my-app-notes">
      <header>
        <button type="button" onClick={() => setDockOpen(!dockOpen)}>
          {dockOpen ? "Close notes" : "Open notes"}
        </button>
      </header>
      <StickyNotesOverlay
        launcher={false}
        dockOpen={dockOpen}
        onDockOpenChange={setDockOpen}
      />
    </StickyNotesProvider>
  );
}
```

The same `dockOpen` state works with two other setups:

- To reuse the built-in button in your header, swap in `<StickyNotesDockToggle open={dockOpen} onOpenChange={setDockOpen} />`.
- To keep your own button in the launcher's corner, pass it as the `launcher` prop on `StickyNotesOverlay`.

### Creating notes from code

`useStickyNotes()` returns the current notes and functions to manage them. Call it from any component inside `StickyNotesProvider`.

```tsx
import { useStickyNotes } from "react-idb-sticky-notes";

const CHECKLIST = `## Release checklist

- [ ] Run the tests
- [ ] Tag the release`;

export function AddChecklist() {
  const { notes, addNote } = useStickyNotes();

  return (
    <button type="button" onClick={() => addNote({ content: CHECKLIST })}>
      Add checklist ({notes.length})
    </button>
  );
}
```

### Adding a welcome note

`notes` is empty until loading finishes. To check whether the user has any notes, wait for `loadNotes()`:

```tsx
import { useEffect } from "react";
import { useStickyNotes } from "react-idb-sticky-notes";

export function WelcomeNote() {
  const { loadNotes, addNote } = useStickyNotes();

  useEffect(() => {
    let cancelled = false;

    loadNotes().then((notes) => {
      if (!cancelled && notes.length === 0) {
        addNote({ content: "# Welcome\n\nDrag this note anywhere." });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [loadNotes, addNote]);

  return null;
}
```

Render `<WelcomeNote />` inside the provider. It adds the note whenever there are no notes.

### Updating notes from code

Pass a modified copy of a note to `updateNote`. This example lists the notes and lets users recolor or open them:

```tsx
import {
  STICKY_NOTE_COLOR_TOKENS,
  useStickyNotes,
} from "react-idb-sticky-notes";

export function NoteList() {
  const { notes, updateNote, focusNote } = useStickyNotes();

  return (
    <ul>
      {notes.map((note) => (
        <li key={note.id}>
          <button
            type="button"
            onClick={() => focusNote(note.id, { revealIfHidden: true })}
          >
            {note.content.split("\n")[0] || "Untitled"}
          </button>
          <select
            aria-label="Note color"
            value={note.color}
            onChange={(event) =>
              updateNote({ ...note, color: event.target.value })
            }
          >
            {STICKY_NOTE_COLOR_TOKENS.map((color) => (
              <option key={color} value={color}>
                {color}
              </option>
            ))}
          </select>
        </li>
      ))}
    </ul>
  );
}
```

See the [`useStickyNotes` reference](#usestickynotes) for every function.

### Separate notes per user

If several people use your app in the same browser, pass the signed-in user's ID as `scopeId`:

```tsx
import {
  StickyNotesProvider,
  StickyNotesOverlay,
} from "react-idb-sticky-notes";

export function UserNotes({ user }: { user: { id: string } | null }) {
  if (!user) return null;

  return (
    <StickyNotesProvider databaseName="my-app-notes" scopeId={user.id}>
      <StickyNotesOverlay />
    </StickyNotesProvider>
  );
}
```

Each user sees only their own notes, which are still there the next time they sign in. You can also change `scopeId` while the provider is mounted, for example to switch workspaces. The notes reload and your components inside the provider keep their state.

`scopeId` separates notes in the interface. It doesn't encrypt them, so anyone with access to the browser profile can read the stored data.

### Controls

| Action           | How                                                                |
| ---------------- | ------------------------------------------------------------------ |
| Create a note    | Click **+** in the dock                                            |
| Edit a note      | Click the pencil icon in the note header                           |
| Preview Markdown | Click outside the editor, or click the preview icon                |
| Move a note      | Drag its header, or focus the header and use the arrow keys        |
| Resize a note    | Drag its bottom-right corner                                       |
| Cancel           | Press Escape while moving or resizing                              |
| Hide a note      | Click the eye icon. The note stays in the dock                     |
| Bring to front   | Click or focus the note, or select it in the dock                  |
| Move the dock    | Drag an empty area of the dock, or focus it and use the arrow keys |

Hold Shift with the arrow keys to move faster. Changes save automatically, and closing the dock leaves notes on screen.

## Theming

Notes follow the operating system's light or dark preference by default. Add `StickyNotesThemeToggle` anywhere inside the provider to let users switch. Their choice is remembered.

The theme affects only the notes, dock, and tooltips. These are the same notes in light mode:

<img src="docs/screenshot-light.png" width="720" alt="Four pastel sticky notes in light mode" />

### Applying the notes theme to your page

```tsx
import {
  StickyNotesProvider,
  StickyNotesOverlay,
  StickyNotesThemeToggle,
  type StickyNotesColorScheme,
} from "react-idb-sticky-notes";

function applyPageTheme(scheme: StickyNotesColorScheme) {
  document.documentElement.classList.toggle("dark", scheme === "dark");
}

export default function App() {
  return (
    <StickyNotesProvider
      databaseName="my-app-notes"
      onResolvedThemeChange={applyPageTheme}
    >
      <StickyNotesThemeToggle />
      <StickyNotesOverlay />
    </StickyNotesProvider>
  );
}
```

### Following your app's theme

If your app already manages its theme, pass it in through `themeMode` and handle changes with `onThemeModeChange`. This example uses [next-themes](https://github.com/pacocoursey/next-themes) and goes inside its `ThemeProvider`:

```tsx
"use client";

import { useTheme } from "next-themes";
import {
  StickyNotesProvider,
  StickyNotesOverlay,
  StickyNotesThemeToggle,
} from "react-idb-sticky-notes";

export default function ThemedNotes() {
  const { theme, setTheme } = useTheme();

  return (
    <StickyNotesProvider
      databaseName="my-app-notes"
      themeMode={theme === "light" || theme === "dark" ? theme : "system"}
      onThemeModeChange={setTheme}
    >
      <StickyNotesThemeToggle />
      <StickyNotesOverlay />
    </StickyNotesProvider>
  );
}
```

### Building a custom theme control

```tsx
import { useStickyNotesTheme } from "react-idb-sticky-notes";

export function ThemeButton() {
  const { resolvedMode, setMode } = useStickyNotesTheme();
  const isDark = resolvedMode === "dark";

  return (
    <button type="button" onClick={() => setMode(isDark ? "light" : "dark")}>
      {isDark ? "Light mode" : "Dark mode"}
    </button>
  );
}
```

## Markdown

Notes are written as plain text and rendered as Markdown when the user leaves the editor. The help icon in each note header opens a cheatsheet.

| Syntax                                  | Result                                  |
| --------------------------------------- | --------------------------------------- |
| `# Heading`                             | Heading, levels 1 to 6                  |
| `**bold**`, `*italic*`                  | **bold**, _italic_                      |
| `~~removed~~`                           | ~~removed~~                             |
| `` `code` ``                            | Inline code                             |
| `- item`, `1. item`                     | Bulleted and numbered lists             |
| `- [ ] task`                            | Task with a checkbox that can be ticked |
| `> quote`                               | Blockquote                              |
| `[Docs](https://example.com)`           | Link that opens in a new tab            |
| `![Logo](https://example.com/logo.png)` | Image                                   |
| `---`                                   | Horizontal rule                         |

Tables, code blocks, and footnotes use standard GitHub Flavored Markdown:

````md
| Task  | Status |
| ----- | ------ |
| Tests | Done   |

```js
console.log("Hello");
```

Release notes are due Friday.[^1]

[^1]: Or Monday at the latest.
````

To see everything rendered, click **Markdown Gallery** in the [live demo](https://alexdjangox.github.io/react-idb-sticky-notes/).

## Markdown colors

Set the colors of rendered Markdown with `markdownColors`. Each value can be any CSS color.

```tsx
<StickyNotesProvider
  databaseName="my-app-notes"
  markdownColors={{ heading: "#0f766e", text: "#1e293b", accent: "#0d9488" }}
>
  <StickyNotesOverlay />
</StickyNotesProvider>
```

| Key       | Applies to                                      | Default           |
| --------- | ----------------------------------------------- | ----------------- |
| `heading` | Headings (levels 1–4) and table headers         | `#7e22ce`         |
| `text`    | Body text, lists, table cells, bold, and quotes | `#111827`         |
| `accent`  | Links, italics, code, and quote borders         | Same as `heading` |

These colors also apply to the cheatsheet and don't affect note backgrounds. You can experiment with them in the [live demo](https://alexdjangox.github.io/react-idb-sticky-notes/).

The same colors are available as CSS variables. Load these rules after the package stylesheet:

```css
.risn-root {
  --risn-md-heading: #0f766e;
  --risn-md-text: #1e293b;
  --risn-md-accent: #0d9488;
}
```

## Customizing text

Pass `messages` to rename or translate interface text. Include only the keys you want to change, and the rest keep their English defaults.

```tsx
<StickyNotesProvider
  databaseName="my-app-notes"
  messages={{
    dockTitle: "Mes notes",
    addNote: "Nouvelle note",
    typePlaceholder: "Écrivez votre note…",
  }}
>
  <StickyNotesOverlay />
</StickyNotesProvider>
```

Most keys are used as both the tooltip and the accessible label of a button. The sample words inside the Markdown cheatsheet, such as "heading" and "bold", are fixed.

<details>
<summary>All message keys</summary>

**Launcher and dock**

| Key             | Default                                | Used for                                                                         |
| --------------- | -------------------------------------- | -------------------------------------------------------------------------------- |
| `showNotes`     | Show Notes                             | Launcher, when the dock is closed                                                |
| `hideNotes`     | Hide Notes                             | Launcher, when the dock is open                                                  |
| `dockTitle`     | Sticky notes                           | Dock heading                                                                     |
| `dockAriaLabel` | Sticky notes list — drag to reposition | Accessible label of the dock                                                     |
| `dockEmpty`     | No notes yet. Add one to get started.  | Shown when there are no notes                                                    |
| `addNote`       | Add Note                               | Add button                                                                       |
| `closeDock`     | Close notes dock                       | Close button                                                                     |
| `showAll`       | Show all                               | Show all button                                                                  |
| `hideAll`       | Hide all                               | Hide all button                                                                  |
| `untitledNote`  | Untitled note                          | Title of an empty note                                                           |
| `createdAt`     | Created `{date}`                       | Accessible label of a note's date. `{date}` is filled in using the user's locale |

**Notes**

| Key                  | Default                   | Used for                            |
| -------------------- | ------------------------- | ----------------------------------- |
| `typePlaceholder`    | Type your note here...    | Editor placeholder                  |
| `dragNote`           | Move note with arrow keys | Accessible label of the note header |
| `editNoteContent`    | Edit note                 | Edit button                         |
| `previewNoteContent` | Preview note              | Preview button                      |
| `copyNoteContent`    | Copy note to clipboard    | Copy button                         |
| `copiedNoteContent`  | Note copied to clipboard  | Copy button, after copying          |
| `showNote`           | Show note on canvas       | Button that shows a hidden note     |
| `hideNote`           | Hide note from canvas     | Button that hides a note            |
| `resizeNote`         | Resize note               | Resize handle                       |
| `deleteNote`         | Delete note               | Delete button                       |
| `confirmDelete`      | Confirm delete            | Confirm deletion button             |
| `cancel`             | Cancel                    | Cancel deletion button              |

**Note colors**

| Key                 | Default             | Used for      |
| ------------------- | ------------------- | ------------- |
| `selectColorYellow` | Select yellow color | Yellow swatch |
| `selectColorGreen`  | Select green color  | Green swatch  |
| `selectColorBlue`   | Select blue color   | Blue swatch   |
| `selectColorPink`   | Select pink color   | Pink swatch   |
| `selectColorPurple` | Select purple color | Purple swatch |
| `selectColorOrange` | Select orange color | Orange swatch |

**Markdown cheatsheet**

| Key                       | Default                           | Used for              |
| ------------------------- | --------------------------------- | --------------------- |
| `markdownHelpAria`        | Markdown you can use in this note | Help button           |
| `markdownHelpIntro`       | Remember AI can write your markup | Introduction text     |
| `markdownHelpMarkdownCol` | Markdown                          | First column heading  |
| `markdownHelpResultCol`   | Result                            | Second column heading |

**Theme toggle**

| Key             | Default              | Used for             |
| --------------- | -------------------- | -------------------- |
| `switchToLight` | Switch to light mode | Button in dark mode  |
| `switchToDark`  | Switch to dark mode  | Button in light mode |

</details>

## Styling and layout

**Styles.** The stylesheet comes precompiled, so your app doesn't need Tailwind. Its utility classes are prefixed with `risn:` and it includes no global reset.

**Positioning.** The overlay is fixed to the viewport. Avoid rendering it inside an ancestor with `transform` or `filter`, which would confine it to that element.

**Stacking.** The overlay uses `z-index: 40` by default, which keeps it below dialogs at `z-index: 50`. Change the base value with the `zIndex` prop:

```tsx
<StickyNotesOverlay zIndex={100} />
```

| Layer        | Offset |
| ------------ | ------ |
| Notes        | +1     |
| Focused note | +2     |
| Dock         | +3     |
| Launcher     | +4     |
| Tooltips     | +5     |

## Storage

Notes are stored in IndexedDB under the `databaseName` you provide.

- Data belongs to one browser and origin. It doesn't sync across devices or browsers, and clearing site data deletes it.
- Other open tabs pick up changes after a reload.
- The editor accepts up to 50,000 characters per note.
- The theme and the dock's position are saved in `localStorage` and shared by every scope in the database. The keys are `react-idb-sticky-notes:<databaseName>:theme` and `react-idb-sticky-notes:<databaseName>:dock-position`.

### Handling storage errors

Browsers can refuse to store data, for example when storage is full. Use `onStorageError` to tell the user:

```tsx
import { useState } from "react";
import {
  StickyNotesProvider,
  StickyNotesOverlay,
  StickyNotesQuotaError,
} from "react-idb-sticky-notes";

export default function App() {
  const [message, setMessage] = useState("");

  return (
    <StickyNotesProvider
      databaseName="my-app-notes"
      onStorageError={(error) =>
        setMessage(
          error instanceof StickyNotesQuotaError
            ? "Your browser storage is full."
            : "Your notes couldn't be accessed.",
        )
      }
    >
      {message && <p role="alert">{message}</p>}
      <StickyNotesOverlay />
    </StickyNotesProvider>
  );
}
```

## API reference

`StickyNotesOverlay`, `StickyNotesThemeToggle`, `useStickyNotes`, and `useStickyNotesTheme` must be used inside `StickyNotesProvider`.

### `StickyNotesProvider`

| Prop                    | Type                           | Default     | Description                                                 |
| ----------------------- | ------------------------------ | ----------- | ----------------------------------------------------------- |
| `databaseName`          | `string`                       | Required    | Name of the IndexedDB database. Use one unique to your app. |
| `children`              | `ReactNode`                    | Required    | Content with access to the notes.                           |
| `scopeId`               | `string`                       | `"default"` | Separates notes within the database.                        |
| `messages`              | `Partial<StickyNotesMessages>` | `{}`        | Overrides for [interface text](#customizing-text).          |
| `markdownColors`        | `StickyNotesMarkdownColors`    | `{}`        | Colors for [rendered Markdown](#markdown-colors).           |
| `themeMode`             | `StickyNotesThemeMode`         | –           | Controlled theme.                                           |
| `defaultThemeMode`      | `StickyNotesThemeMode`         | `"system"`  | Initial uncontrolled theme when none is stored.             |
| `onThemeModeChange`     | `(mode) => void`               | –           | Called when the user picks a theme.                         |
| `onResolvedThemeChange` | `(scheme) => void`             | –           | Called with the applied theme on mount and on change.       |
| `themeStorageKey`       | `string \| null`               | Automatic   | `localStorage` key for the theme. `null` turns saving off.  |
| `onStorageError`        | `(error) => void`              | –           | Called when loading, saving, or deleting fails.             |

`StickyNotesThemeMode` is `"light"`, `"dark"`, or `"system"`. `onResolvedThemeChange` receives a `StickyNotesColorScheme`, which is `"light"` or `"dark"`.

### `StickyNotesOverlay`

| Prop               | Type                      | Default          | Description                                                 |
| ------------------ | ------------------------- | ---------------- | ----------------------------------------------------------- |
| `dockOpen`         | `boolean`                 | –                | Controlled dock state. Uncontrolled, the dock starts open.  |
| `onDockOpenChange` | `(open: boolean) => void` | –                | Called when the dock is asked to open or close.             |
| `launcher`         | `ReactNode`               | `true`           | `false` hides the launcher. An element replaces its button. |
| `launcherPosition` | `string \| object`        | `"bottom-right"` | A corner or coordinates, see below.                         |
| `zIndex`           | `number`                  | `40`             | Base stacking level.                                        |

`launcherPosition` takes one of `"top-left"`, `"top-right"`, `"bottom-left"`, `"bottom-right"`, or `{ top: number; left: number }` in pixels from the top-left of the viewport.

### `StickyNotesDockToggle`

The launcher button, for use in your own layout. Render it inside the provider to apply custom `messages`.

| Prop           | Type                      | Default  | Description                   |
| -------------- | ------------------------- | -------- | ----------------------------- |
| `open`         | `boolean`                 | Required | Whether the dock is open.     |
| `onOpenChange` | `(open: boolean) => void` | Required | Called with the next state.   |
| `className`    | `string`                  | –        | Extra classes for the button. |

### `StickyNotesThemeToggle`

A button that switches between light and dark. Accepts an optional `className`.

### `useStickyNotes`

Returns a `StickyNotesApi` object.

| Property        | Type               | Description                               |
| --------------- | ------------------ | ----------------------------------------- |
| `notes`         | `StickyNoteData[]` | Notes in the current scope, newest first. |
| `focusedNoteId` | `string \| null`   | ID of the focused note.                   |

Every method is asynchronous. `addNote` and `updateNote` signal failure with `null` and `false`.

| Method                               | Resolves to        | Description                                            |
| ------------------------------------ | ------------------ | ------------------------------------------------------ |
| `addNote({ content? })`              | `string \| null`   | Creates and focuses a note, returning its ID.          |
| `updateNote(note)`                   | `boolean`          | Saves content, color, position, and size.              |
| `deleteNote(id)`                     | `void`             | Permanently deletes a note.                            |
| `setNoteVisibility(id, visible)`     | `void`             | Shows or hides a note. Hidden notes stay in the dock.  |
| `toggleNoteVisibility(id)`           | `void`             | Toggles whether a note is shown.                       |
| `showAllNotes()`                     | `void`             | Shows every note.                                      |
| `hideAllNotes()`                     | `void`             | Hides every note.                                      |
| `focusNote(id, { revealIfHidden? })` | `void`             | Brings a note to the front, and can show it if hidden. |
| `loadNotes()`                        | `StickyNoteData[]` | Waits for the initial load.                            |

### `StickyNoteData`

```ts
interface StickyNoteData {
  id: string;
  content: string;
  color: string; // "yellow", "green", "blue", "pink", "purple", or "orange"
  position: { top: number; left: number }; // Pixels from the top-left
  size: { width: number; height: number }; // Pixels
  visible: boolean;
  createdAt: number; // Milliseconds since the Unix epoch
  updatedAt: number; // Milliseconds since the Unix epoch
}
```

### `useStickyNotesTheme`

Returns a `StickyNotesThemeApi` object.

| Member         | Type                     | Description                  |
| -------------- | ------------------------ | ---------------------------- |
| `mode`         | `StickyNotesThemeMode`   | The selected theme.          |
| `resolvedMode` | `StickyNotesColorScheme` | The theme currently applied. |
| `setMode`      | `(mode) => void`         | Changes the theme.           |

### Other exports

| Export                          | Description                                            |
| ------------------------------- | ------------------------------------------------------ |
| `StickyNotesQuotaError`         | Error passed to `onStorageError` when storage is full. |
| `DEFAULT_STICKY_NOTES_MESSAGES` | The default English interface text.                    |
| `STICKY_NOTE_COLOR_TOKENS`      | List of [note colors](#stickynotedata).                |

<details>
<summary>Advanced exports</summary>

Most apps don't need these.

| Export                                    | Description                          |
| ----------------------------------------- | ------------------------------------ |
| `stickyNoteColorToken(color)`             | Valid color token, or `"yellow"`.    |
| `stickyNoteColorClass(color)`             | CSS classes for a note color.        |
| `STICKY_NOTE_COLOR_CLASSES`               | CSS classes for every color.         |
| `stickyNotesThemeStorageKey(name)`        | Default storage key for the theme.   |
| `stickyNotesDockStorageKey(name)`         | Storage key for the dock position.   |
| `getSystemColorScheme()`                  | The operating system's color scheme. |
| `resolveStickyNotesColorScheme(mode)`     | Resolves a mode to light or dark.    |
| `applyStickyNotesColorScheme(scheme, el)` | Applies theme classes to an element. |
| `StickyNotesThemeProvider`                | The standalone theme provider.       |
| `STICKY_NOTES_THEME_STORAGE_KEY`          | Its default storage key.             |
| `STICKY_NOTES_DEFAULT_Z_INDEX`            | `40`.                                |
| `STICKY_NOTES_ROOT_CLASS`                 | `"risn-root"`.                       |
| `STICKY_NOTES_DARK_CLASS`                 | `"risn-dark"`.                       |
| `STICKY_NOTES_MARKDOWN_HEADING_VAR`       | `"--risn-md-heading"`.               |
| `STICKY_NOTES_MARKDOWN_TEXT_VAR`          | `"--risn-md-text"`.                  |
| `STICKY_NOTES_MARKDOWN_ACCENT_VAR`        | `"--risn-md-accent"`.                |

`StickyNotesThemeProvider` accepts `mode`, `defaultMode`, `onModeChange`, `onResolvedModeChange`, and `storageKey`.

</details>

Props and option types are exported too, including `StickyNotesProviderProps`, `StickyNotesOverlayProps`, `StickyNotesDockToggleProps`, and `AddStickyNoteOptions`.

## Bundle size

| Part                                      | Gzipped size | Loaded               |
| ----------------------------------------- | ------------ | -------------------- |
| Core, including `idb`                     | ~18 kB       | With your app        |
| Stylesheet                                | ~7 kB        | With your app        |
| Markdown (`react-markdown`, `remark-gfm`) | ~52 kB       | When a note is shown |

Sizes exclude React. Visitors who have no notes don't download the Markdown renderer.

## Development

Requires Node.js 22 or later.

```bash
npm install
npm run dev    # start the demo
npm test       # run the tests
npm run build  # build the package
```

## License

[MIT](https://github.com/AlexDjangoX/react-idb-sticky-notes/blob/main/LICENSE)
