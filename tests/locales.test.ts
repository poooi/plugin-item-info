import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

import { escapeI18nKey } from '../preview/i18n'

const LOCALES = ['en-US', 'ja-JP', 'ko-KR', 'zh-CN', 'zh-TW'] as const

const readLocale = (locale: string): Record<string, string> =>
  JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'i18n', `${locale}.json`), 'utf8'),
  )

describe('i18n locale bundles', () => {
  const baseline = readLocale('en-US')
  const baselineKeys = Object.keys(baseline).sort()

  it('has identical, non-empty keys across all five locales', () => {
    for (const locale of LOCALES) {
      const bundle = readLocale(locale)
      expect(Object.keys(bundle).sort(), `${locale} keys`).toEqual(baselineKeys)
      for (const [key, value] of Object.entries(bundle)) {
        expect(typeof value, `${locale}.${key} type`).toBe('string')
        expect(value.trim().length, `${locale}.${key} non-empty`).toBeGreaterThan(
          0,
        )
      }
    }
  })

  it('uses host-safe keys unaffected by poi escapeI18nKey', () => {
    for (const key of baselineKeys) {
      expect(escapeI18nKey(key), `key "${key}"`).toBe(key)
    }
  })
})
