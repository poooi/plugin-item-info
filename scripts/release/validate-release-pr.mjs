import { validateReleasePr } from './lib.mjs'

const args = process.argv.slice(2)
const option = (name, fallback = undefined) => {
  const index = args.indexOf(name)
  return index >= 0 ? args[index + 1] : fallback
}

try {
  const repo = option('--repo', process.cwd())
  const base = option('--base')
  const head = option('--head')
  const target = option('--target', null)
  if (!base || !head) {
    throw new Error('--base and --head are required')
  }
  const { plan } = validateReleasePr({ base, head, repo, target })
  console.log('Release PR validation passed.')
  console.log(`  ${plan.release.name}: ${plan.release.from} -> ${plan.release.to} (${plan.release.tag})`)
} catch (error) {
  console.error(
    `release-validation: ${error instanceof Error ? error.message : error}`,
  )
  process.exit(1)
}
