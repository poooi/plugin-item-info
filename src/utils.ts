import type { TFunction } from 'i18next'
import type { APIMstSlotitem } from 'kcsapi/api_start2/getData/response'
import { toHiragana, toRomaji } from 'wanakana'

import type { ItemStatEntry } from './types'

// Converts between a boolean array and a compact integer bitmask.
// A leading `true` bit preserves the exact array length:
// 12 => '1100' => [true, true, false, false] => [true, false, false]
// [true, false, false] => [true, true, false, false] => '1100' => 12
export const int2BoolArray = (int = 0): boolean[] => {
  if (!Number.isFinite(int) || int <= 0) return []
  const boolArray = Math.floor(int)
    .toString(2)
    .split('')
    .map((digit) => digit === '1')
  boolArray.shift()
  return boolArray
}

export const boolArray2Int = (boolArray: readonly boolean[] = []): number => {
  const arr = boolArray.slice()
  arr.unshift(true)
  const str = arr.map((bool) => (bool ? '1' : '0')).join('')
  return parseInt(str, 2)
}

export const getLevelsFromKey = (key: number): { alv: number; level: number } => ({
  alv: Math.floor(key / 11),
  level: key % 11,
})

export const getLevelKey = (alv = 0, level = 0): number => alv * 11 + level

// Sort proficiency (alv) descending, then improvement (level) descending
// so `>> ★max` appears first.
export const compareLevelKeysDesc = (a: number, b: number): number => {
  const left = getLevelsFromKey(a)
  const right = getLevelsFromKey(b)
  if (left.alv !== right.alv) return right.alv - left.alv
  return right.level - left.level
}

const STAT_DEFS = [
  { key: 'api_taik', label: 'HP' },
  { key: 'api_souk', label: 'Armor' },
  { key: 'api_houg', label: 'Firepower' },
  { key: 'api_raig', label: 'Torpedo' },
  { key: 'api_soku', label: 'Speed' },
  { key: 'api_baku', label: 'Bombing' },
  { key: 'api_tyku', label: 'AA' },
  { key: 'api_tais', label: 'ASW' },
  { key: 'api_houm', label: 'Accuracy' },
  { key: 'api_houk', label: 'Evasion' },
  { key: 'api_saku', label: 'LOS' },
  { key: 'api_luck', label: 'Luck' },
  { key: 'api_leng', label: 'Range' },
] as const

type StatKey = (typeof STAT_DEFS)[number]['key']

const LBAS_FIGHTER_STAT_LABELS: Partial<Record<StatKey, string>> = {
  api_houm: 'Anti-Bomber',
  api_houk: 'Interception',
}

const RANGE_LABELS = ['Short', 'Medium', 'Long', 'Very Long'] as const

export const formatItemStats = (
  item: Pick<APIMstSlotitem, 'api_type'> & Partial<Record<StatKey, number>>,
  t: TFunction,
): ItemStatEntry[] => {
  const entries: ItemStatEntry[] = []
  const isLbasFighter = item.api_type?.[2] === 48

  for (const { key, label } of STAT_DEFS) {
    const rawValue = item[key]
    if (typeof rawValue !== 'number' || rawValue === 0) continue

    if (key === 'api_leng') {
      const rangeLabel = RANGE_LABELS[rawValue - 1]
      if (rangeLabel) {
        entries.push({
          key,
          label: t(label),
          value: t(rangeLabel),
          rawValue,
        })
      }
      continue
    }

    const displayLabel =
      isLbasFighter && rawValue > 0 && LBAS_FIGHTER_STAT_LABELS[key]
        ? t(LBAS_FIGHTER_STAT_LABELS[key]!)
        : t(label)

    entries.push({
      key,
      label: displayLabel,
      value: rawValue > 0 ? `+${rawValue}` : `${rawValue}`,
      rawValue,
    })
  }

  return entries
}

export type NameMatcher = (rawName: string, localizedName?: string) => boolean

export interface SearchIndexEntry {
  rawName: string
  localizedName: string
  forms: readonly string[]
}

export type IndexedNameMatcher = (entry: SearchIndexEntry) => boolean

const alwaysTrue: NameMatcher = () => true
const alwaysTrueIndexed: IndexedNameMatcher = () => true

const normalizeForSearch = (value: string): string => value.toLowerCase()

const toSearchForms = (value: string): string[] => {
  const lower = normalizeForSearch(value)
  const hira = normalizeForSearch(toHiragana(value))
  const romaji = normalizeForSearch(toRomaji(value))
  return [lower, hira, romaji]
}

export const buildSearchForms = (
  rawName: string,
  localizedName = '',
): readonly string[] => {
  const forms = new Set<string>(toSearchForms(rawName))
  if (localizedName && localizedName !== rawName) {
    for (const form of toSearchForms(localizedName)) {
      forms.add(form)
    }
  }
  return Array.from(forms)
}

const compileQueryRegex = (trimmed: string): RegExp | null => {
  const regexMatch = trimmed.match(/^\/(.+)\/([dgimsuvy]*)$/)
  if (!regexMatch) return null
  try {
    return new RegExp(regexMatch[1], regexMatch[2])
  } catch {
    return null
  }
}

const matchRegex = (re: RegExp, rawName: string, localizedName = ''): boolean => {
  re.lastIndex = 0
  if (re.test(rawName)) return true
  if (localizedName && localizedName !== rawName) {
    re.lastIndex = 0
    return re.test(localizedName)
  }
  return false
}

// Matches against a precomputed SearchIndexEntry so keystrokes never re-run
// wanakana conversions across hundreds of equipment rows.
export const createIndexedNameMatcher = (query: string): IndexedNameMatcher => {
  const trimmed = query.trim()
  if (!trimmed) return alwaysTrueIndexed

  const re = compileQueryRegex(trimmed)
  if (re) {
    return (entry) => matchRegex(re, entry.rawName, entry.localizedName)
  }

  const queryForms = Array.from(new Set(toSearchForms(trimmed)))
  return (entry) =>
    queryForms.some((q) => entry.forms.some((candidate) => candidate.includes(q)))
}

// Supports plain substring search across raw name, localized name, hiragana,
// and romaji forms, as well as `/pattern/flags` regex syntax.
// Invalid regular expressions safely fall back to substring matching without
// throwing or logging console warnings.
export const createNameMatcher = (query: string): NameMatcher => {
  const trimmed = query.trim()
  if (!trimmed) return alwaysTrue

  const re = compileQueryRegex(trimmed)
  if (re) {
    return (rawName, localizedName = '') =>
      matchRegex(re, rawName, localizedName)
  }

  const queryForms = Array.from(new Set(toSearchForms(trimmed)))
  return (rawName, localizedName = '') => {
    const candidateForms = buildSearchForms(rawName, localizedName)
    return queryForms.some((q) =>
      candidateForms.some((candidate) => candidate.includes(q)),
    )
  }
}

export const getConfigValue = <T>(
  state: { config?: unknown },
  path: string,
  fallback: T,
): T => {
  const parts = path.split('.')
  let current: unknown = state?.config
  for (const part of parts) {
    if (current === null || typeof current !== 'object') {
      return fallback
    }
    current = (current as Record<string, unknown>)[part]
  }
  return current === undefined ? fallback : (current as T)
}
