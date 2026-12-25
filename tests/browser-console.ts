// Strict browser console contract for the Chromium story suite.

export type ExpectedConsoleMethod = 'warn' | 'error'

export interface ExpectedConsoleCall {
  method: ExpectedConsoleMethod
  message: string
  count?: number
  args?: number
}

export interface ConsoleCallRecord {
  method: ExpectedConsoleMethod
  message: string
  detail: string
  argCount: number
}

export interface ConsoleCapture {
  calls: ConsoleCallRecord[]
  restore: () => void
}

const STACK_FRAME = /^\s*at\s/

const normalizeStackFrames = (text: string): string =>
  text
    .split('\n')
    .filter((line) => !STACK_FRAME.test(line))
    .join('\n')
    .trimEnd()

export const consoleText = (args: unknown[]): string =>
  args
    .map((arg) => {
      if (arg instanceof Error) return arg.stack ?? `${arg.name}: ${arg.message}`
      if (typeof arg === 'string') return arg
      return String(arg)
    })
    .join(' ')

export const captureConsole = (): ConsoleCapture => {
  const original = { error: console.error, warn: console.warn }
  const calls: ConsoleCallRecord[] = []
  const record =
    (method: ExpectedConsoleMethod) =>
    (...args: unknown[]) => {
      const detail = consoleText(args)
      calls.push({
        argCount: args.length,
        detail,
        message: normalizeStackFrames(detail),
        method,
      })
    }
  console.error = record('error')
  console.warn = record('warn')
  return {
    calls,
    restore: () => {
      console.error = original.error
      console.warn = original.warn
    },
  }
}

export const validateConsole = (
  calls: ConsoleCallRecord[],
  expected: ExpectedConsoleCall[] = [],
): void => {
  const unmatched = [...calls]
  const problems: string[] = []

  for (const declared of expected) {
    const want = declared.count ?? 1
    const wantArgs = declared.args ?? 1
    let found = 0
    for (let index = unmatched.length - 1; index >= 0; index -= 1) {
      const call = unmatched[index]
      if (
        call.method === declared.method &&
        call.message === declared.message &&
        call.argCount === wantArgs
      ) {
        unmatched.splice(index, 1)
        found += 1
      }
    }
    if (found !== want) {
      problems.push(
        `expected ${want} ${declared.method} call(s) with ${wantArgs} arg(s) matching "${declared.message}", saw ${found}`,
      )
    }
  }

  if (unmatched.length > 0) {
    problems.push(
      `unexpected console output:\n${unmatched
        .map(
          (call) =>
            `  ${call.method} (${call.argCount} arg(s)):\n${call.detail
              .split('\n')
              .map((line) => `    ${line}`)
              .join('\n')}`,
        )
        .join('\n')}`,
    )
  }

  if (problems.length > 0) {
    throw new Error(`Browser console contract failed:\n${problems.join('\n')}`)
  }
}
