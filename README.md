# Equipment Info (`poi-plugin-item-info`)

[![npm package][npm-badge]][npm]

Show detailed information of all owned equipment in [poi](https://github.com/poooi/poi).

Current maintainer: [かがみ](https://github.com/KagamiChan)

Created by [Yunze](https://github.com/myzwillmake) and previously maintained by [taroxd](https://github.com/taroxd).

## Features

- Modern Blueprint v6 + styled-components v6 UI matching poi's dark, light, and vibrant themes.
- Fast virtualized equipment table powered by TanStack Virtual.
- Search by localized name, raw Japanese name, hiragana/romaji (via `wanakana`), or `/regex/flags`.
- Compact equipment type filter popover with per-type owned counts, right-click exclusive select, Select All / Deselect All, and optional empty-type toggle.
- Lock/unlock, usage (`All` / `Equipped` / `Free`), and improvement (`★+`) filters with legacy `plugin.ItemInfo.type` / `typeV2` / `lock` config compatibility.
- Inline SVG aircraft proficiency badges (`alv` 0–7), improvement tags (`★1`–`★max`), ship and airbase owner chips, and spare-count badges per bucket.
- Equipment stat tooltips including LBAS fighter `Anti-Bomber` / `Interception` labels.
- Five locales: `en-US`, `ja-JP`, `ko-KR`, `zh-CN`, and `zh-TW`.

## Installation in poi

Open **Settings → Plugins** in poi, find **Equipment Info**, and click **Install**.
For manual installation, use **Install directly from npm** with `poi-plugin-item-info`.

## Development

Use the Node.js version in `.node-version` and the pnpm version pinned in `package.json`:

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run lint
pnpm test
pnpm run pack
pnpm run verify:package
pnpm run storybook        # interactive preview at http://localhost:6006
pnpm run build-storybook
pnpm run test:browser     # Playwright Chromium story suite
```

See [docs/browser-testing.md](docs/browser-testing.md) and [docs/releases.md](docs/releases.md) for testing and release details.

## Releases

Releases use pnpm 11.20's native versioning and lanes (`main` and `beta`). Record changes with `pnpm change`, run **Prepare release**, merge the validated Release PR, and let **Publish release** publish via npm trusted publishing (OIDC).

See [GitHub Releases](https://github.com/poooi/plugin-item-info/releases) for version history prior to 5.0.0.

[npm-badge]: https://img.shields.io/npm/v/poi-plugin-item-info.svg?style=flat-square
[npm]: https://www.npmjs.org/package/poi-plugin-item-info
