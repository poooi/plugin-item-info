# Browser testing

`poi-plugin-item-info` has two UI test layers:

| Layer | Runner | Purpose |
| --- | --- | --- |
| Node/jsdom | `pnpm test` (`vp test run`) | Utilities, selectors, locales, console contract, release scripts, jsdom UI integration |
| Browser | `pnpm run test:browser` (`vitest run --config vitest.browser.config.ts`) | Real Chromium rendering and interactions across all Storybook stories |

## Commands

```sh
pnpm exec playwright install chromium   # once per machine (CI: --with-deps)
pnpm storybook                          # interactive preview at http://localhost:6006
pnpm run build-storybook                # static build to storybook-static/
pnpm run test:browser                   # run all stories in headless Chromium
```

Traces and screenshots on failure are stored in `.vitest/traces` and `.vitest/attachments/failure-screenshots/` (kept outside `stories/` so Storybook never indexes them).

## Console contract

Every Chromium story must emit zero `console.warn` / `console.error` calls unless explicitly declared in `parameters.expectedConsole`. `tests/browser-console.setup.ts` enforces this for every story.
