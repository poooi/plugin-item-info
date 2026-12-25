import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const PLAN_FILE = 'release-plan.json'
export const CHANGESET_DIR = '.changeset'
export const LEDGER_FILE = '.changeset/ledger.yaml'
export const RELEASE_BRANCH_PREFIX = 'release/'
export const BUMP_TYPES = ['none', 'patch', 'minor', 'major']

export const PLUGIN = Object.freeze({
  dir: '.',
  id: 'item-info',
  name: 'poi-plugin-item-info',
})

export const RELEASE_CHANNELS = Object.freeze(['main', 'beta'])

const BUILD_CONFIG_PATHS = new Set([
  '.node-version',
  'package.json',
  'pnpm-lock.yaml',
  'pnpm-workspace.yaml',
  'tsconfig.json',
  'vite.config.ts',
])

export function normalizeRel(file) {
  return file.replaceAll('\\', '/')
}

export function releaseTag(name, version) {
  return `${name}@${version}`
}

export function parseChannel(value) {
  if (value !== 'main' && value !== 'beta') {
    throw new Error(
      `unknown release channel ${JSON.stringify(value)} (expected "main" or "beta")`,
    )
  }
  return value
}

const laneNameFor = (channel) => (channel === 'beta' ? 'beta' : 'main')

export function applyLane(repo, channel) {
  return runPnpm(
    ['lane', laneNameFor(channel), '--filter', PLUGIN.name],
    repo,
  )
}

export function parseVersion(value) {
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/.exec(
    String(value),
  )
  if (!match) throw new Error(`invalid semver version: ${value}`)
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] ?? null,
  }
}

export function compareVersions(left, right) {
  const a = parseVersion(left)
  const b = parseVersion(right)
  for (const key of ['major', 'minor', 'patch']) {
    if (a[key] !== b[key]) return a[key] < b[key] ? -1 : 1
  }
  return comparePrerelease(a.prerelease, b.prerelease)
}

function comparePrerelease(left, right) {
  if (left === right) return 0
  if (left === null) return 1
  if (right === null) return -1
  const a = left.split('.')
  const b = right.split('.')
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    const x = a[index]
    const y = b[index]
    if (x === undefined) return -1
    if (y === undefined) return 1
    if (x === y) continue
    const xn = /^\d+$/.test(x)
    const yn = /^\d+$/.test(y)
    if (xn && yn) return Number(x) < Number(y) ? -1 : 1
    if (xn) return -1
    if (yn) return 1
    return x < y ? -1 : 1
  }
  return 0
}

export function isDocumentationOrTest(file) {
  const rel = normalizeRel(file)
  if (
    /^(docs|tests|stories|preview|shims|scripts|\.storybook|\.github)\//.test(
      rel,
    )
  ) {
    return true
  }
  if (
    /(^|\/)(docs|tests?|__tests__|__snapshots__|stories|preview)\//.test(rel)
  ) {
    return true
  }
  if (/\.(test|spec)\.[^/]+$/i.test(rel)) return true
  if (/\.(md|mdx|markdown)$/i.test(rel)) return true
  if (/(^|\/)(README|LICENSE|CHANGELOG)(\.[^/]*)?$/i.test(rel)) return true
  return false
}

export function classifyPath(file) {
  const rel = normalizeRel(file)
  if (rel === PLAN_FILE) return { kind: 'release-plan' }
  if (rel.startsWith(`${CHANGESET_DIR}/`)) return { kind: 'changeset' }
  if (isDocumentationOrTest(rel)) return { kind: 'exempt' }
  if (
    rel.startsWith('src/') ||
    rel.startsWith('i18n/') ||
    BUILD_CONFIG_PATHS.has(rel)
  ) {
    return { kind: 'plugin' }
  }
  return { kind: 'exempt' }
}

export function parseIntent(source, file = '<intent>') {
  const text = String(source)
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')
  const lines = text.split('\n')
  if (lines[0]?.trim() !== '---') {
    throw new Error(`${file}: missing changeset frontmatter opening ---`)
  }
  let close = -1
  for (let index = 1; index < lines.length; index += 1) {
    if (lines[index].trim() === '---') {
      close = index
      break
    }
  }
  if (close < 0) {
    throw new Error(`${file}: missing changeset frontmatter closing ---`)
  }

  const packages = {}
  for (let index = 1; index < close; index += 1) {
    const line = lines[index].trim()
    if (!line || line.startsWith('#')) continue
    const match =
      /^(?:"([^"]+)"|'([^']+)'|([^:\s][^:]*?))\s*:\s*(\S+)\s*$/.exec(line)
    if (!match) throw new Error(`${file}: malformed intent entry: ${line}`)
    const name = (match[1] ?? match[2] ?? match[3]).trim()
    const bump = match[4]
    if (!BUMP_TYPES.includes(bump)) {
      throw new Error(`${file}: invalid bump type "${bump}" for ${name}`)
    }
    if (Object.hasOwn(packages, name)) {
      throw new Error(`${file}: duplicate package entry for ${name}`)
    }
    if (name !== PLUGIN.name) {
      throw new Error(
        `${file}: unknown package "${name}"; expected "${PLUGIN.name}"`,
      )
    }
    packages[name] = bump
  }
  if (Object.keys(packages).length === 0) {
    throw new Error(`${file}: intent names no packages`)
  }

  const summary = lines.slice(close + 1).join('\n').trim()
  if (!summary) {
    throw new Error(`${file}: intent summary must not be empty`)
  }
  return { packages, summary }
}

export function evaluateIntentCoverage({ changedFiles, intents }) {
  const affected = changedFiles.some((file) => {
    const paths =
      typeof file === 'string'
        ? [file]
        : [file.path, file.from].filter((v) => typeof v === 'string')
    return paths.some((p) => classifyPath(p).kind === 'plugin')
  })

  if (!affected) {
    return { accepted: [], affected: false, errors: [] }
  }

  const matching = intents.filter((intent) =>
    Object.hasOwn(intent.packages, PLUGIN.name),
  )
  if (matching.length === 0) {
    return {
      accepted: [],
      affected: true,
      errors: [
        `${PLUGIN.name} runtime or packaging files changed but no new .changeset ` +
          `intent covers it (add one, or record "${PLUGIN.name}: none" with an ` +
          'explanation)',
      ],
    }
  }

  const released = matching.find(
    (intent) => intent.packages[PLUGIN.name] !== 'none',
  )
  return {
    accepted: [
      {
        bump: released ? released.packages[PLUGIN.name] : 'none',
        intent: (released ?? matching[0]).path,
        name: PLUGIN.name,
        none: !released,
      },
    ],
    affected: true,
    errors: [],
  }
}

export function runGit(repo, args, options = {}) {
  return execFileSync('git', args, {
    cwd: repo,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
    ...options,
  }).trimEnd()
}

export function tryGit(repo, args, options = {}) {
  const result = spawnSync('git', args, {
    cwd: repo,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
    ...options,
  })
  return result.status === 0 ? result.stdout.trimEnd() : null
}

export function gitFile(repo, rev, rel) {
  const result = spawnSync('git', ['show', `${rev}:${normalizeRel(rel)}`], {
    cwd: repo,
    encoding: 'buffer',
    maxBuffer: 32 * 1024 * 1024,
  })
  return result.status === 0 ? result.stdout : null
}

export function readManifest(repo) {
  return JSON.parse(fs.readFileSync(path.join(repo, 'package.json'), 'utf8'))
}

export function manifestAt(repo, rev) {
  const raw = gitFile(repo, rev, 'package.json')
  return raw === null ? null : JSON.parse(raw.toString('utf8'))
}

function parseDiffRecords(output) {
  const text = output.endsWith('\n') ? output.slice(0, -1) : output
  const tokens = text.split('\0')
  const records = []
  for (let index = 0; index < tokens.length; ) {
    const status = tokens[index]
    index += 1
    if (!status) continue
    if (status[0] === 'R' || status[0] === 'C') {
      const from = normalizeRel(tokens[index])
      const to = normalizeRel(tokens[index + 1])
      index += 2
      records.push({ from, path: to, status: status[0] })
      continue
    }
    const file = tokens[index]
    index += 1
    records.push({ path: normalizeRel(file), status: status[0] })
  }
  return records
}

export function diffFiles(repo, base, head, { threeDot = false } = {}) {
  const range = threeDot ? `${base}...${head}` : `${base}..${head}`
  return parseDiffRecords(
    runGit(repo, [
      'diff',
      '--name-status',
      '-z',
      '--find-renames=50%',
      range,
    ]),
  )
}

export function workingTreeChanges(repo) {
  const output = runGit(repo, [
    'status',
    '--porcelain=v1',
    '-z',
    '--untracked-files=all',
  ])
  const text = output.endsWith('\n') ? output.slice(0, -1) : output
  const tokens = text.split('\0')
  const records = []
  for (let index = 0; index < tokens.length; ) {
    const token = tokens[index]
    index += 1
    if (!token) continue
    const x = token[0]
    const y = token[1]
    const file = normalizeRel(token.slice(3))
    if (x === 'R' || x === 'C' || y === 'R' || y === 'C') {
      const from = normalizeRel(tokens[index])
      index += 1
      records.push({ from, path: file, status: 'R' })
    } else if (x === '?' || x === 'A') {
      records.push({ path: file, status: 'A' })
    } else if (x === 'D' || y === 'D') {
      records.push({ path: file, status: 'D' })
    } else {
      records.push({ path: file, status: 'M' })
    }
  }
  return records
}

export function assertClean(repo) {
  const changes = workingTreeChanges(repo)
  if (changes.length > 0) {
    throw new Error(
      `working tree must be clean before releasing:\n${changes
        .map((change) => `  ${change.status} ${change.path}`)
        .join('\n')}`,
    )
  }
}

const quoteCmdArg = (arg) => {
  if (arg === '') return '""'
  if (/^[A-Za-z0-9_./:=@+-]+$/.test(arg)) return arg
  return `"${arg.replace(/(["^&|<>])/g, '^$1')}"`
}

export function runPnpm(args, cwd) {
  const windows = process.platform === 'win32'
  const result = spawnSync(
    windows ? (process.env.ComSpec ?? 'cmd.exe') : 'pnpm',
    windows
      ? ['/d', '/s', '/c', ['pnpm', ...args].map(quoteCmdArg).join(' ')]
      : args,
    {
      cwd,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsVerbatimArguments: windows,
    },
  )
  if (result.status !== 0) {
    throw new Error(
      `pnpm ${args.join(' ')} failed in ${cwd}\n` +
        `${result.stdout ?? ''}${result.stderr ?? ''}`.trim(),
    )
  }
  return `${result.stdout ?? ''}${result.stderr ?? ''}`.trim()
}

export function pnpmLaneVersion({ baseVersion, channel, repo }) {
  const workspaceFile = path.join(repo, 'pnpm-workspace.yaml')
  const originalWorkspace = fs.readFileSync(workspaceFile)
  const output = []
  try {
    const laneOutput = applyLane(repo, channel)
    if (laneOutput) output.push(laneOutput)
    const versionOutput = runPnpm(
      ['--filter', PLUGIN.name, 'version', '-r', '--no-git-checks'],
      repo,
    )
    if (versionOutput) output.push(versionOutput)
  } catch (error) {
    fs.writeFileSync(workspaceFile, originalWorkspace)
    throw error
  }
  const nextVersion = readManifest(repo).version
  const changed = nextVersion !== baseVersion
  if (!changed) {
    fs.writeFileSync(workspaceFile, originalWorkspace)
  }
  return { changed, nextVersion, output: output.join('\n') }
}

export function intentPathInHistory(repo, base, file) {
  return (
    runGit(repo, [
      '--literal-pathspecs',
      'log',
      '-1',
      '--format=%H',
      base,
      '--',
      file,
    ]) !== ''
  )
}

export function tarballDigest(tarball) {
  const data = fs.readFileSync(tarball)
  return {
    integrity: `sha512-${createHash('sha512').update(data).digest('base64')}`,
    shasum: createHash('sha1').update(data).digest('hex'),
  }
}

export function publishTagFor(version, latest) {
  if (!latest) return 'latest'
  return compareVersions(version, latest) < 0 ? 'previous' : 'latest'
}

export function publishDistTag({ channel, taggedVersion, version }) {
  const pointer = publishTagFor(version, taggedVersion)
  if (channel !== 'beta') return pointer
  return pointer === 'previous' ? 'previous' : 'beta'
}

export function sortedChanges(changes) {
  return [...changes].sort((left, right) =>
    left.path < right.path ? -1 : left.path > right.path ? 1 : 0,
  )
}

export function createReleasePlan({
  baseCommit,
  baseVersion,
  changes,
  channel = 'main',
  nextVersion,
}) {
  const sorted = sortedChanges(changes)
  return {
    base: {
      commit: baseCommit,
      version: baseVersion,
    },
    channel: parseChannel(channel),
    files: sorted.map(({ path: file, status }) => ({ path: file, status })),
    release: {
      dir: PLUGIN.dir,
      from: baseVersion,
      name: PLUGIN.name,
      tag: releaseTag(PLUGIN.name, nextVersion),
      to: nextVersion,
    },
    schemaVersion: 1,
  }
}

export function validatePlanShape(plan) {
  if (plan === null || typeof plan !== 'object' || Array.isArray(plan)) {
    throw new Error('release plan must be an object')
  }
  const expectedKeys = ['base', 'channel', 'files', 'release', 'schemaVersion']
  const actualKeys = Object.keys(plan).sort()
  if (actualKeys.join(',') !== expectedKeys.join(',')) {
    throw new Error(`release plan has unexpected keys: ${actualKeys.join(', ')}`)
  }
  if (plan.schemaVersion !== 1) {
    throw new Error(`unsupported release plan schema: ${plan.schemaVersion}`)
  }
  const channel = parseChannel(plan.channel)
  if (!/^[0-9a-f]{40}([0-9a-f]{24})?$/i.test(plan.base?.commit ?? '')) {
    throw new Error('release plan base commit must be a full git object id')
  }
  parseVersion(plan.base.version)

  const { release } = plan
  if (
    !release ||
    release.name !== PLUGIN.name ||
    release.dir !== PLUGIN.dir ||
    release.from !== plan.base.version
  ) {
    throw new Error('release plan entry does not match poi-plugin-item-info')
  }
  if (compareVersions(release.from, release.to) >= 0) {
    throw new Error(
      `release version ${release.to} must be greater than ${release.from}`,
    )
  }
  if (release.tag !== releaseTag(release.name, release.to)) {
    throw new Error(`invalid release tag ${release.tag}`)
  }
  const prerelease = parseVersion(release.to).prerelease
  if (channel === 'beta') {
    if (prerelease === null || !/^beta\.(0|[1-9]\d*)$/.test(prerelease)) {
      throw new Error(
        `channel beta requires a beta prerelease version (got ${release.to})`,
      )
    }
  } else if (prerelease !== null) {
    throw new Error(
      `channel main requires a stable version (got ${release.to})`,
    )
  }

  if (!Array.isArray(plan.files)) {
    throw new Error('release plan files must be an array')
  }
  const seen = new Set()
  for (const entry of plan.files) {
    if (!['A', 'M', 'D'].includes(entry?.status)) {
      throw new Error(`invalid release plan file status: ${entry?.status}`)
    }
    const file = normalizeRel(entry.path ?? '')
    if (!file || path.posix.isAbsolute(file) || file.startsWith('../')) {
      throw new Error(`invalid release plan file path: ${file}`)
    }
    if (file === PLAN_FILE) {
      throw new Error('release plan must not list itself')
    }
    if (seen.has(file)) {
      throw new Error(`duplicate release plan file: ${file}`)
    }
    seen.add(file)
  }
  const paths = plan.files.map((e) => normalizeRel(e.path))
  if (paths.join('\n') !== [...paths].sort().join('\n')) {
    throw new Error('release plan files are not sorted by path')
  }
  return plan
}

export function parseReleasePlan(source, file = PLAN_FILE) {
  let parsed
  try {
    parsed = JSON.parse(source)
  } catch (error) {
    throw new Error(`${file}: invalid JSON: ${error.message}`)
  }
  return validatePlanShape(parsed)
}

export function commitReleasePlan({ branch, message, plan, repo }) {
  if (!branch) throw new Error('release branch name is required')
  if (
    tryGit(repo, ['rev-parse', '--verify', `refs/heads/${branch}`]) !== null
  ) {
    throw new Error(`release branch already exists: ${branch}`)
  }
  runGit(repo, ['checkout', '-b', branch])
  fs.writeFileSync(
    path.join(repo, PLAN_FILE),
    `${JSON.stringify(plan, null, 2)}\n`,
  )
  runGit(repo, ['add', '-A'])
  runGit(repo, ['commit', '--no-verify', '-m', message])
  return runGit(repo, ['rev-parse', 'HEAD'])
}

export function changelogSection(source, version) {
  const lines = String(source).replace(/\r\n?/g, '\n').split('\n')
  const start = lines.findIndex((line) => line.trim() === `## ${version}`)
  if (start < 0) return null
  let end = lines.length
  for (let index = start + 1; index < lines.length; index += 1) {
    if (/^##\s+/.test(lines[index])) {
      end = index
      break
    }
  }
  return `${lines.slice(start + 1, end).join('\n').trim()}\n`
}

function comparableChanges(changes) {
  return sortedChanges(changes).map((change) => ({
    path: change.path,
    status: change.status,
  }))
}

function assertSameChanges(actual, expected, label) {
  const left = comparableChanges(actual)
  const right = comparableChanges(expected)
  if (JSON.stringify(left) === JSON.stringify(right)) return
  throw new Error(
    `${label} does not match expected generated files.\n` +
      `expected: ${JSON.stringify(right)}\nactual: ${JSON.stringify(left)}`,
  )
}

function assertSameFile(repo, rev, file, expectedContent, label) {
  const actual = gitFile(repo, rev, file)
  if (expectedContent === null) {
    if (actual !== null) throw new Error(`${label}: ${file} should be deleted`)
    return
  }
  if (actual === null) throw new Error(`${label}: ${file} is missing`)
  if (!actual.equals(expectedContent)) {
    throw new Error(`${label}: ${file} content was edited by hand`)
  }
}

export function validateReleasePr({ base, head, repo, target = null }) {
  if (!base || !head) throw new Error('base and head commits are required')
  if (tryGit(repo, ['merge-base', '--is-ancestor', base, head]) === null) {
    throw new Error(`base ${base} is not an ancestor of head ${head}`)
  }

  const planSource = gitFile(repo, head, PLAN_FILE)
  if (planSource === null) throw new Error(`Release PR is missing ${PLAN_FILE}`)
  const plan = parseReleasePlan(planSource.toString('utf8'))
  if (plan.base.commit !== base) {
    throw new Error(
      `release plan is bound to base ${plan.base.commit}, but PR targets ${base}. ` +
        'Close this PR and rerun Prepare release.',
    )
  }

  const headChanges = diffFiles(repo, base, head)
  const planChange = headChanges.find((c) => c.path === PLAN_FILE)
  if (!planChange || !['A', 'M'].includes(planChange.status)) {
    throw new Error(`${PLAN_FILE} must be added or updated by the Release PR`)
  }
  const generatedHeadChanges = headChanges.filter((c) => c.path !== PLAN_FILE)
  assertSameChanges(generatedHeadChanges, plan.files, 'Release PR diff')

  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'release-validate-'))
  const worktree = path.join(tempRoot, 'tree')
  try {
    runGit(repo, ['worktree', 'add', '--detach', worktree, base])
    pnpmLaneVersion({
      baseVersion: plan.base.version,
      channel: plan.channel,
      repo: worktree,
    })
    const expectedChanges = workingTreeChanges(worktree)
    assertSameChanges(expectedChanges, plan.files, 'pnpm release plan')

    const baseManifest = manifestAt(repo, base)
    if (baseManifest?.version !== plan.base.version) {
      throw new Error('plan base version does not match base package.json')
    }
    const headManifest = manifestAt(repo, head)
    if (headManifest?.version !== plan.release.to) {
      throw new Error('head package.json version does not match plan')
    }
    const generatedManifest = readManifest(worktree)
    if (generatedManifest.version !== plan.release.to) {
      throw new Error('recomputed version does not match plan')
    }

    for (const change of expectedChanges) {
      const expectedContent =
        change.status === 'D'
          ? null
          : fs.readFileSync(path.join(worktree, change.path))
      assertSameFile(repo, head, change.path, expectedContent, 'Release PR')
    }

    if (target) {
      const targetChanges = diffFiles(repo, base, target)
      const targetGenerated = targetChanges.filter((c) => c.path !== PLAN_FILE)
      assertSameChanges(targetGenerated, plan.files, 'merged release diff')
      for (const change of plan.files) {
        assertSameFile(
          repo,
          target,
          change.path,
          change.status === 'D' ? null : gitFile(repo, head, change.path),
          'merged release',
        )
      }
      const targetPlanContent = gitFile(repo, target, PLAN_FILE)
      if (!targetPlanContent || !targetPlanContent.equals(planSource)) {
        throw new Error('merged release plan differs from validated plan')
      }
    }

    return { plan }
  } finally {
    tryGit(repo, ['worktree', 'remove', '--force', worktree])
    fs.rmSync(tempRoot, { recursive: true, force: true })
  }
}

const defaultSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const RETRYABLE_STATUS = new Set([408, 429, 500, 502, 503, 504])

async function fetchPackument({
  attempts = 4,
  fetchImpl = globalThis.fetch,
  name,
  registry = 'https://registry.npmjs.org',
  sleep = defaultSleep,
  timeoutMs = 30_000,
}) {
  const url = `${registry.replace(/\/+$/, '')}/${encodeURIComponent(name)}`
  let lastError
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), timeoutMs)
      let response
      try {
        response = await fetchImpl(url, {
          headers: { accept: 'application/json' },
          signal: controller.signal,
        })
      } finally {
        clearTimeout(timer)
      }
      if (response.status === 404) return null
      if (!response.ok) {
        const error = new Error(
          `registry lookup for ${name} returned HTTP ${response.status}`,
        )
        if (RETRYABLE_STATUS.has(response.status) && attempt < attempts) {
          lastError = error
          await sleep(500 * 2 ** (attempt - 1))
          continue
        }
        throw error
      }
      return await response.json()
    } catch (error) {
      lastError = error
      if (error?.name === 'AbortError' || attempt >= attempts) break
      await sleep(500 * 2 ** (attempt - 1))
    }
  }
  throw new Error(
    `registry lookup for ${name} failed: ${lastError?.message ?? lastError}`,
  )
}

export async function registryVersionMetadata(options) {
  const body = await fetchPackument(options)
  if (!body) return { state: 'absent' }
  const version = body?.versions?.[options.version]
  if (!version) return { state: 'absent' }
  const dist = version.dist ?? {}
  return {
    integrity: typeof dist.integrity === 'string' ? dist.integrity : null,
    shasum: typeof dist.shasum === 'string' ? dist.shasum : null,
    state: 'present',
    tarball: typeof dist.tarball === 'string' ? dist.tarball : null,
  }
}

export async function registryLatestVersion(options) {
  const body = await fetchPackument(options)
  const tag = options.tag ?? 'latest'
  const value = body?.['dist-tags']?.[tag]
  return typeof value === 'string' ? value : null
}

export function assertTarballMatchesRegistry(tarball, metadata) {
  if (metadata.state !== 'present') {
    throw new Error(`registry metadata is not present for ${tarball}`)
  }
  const digest = tarballDigest(tarball)
  if (metadata.integrity) {
    if (metadata.integrity !== digest.integrity) {
      throw new Error(
        `registry integrity ${metadata.integrity} does not match ${digest.integrity}`,
      )
    }
    return
  }
  if (metadata.shasum) {
    if (metadata.shasum !== digest.shasum) {
      throw new Error(
        `registry shasum ${metadata.shasum} does not match ${digest.shasum}`,
      )
    }
    return
  }
  throw new Error(`registry returned no integrity for ${tarball}`)
}

export async function publishRelease({
  artifactsDir,
  changelogFor,
  ensureRelease,
  ensureTag,
  log = () => {},
  publish,
  registryMetadata,
  release,
  target,
}) {
  const tarball = path.join(artifactsDir, `${release.name}-${release.to}.tgz`)
  if (!fs.existsSync(tarball)) {
    throw new Error(`missing release tarball: ${tarball}`)
  }
  const notes = changelogFor(release)
  if (!notes || !notes.trim()) {
    throw new Error(`missing CHANGELOG.md section for ${release.to}`)
  }
  const metadata = await registryMetadata(release.name, release.to)
  let published = false

  if (metadata.state === 'present') {
    assertTarballMatchesRegistry(tarball, metadata)
    log(`${release.name}@${release.to} is already published; finishing tags/notes`)
  } else {
    try {
      await publish(release, tarball)
    } catch (error) {
      const after = await registryMetadata(release.name, release.to)
      if (after.state !== 'present') throw error
      assertTarballMatchesRegistry(tarball, after)
    }
    published = true
    log(`published ${release.name}@${release.to}`)
  }

  await ensureTag(release, target)
  await ensureRelease(release, notes)
  return { published, release }
}

export function ensureReleaseTag({ push = true, release, repo, target }) {
  const tag = release.tag
  const local = tryGit(repo, ['rev-parse', '--verify', `refs/tags/${tag}`])
  const remote = push
    ? runGit(repo, ['ls-remote', '--tags', 'origin', `refs/tags/${tag}`])
    : null

  if (local) {
    const pointedAt = runGit(repo, ['rev-list', '-n', '1', tag])
    if (pointedAt !== target) {
      throw new Error(
        `${tag} already exists at ${pointedAt}, not ${target}; refusing to move tag`,
      )
    }
  } else if (remote) {
    runGit(repo, ['fetch', 'origin', `refs/tags/${tag}:refs/tags/${tag}`])
    const pointedAt = runGit(repo, ['rev-list', '-n', '1', tag])
    if (pointedAt !== target) {
      throw new Error(
        `${tag} exists remotely at ${pointedAt}, not ${target}; refusing to move tag`,
      )
    }
  } else {
    runGit(repo, ['tag', '-a', tag, target, '-m', `${release.name} ${release.to}`])
  }

  if (!push || remote) return
  try {
    runGit(repo, ['push', 'origin', `refs/tags/${tag}`])
  } catch (error) {
    runGit(repo, ['fetch', 'origin', `+refs/tags/${tag}:refs/tags/${tag}`])
    const pointedAt = runGit(repo, ['rev-list', '-n', '1', tag])
    if (pointedAt !== target) throw error
  }
}
