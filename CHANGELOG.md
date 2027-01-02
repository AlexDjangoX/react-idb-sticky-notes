# Changelog

## 0.4.0

### Added

- `StickyNotesProvider` can be rendered on the server and hydrated, tested with Next.js 14 to 16 and React Router 7. The overlay appears after hydration
- Accessible names for Markdown task checkboxes and the Markdown help popover
- `dragNote` message for the accessible label of the note header. The key is optional, so existing `StickyNotesMessages` objects still compile
- Escape cancels resizing a note or dragging the dock and puts it back where it started

### Changed

- Dragging is built in and no longer depends on `@dnd-kit/react` and `@dnd-kit/dom`. Mouse, touch, and pen work as before, and Escape still cancels a drag
- Arrow keys move a note directly when its header has focus (10px, or 50px with Shift). There is no need to pick the note up with Space or Enter first
- Arrow keys move the dock only when the panel itself has focus, and no longer from the buttons inside it
- Resizing a note and dragging the dock respond only to the primary mouse button
- Moving keyboard focus into a note brings it to the front, as does pressing any control inside it
- Changing `databaseName` or `scopeId` reloads the notes without remounting the provider's children. If your app relied on that remount to reset its own state, add a `key` to those components
- The note enter animation runs from `.sticky-note`, and the `.sticky-note-enter` class is removed

### Fixed

- Text stays in the note when saving fails, and the next change tries to save it again
- `onStorageError` also reports saves that fail after the provider unmounts or changes scope
- Text typed just before the provider unmounts or changes scope is saved
- Reopening a scope waits for its pending saves before loading
- Markdown tables render when their divider row has fewer columns than the header row
- Ticking a Markdown task changes the right one when several tasks have the same label
- Markdown tasks can be ticked in lists with blank lines between items, in numbered lists, and inside quotes
- Keyboard focus stays on a Markdown task checkbox after it is ticked
- Markdown tables pasted on a single line keep their values under the right headers
- Numbered lists keep their starting number
- Keyboard focus moves to the cancel button when deleting a note, and back to the delete button on cancel
- Notes no longer flash raw Markdown while the preview loads. They appear once it is ready, and show the plain text if it fails to load

## 0.3.1

### Added

- Markdown help cheatsheet on each note (tap/click popover, viewport-aware placement)
- `markdownColors` on `StickyNotesProvider` (`heading`, `text`, `accent`, and `--risn-md-*` on `.risn-root`) so hosts can replace the default purple heading ink and gray body copy

### Changed

- Note stacking stays in the overlay band (`--risn-z-note`). The focused note is +1; the dock is +3 so it does not open under a note; the launcher and tooltips sit above that so the dock icon stays reachable

## 0.3.0

### Added

- CSS isolation check so the compiled stylesheet stays prefixed and does not emit Preflight or host utilities
- Markdown runtime loaded only when a note is previewed
- ESLint, demo typecheck, Dependabot, and a React 18 CI job
- Tests for confirm-delete, resize, and drag persistence
- `launcherPosition` may be `{ top, left }` coordinates as well as a corner string

### Changed

- Notes depend on `@dnd-kit/react` / `@dnd-kit/dom` **0.5**
- Theme localStorage is namespaced by `databaseName`
- GitHub Pages deploys only after CI succeeds
- Published package omits source maps; `build:js` no longer deletes `dist/styles.css`
- Write-queue chains are released when idle; deleted ids stay skipped for the session
