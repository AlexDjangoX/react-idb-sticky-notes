# react-idb-sticky-notes

Draggable, resizable pastel sticky notes for React. Notes persist in **IndexedDB** in the visitor's browser. No server, Clerk, or Next.js required.

## Install

```bash
npm install react-idb-sticky-notes
```

## Usage

```tsx
import { StickyNotesProvider, StickyNotesOverlay } from 'react-idb-sticky-notes';
import 'react-idb-sticky-notes/styles.css';

export function App() {
  return (
    <StickyNotesProvider databaseName="my-app-sticky-notes">
      <StickyNotesOverlay />
    </StickyNotesProvider>
  );
}
```

### Props

- `databaseName` (required) — IndexedDB database name. Use a name unique to your app so notes do not collide with other sites on the same origin.
- `scopeId` (optional, default `"default"`) — partition inside the store. Pass a user id to keep profiles separate on a shared device.
- `messages` (optional) — partial English-string overrides for labels and aria text.

## Scripts

```bash
npm test
npm run build
npm run dev
```

`npm run dev` opens the Vite playground in `demo/`.

## Publish

```bash
npm login
npm publish --access public
```

GitHub Actions also publishes when you push a `v*` tag, if the repo has an `NPM_TOKEN` secret.

## What this is not

This package does not sync across devices. Exam / question-answer sticky notes from other apps are out of scope.
