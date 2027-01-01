# Changelog

## 0.3.0

Not yet published to npm. Tag `v0.3.0` to run the publish workflow.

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
