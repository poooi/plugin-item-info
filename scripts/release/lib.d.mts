export const PLAN_FILE: string
export const CHANGESET_DIR: string
export const LEDGER_FILE: string
export const RELEASE_BRANCH_PREFIX: string
export const PLUGIN: Readonly<{ dir: string; id: string; name: string }>

export type ReleaseChannel = 'main' | 'beta'
export type FileChange = { path: string; status: string; from?: string }
export type ReleaseEntry = {
  dir: string
  from: string
  name: string
  tag: string
  to: string
}
export type ReleasePlan = {
  base: { commit: string; version: string }
  channel: ReleaseChannel
  files: Array<{ path: string; status: 'A' | 'M' | 'D' }>
  release: ReleaseEntry
  schemaVersion: 1
}

export function releaseTag(name: string, version: string): string
export function parseChannel(value: string): ReleaseChannel
export function compareVersions(left: string, right: string): number
export function classifyPath(file: string): { kind: 'release-plan' | 'changeset' | 'plugin' | 'exempt' }
export function parseIntent(source: string, file?: string): { packages: Record<string, string>; summary: string }
export function evaluateIntentCoverage(input: {
  changedFiles: Array<string | FileChange>
  intents: Array<{ path: string; packages: Record<string, string>; summary: string }>
}): {
  accepted: Array<{ bump: string; intent: string; name: string; none: boolean }>
  affected: boolean
  errors: string[]
}
export function runGit(repo: string, args: string[], options?: Record<string, unknown>): string
export function tryGit(repo: string, args: string[], options?: Record<string, unknown>): string | null
export function runPnpm(args: string[], cwd: string): string
export function workingTreeChanges(repo: string): FileChange[]
export function pnpmLaneVersion(input: { baseVersion: string; channel: ReleaseChannel; repo: string }): {
  changed: boolean
  nextVersion: string
  output: string
}
export function readManifest(repo: string): { name: string; version: string; private?: boolean }
export function createReleasePlan(input: {
  baseCommit: string
  baseVersion: string
  changes: FileChange[]
  channel?: ReleaseChannel
  nextVersion: string
}): ReleasePlan
export function commitReleasePlan(input: {
  branch: string
  message: string
  plan: ReleasePlan
  repo: string
}): string
export function validateReleasePr(input: {
  base: string
  head: string
  repo: string
  target?: string | null
}): { plan: ReleasePlan }
export function changelogSection(source: string, version: string): string | null
export function publishDistTag(input: {
  channel: ReleaseChannel
  taggedVersion: string | null
  version: string
}): 'latest' | 'previous' | 'beta'
export function publishRelease(input: {
  artifactsDir: string
  changelogFor: (release: ReleaseEntry) => string | null
  ensureRelease: (release: ReleaseEntry, notes: string) => Promise<void> | void
  ensureTag: (release: ReleaseEntry, target: string) => Promise<void> | void
  log?: (message: string) => void
  publish: (release: ReleaseEntry, tarball: string) => Promise<void> | void
  registryMetadata: (name: string, version: string) => Promise<{ state: string; integrity?: string | null; shasum?: string | null }>
  release: ReleaseEntry
  target: string
}): Promise<{ published: boolean; release: ReleaseEntry }>
export function ensureReleaseTag(input: {
  push?: boolean
  release: ReleaseEntry
  repo: string
  target: string
}): void
