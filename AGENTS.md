# Repository guide

## Conventions

- Use English for documentation, comments, and commit messages. Keep translations in `i18n/*.json` in their target languages.
- Follow strict TypeScript checks (`pnpm run check`) without weakening `tsconfig.json`.
- Keep internal styled-components props prefixed with `$` so they are never forwarded to the DOM.
- Do not import `views/components/ship/slotitems-data` (its signature differs across poi majors). Use `formatItemStats` in `src/utils.ts`.
- Keep poi host libraries (`@blueprintjs/core`, `react`, `react-dom`, `react-redux`, `styled-components`, `i18next`, `react-i18next`, `wanakana`, and `views/*`) external in `vite.config.ts`.

## Code map

- `src/index-src.ts`: poi plugin entry (`reactClass`, `windowMode`).
- `src/types.ts`, `src/utils.ts`, `src/selectors.ts`: domain types, bitmask/level/stat/search helpers, and memoized Redux selectors.
- `src/views/`: Blueprint v6 + styled-components v6 interface, virtualized table, toolbar, type filter popover, owner chips, and inline SVG proficiency badges.
- `i18n/`: five self-contained translation bundles (`en-US`, `ja-JP`, `ko-KR`, `zh-CN`, `zh-TW`).
- `shims/`: TypeScript declarations for poi host modules and globals.
- `preview/`, `stories/`, `.storybook/`: Storybook preview and Playwright Chromium test scenarios.
- `tests/`: Vitest unit, jsdom integration, locale, console-contract, and release pipeline tests.
- `scripts/verify-package.mjs`: tarball manifest, externals, and VM load verification.
- `scripts/release/`: native pnpm release preparation, validation, packing, and publishing.

## Release conventions

- Use pnpm's native versioning (`pnpm change`, `pnpm version -r`, `pnpm lane`). Do not install the Changesets CLI.
- Never bump `package.json` version or edit `.changeset/ledger.yaml` or released `CHANGELOG.md` sections by hand.
- Ordinary PR merges never publish. Releases go through **Prepare release** -> generated Release PR -> **Publish release** (OIDC trusted publishing).
- Chromium stories must be silent on `console.warn` / `console.error` unless declared in `parameters.expectedConsole`.

## Commands

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run lint
pnpm test
pnpm run pack
pnpm run verify:package
pnpm run build-storybook
pnpm run test:browser
```
