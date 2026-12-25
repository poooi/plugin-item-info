import { describe, expect, it } from 'vitest'

import {
  boolArray2Int,
  buildSearchForms,
  compareLevelKeysDesc,
  createIndexedNameMatcher,
  createNameMatcher,
  formatItemStats,
  getLevelKey,
  getLevelsFromKey,
  int2BoolArray,
} from '../src/utils'
import { rgba } from '../src/views/styles'

const identityT = (key: string) => key

describe('bitmask helpers', () => {
  it('round-trips boolean arrays with leading sentinel bit', () => {
    expect(int2BoolArray(7)).toEqual([true, true])
    expect(boolArray2Int([true, true])).toBe(7)
    expect(int2BoolArray(6)).toEqual([true, false])
    expect(boolArray2Int([true, false])).toBe(6)
    expect(int2BoolArray(5)).toEqual([false, true])
    expect(boolArray2Int([false, true])).toBe(5)
    expect(int2BoolArray(0)).toEqual([])
    expect(int2BoolArray(-1)).toEqual([])
  })
})

describe('level keys', () => {
  it('encodes and decodes alv and improvement level', () => {
    for (let alv = 0; alv <= 7; alv += 1) {
      for (let level = 0; level <= 10; level += 1) {
        const key = getLevelKey(alv, level)
        expect(getLevelsFromKey(key)).toEqual({ alv, level })
      }
    }
  })

  it('sorts proficiency descending, then improvement descending', () => {
    const keys = [
      getLevelKey(0, 0),
      getLevelKey(7, 4),
      getLevelKey(7, 10),
      getLevelKey(3, 10),
      getLevelKey(0, 6),
    ]
    expect(keys.sort(compareLevelKeysDesc)).toEqual([
      getLevelKey(7, 10),
      getLevelKey(7, 4),
      getLevelKey(3, 10),
      getLevelKey(0, 6),
      getLevelKey(0, 0),
    ])
  })
})

describe('formatItemStats', () => {
  it('formats positive, negative, and range stats', () => {
    const stats = formatItemStats(
      {
        api_type: [1, 1, 3, 3, 0],
        api_houg: 26,
        api_houk: -2,
        api_leng: 4,
      },
      identityT as any,
    )
    expect(stats).toEqual([
      { key: 'api_houg', label: 'Firepower', value: '+26', rawValue: 26 },
      { key: 'api_houk', label: 'Evasion', value: '-2', rawValue: -2 },
      { key: 'api_leng', label: 'Range', value: 'Very Long', rawValue: 4 },
    ])
  })

  it('maps LBAS fighter accuracy/evasion to Anti-Bomber and Interception', () => {
    const stats = formatItemStats(
      {
        api_type: [3, 21, 48, 44, 38],
        api_tyku: 15,
        api_houm: 2,
        api_houk: 9,
      },
      identityT as any,
    )
    expect(stats).toEqual([
      { key: 'api_tyku', label: 'AA', value: '+15', rawValue: 15 },
      { key: 'api_houm', label: 'Anti-Bomber', value: '+2', rawValue: 2 },
      { key: 'api_houk', label: 'Interception', value: '+9', rawValue: 9 },
    ])
  })
})

describe('createNameMatcher', () => {
  it('matches empty query against anything', () => {
    const matcher = createNameMatcher('   ')
    expect(matcher('烈風', 'Reppuu')).toBe(true)
  })

  it('matches plain substring case-insensitively on raw and localized names', () => {
    const matcher = createNameMatcher('repp')
    expect(matcher('烈風', 'Reppuu')).toBe(true)
    expect(matcher('流星', 'Ryuusei')).toBe(false)
  })

  it('matches hiragana/romaji via wanakana', () => {
    expect(createNameMatcher('れっぷう')('レップウ', '')).toBe(true)
    expect(createNameMatcher('reppuu')('レップウ', '')).toBe(true)
  })

  it('supports /regex/flags syntax', () => {
    const matcher = createNameMatcher('/^46cm/i')
    expect(matcher('46cm三連装砲', '46cm Triple Gun Mount')).toBe(true)
    expect(matcher('12.7cm連装砲', '12.7cm Twin Gun Mount')).toBe(false)
  })

  it('falls back safely without throwing on invalid regex', () => {
    const matcher = createNameMatcher('/[invalid/')
    expect(matcher('46cm三連装砲', '46cm Triple Gun Mount')).toBe(false)
    expect(matcher('/[invalid/', '')).toBe(true)
  })
})

describe('buildSearchForms and createIndexedNameMatcher', () => {
  const makeEntry = (rawName: string, localizedName = '') => ({
    rawName,
    localizedName,
    forms: buildSearchForms(rawName, localizedName),
  })

  it('matches plain, localized, hiragana, romaji, and regex against precomputed entries', () => {
    const reppuu = makeEntry('烈風', 'Reppuu')
    const kana = makeEntry('レップウ', '')
    const gun = makeEntry('46cm三連装砲', '46cm Triple Gun Mount')

    expect(createIndexedNameMatcher('   ')(reppuu)).toBe(true)
    expect(createIndexedNameMatcher('repp')(reppuu)).toBe(true)
    expect(createIndexedNameMatcher('repp')(gun)).toBe(false)
    expect(createIndexedNameMatcher('れっぷう')(kana)).toBe(true)
    expect(createIndexedNameMatcher('reppuu')(kana)).toBe(true)

    const globalRegex = createIndexedNameMatcher('/^46cm/gi')
    expect(globalRegex(gun)).toBe(true)
    // Calling twice verifies lastIndex resets cleanly
    expect(globalRegex(gun)).toBe(true)
    expect(globalRegex(reppuu)).toBe(false)

    // Invalid regex falls back cleanly to substring
    expect(createIndexedNameMatcher('/[invalid/')(gun)).toBe(false)
    expect(createIndexedNameMatcher('/[invalid/')(makeEntry('/[invalid/'))).toBe(
      true,
    )
  })
})

describe('rgba helper', () => {
  it('converts #rgb, #rrggbb, rgb(), rgba(), and clamps alpha', () => {
    expect(rgba('#fff', 0.5)).toBe('rgba(255, 255, 255, 0.5)')
    expect(rgba('#1a2b3c', 0.25)).toBe('rgba(26, 43, 60, 0.25)')
    expect(rgba('rgb(10, 20, 30)', 0.4)).toBe('rgba(10, 20, 30, 0.4)')
    expect(rgba('rgba(10, 20, 30, 0.9)', 0.2)).toBe('rgba(10, 20, 30, 0.2)')
    expect(rgba('#000000', -1)).toBe('rgba(0, 0, 0, 0)')
    expect(rgba('#000000', 2)).toBe('rgba(0, 0, 0, 1)')
  })

  it('falls back to CSS color-mix() for oklch(), var(), and invalid hex strings', () => {
    expect(rgba('oklch(0.6 0.2 250)', 0.3)).toBe(
      'color-mix(in srgb, oklch(0.6 0.2 250) 30%, transparent)',
    )
    expect(rgba('var(--my-color)', 0.125)).toBe(
      'color-mix(in srgb, var(--my-color) 12.5%, transparent)',
    )
    expect(rgba('#1z2z3z', 0.4)).toBe(
      'color-mix(in srgb, #1z2z3z 40%, transparent)',
    )
  })
})
