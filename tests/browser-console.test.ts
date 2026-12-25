import { describe, expect, it } from 'vitest'

import {
  consoleText,
  validateConsole,
  type ConsoleCallRecord,
} from './browser-console'

const record = (
  method: 'warn' | 'error',
  message: string,
  argCount = 1,
): ConsoleCallRecord => ({
  argCount,
  detail: message,
  message,
  method,
})

describe('browser console contract', () => {
  it('passes when silent and no expectations declared', () => {
    expect(() => validateConsole([])).not.toThrow()
  })

  it('fails on unexpected warnings or errors', () => {
    expect(() => validateConsole([record('warn', 'oops')])).toThrow(
      /unexpected console output/,
    )
  })

  it('matches exact declared calls and counts', () => {
    const calls = [record('error', 'boom', 1)]
    expect(() =>
      validateConsole(calls, [{ method: 'error', message: 'boom' }]),
    ).not.toThrow()
    expect(() =>
      validateConsole(calls, [{ method: 'error', message: 'boom', count: 2 }]),
    ).toThrow(/saw 1/)
  })

  it('formats Error objects using stack or name/message', () => {
    const err = new TypeError('bad input')
    expect(consoleText([err])).toContain('TypeError: bad input')
  })
})
