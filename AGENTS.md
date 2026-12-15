# react-packages: agent guide

`WebArtWork/react-packages` is the monorepo of the published `@wawjs/react-*` packages, the React side of App ITKP
(the counterpart of `ngx/ngx-packages`). Packages only: the demos live in `react-app`, the UI library in
`react-prime`.

Rule order: `../../AGENTS.md` (workspace), `../AGENTS.md` (App ITKP, section 12 for packages), then this file.
Plan and progress: `../plans/react-vue.md`, `../roadmap.md`.

## Packages

| Package                  | What it holds                                                                                    | Depends on          |
| ------------------------ | ------------------------------------------------------------------------------------------------ | ------------------- |
| `@wawjs/react-core`      | store, page meta and JSON-LD, OS detection, emitter, hydration guard, theme mode, startup screen | nothing of ours     |
| `@wawjs/react-translate` | `TranslateProvider`, `useTranslate`, `T`; dictionaries keyed by the English text                 | `@wawjs/react-core` |

Planned when a template or app needs them: `react-http` (API calls with problem-details errors, the counterpart of
`ngx-http`). Build them here under the same rules; do not add a public library that does the same job badly.

## Rules

- **Versions follow React.** Every package is `19.x.y` for React 19 and stays on `19` until React 20; then all are
  released as `20.0.0` together, with a `BREAKING.md` section each. `minor` for new exports or options, `patch` for
  fixes and for changes to only `README.md` or `AI.md`.
- **Dependencies** (`../AGENTS.md` section 12): our packages are `dependencies` with `^19`; React is a peer
  `^19.0.0`; never `>=` without an upper bound. Changesets has `updateInternalDependencies: "minor"`, so internal
  ranges are never edited by hand. A package imports another by its name, never by path, and `react-core` imports
  nothing of ours.
- **Safe everywhere.** Every export works during server rendering and pre-rendering: no `window`, `document` or
  storage at module load or during render; browser work in effects and handlers. Storage access is in try/catch.
- **Code.** TypeScript `strict` (with `noUncheckedIndexedAccess`), ESM with `.js` import specifiers
  (`NodeNext`), function components and hooks, no `any`. Prettier: tabs, single quotes, width 100.
- **Tests.** Every export has Vitest specs next to it (`*.spec.ts(x)`, jsdom); server output is tested with
  `react-dom/server`.
- **Docs.** Each package has `README.md` (people), `AI.md` (coding agents), `CHANGELOG.md` (written by Changesets)
  and `BREAKING.md`. Update `README.md` and `AI.md` with every API change.

## Pull requests and releases (agents open them, the owner merges)

1. `git switch master && git pull`, then `git switch -c <type>/<package>-<topic>`.
2. Change, add specs, update docs. Run `npm run format:check`, `npm run typecheck`, `npm run build`, `npm test`.
3. Write `.changeset/<package>-<topic>.md` by hand (see `.changeset/README.md`).
4. Plain conventional commit (`fix(core): ...`), push, `gh pr create --base master` with the template filled in.
5. When it is ready: `gh pr edit <n> --repo WebArtWork/react-packages --add-reviewer @copilot`; fix each comment
   or reply with a one-line reason for skipping it.
6. Watch CI to the end. The Preview job publishes pkg.pr.new builds; try them in `react-app` or a template.
7. After the merge the Release workflow opens "chore(release): publish"; merging it publishes the changed
   packages with trusted publishing and provenance, tags `<name>@<version>` and creates GitHub releases. Agents
   never merge, publish or tag.

A new package: add it to `workspaces` in `package.json` and to `packages` in `scripts/build.mjs` (dependency
order), and to `paths` in the root `tsconfig.json` when another package imports it (the type check reads
sources, not builds), publish its first version by hand once (npm cannot trust a package that does not exist), then the owner
runs `npx -y npm@latest trust github @wawjs/<name> --repository WebArtWork/react-packages --file release.yml
--allow-publish`.

## Layout

```text
packages/<name>/src/        sources and specs
packages/<name>/dist/       build output (tsc), published
scripts/build.mjs           builds every package in dependency order
scripts/release.mjs         publishes the versions npm does not have, tags them (run by release.yml)
```
