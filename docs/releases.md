# Releasing `poi-plugin-item-info`

This repository uses pnpm 11.20's native release tooling (`pnpm change`, `pnpm lane`, `pnpm version -r`). The Changesets CLI is not used.

## 1. Record a change intent

Any PR modifying `src/`, `i18n/`, or build/dependency configuration requires a new `.changeset/*.md` intent file:

```sh
pnpm change --bump patch --summary "Fix the type filter reset" poi-plugin-item-info
```

Use `patch`, `minor`, `major`, or `none` (with an explanation). Pure docs/test changes are exempt. Never reuse an intent filename or edit `package.json` version / `.changeset/ledger.yaml` / released `CHANGELOG.md` sections by hand.

## 2. Prepare a Release PR

Run **Actions → Prepare release → Run workflow** and select a channel:

- `main` (default): stable release (`X.Y.Z`) published under npm `latest` (or `previous` if older than current `latest`).
- `beta`: prerelease (`X.Y.Z-beta.N`) published under npm `beta`. Intent files are retained on beta until graduated back to `main`, which publishes the cumulative stable version and changelog without requiring a new intent.

## 3. Validate and publish

- **Release PR validation** recomputes the release from the plan base in a detached git worktree and rejects hand-edited versions, changelogs, ledger entries, or stale plans.
- Merging the Release PR triggers **Publish release**, which revalidates the merged commit, runs `check`, `test`, `build-storybook`, and Chromium `test:browser`, packs and verifies the tarball, publishes with npm trusted publishing (OIDC + `--provenance`), creates annotated tag `poi-plugin-item-info@VERSION`, and opens a GitHub Release.

## External repository setup

1. **Branch protection** on `master`: require checks `Changelog intents`, `Release PR validation`, `build`, and `browser`.
2. **GitHub App** (so generated Release PRs trigger CI):
   - Permissions: **Contents: Read & write**, **Pull requests: Read & write**.
   - Actions variable `RELEASE_APP_ID` = App ID.
   - Actions secret `RELEASE_APP_PRIVATE_KEY` = generated `.pem` private key.
3. **npm trusted publishing**: configure `poi-plugin-item-info` on npmjs.com for GitHub Actions repository `poooi/plugin-item-info` and workflow `publish-release.yml`. Do not add an npm token secret.
