# AI usage guide for @wawjs/react-core

Context for Codex, Claude Code, Cursor and other coding agents in a React 19 project that depends on
`@wawjs/react-core`.

## Agent instructions

Copy these notes into the project's `AGENTS.md` or `CLAUDE.md`:

```md
- This React 19 project uses `@wawjs/react-core` for storage, page meta, OS detection, events, theme mode and the
  startup screen. Import from `@wawjs/react-core`.
- Storage: use `store` or `createStore({ prefix })`, never `localStorage` directly. It is safe during
  pre-rendering and when storage is blocked; `getJson(key, fallback)` always returns a value.
- Page meta: render `<PageMeta title description canonical image robots />` in each page, inside one
  `<MetaProvider value={{ siteUrl, titleSuffix, description, image }}>`. Do not write `document.title` or head
  tags by hand. Pages that must not be indexed pass `robots="noindex, nofollow"` and get no canonical link.
- Structured data: `<JsonLd data={...} />`.
- Browser-only values (user agent, saved settings, window size) are rendered only when `useHydrated()` is true, so
  the hydrated HTML matches the pre-rendered HTML. Never read `window` or `document` at module load.
- Theme: `useThemeMode()` for the light/dark switch; styles read `html[data-mode='dark']`.
- Events between distant components: `emitter.emit(id, data)` and `useEmitter(id, handler)`.
- The package major is the React major (`19.x.y`).
```

## Boundaries

- Translations: `@wawjs/react-translate` (uses this package's store).
- UI components: `@wawjs/react-prime`.
- Nothing here calls an API or holds a secret.
