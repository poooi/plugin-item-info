import type { APISlotItem } from 'kcsapi/api_get_member/require_info/response'
import type { APIMstSlotitem } from 'kcsapi/api_start2/getData/response'
import { createSelector } from 'reselect'
import {
  constSelector,
  equipsSelector,
  shipsSelector,
  type APIAirBase,
  type Dictionary,
  type IState,
} from 'views/utils/selectors'

import type {
  EquipmentRow,
  EquipmentTypeOption,
  LockFilter,
  SortDirection,
  SortKey,
} from './types'
import { getConfigValue, getLevelKey, int2BoolArray } from './utils'

const EMPTY_EQUIPS: Dictionary<APIMstSlotitem> = {}
const EMPTY_OWNED_EQUIPS: Dictionary<APISlotItem> = {}
const EMPTY_AIRBASE: APIAirBase[] = []

export interface ShipSummary {
  level: number
  name: string
}

export interface AirbaseSummary {
  area?: string
  name: string
}

const shallowNumberMapEqual = (
  a: Record<string, number>,
  b: Record<string, number>,
): boolean => {
  if (a === b) return true
  const keysA = Object.keys(a)
  const keysB = Object.keys(b)
  if (keysA.length !== keysB.length) return false
  for (const key of keysA) {
    if (a[key] !== b[key]) return false
  }
  return true
}

const shallowShipSummaryMapEqual = (
  a: Record<number, ShipSummary>,
  b: Record<number, ShipSummary>,
): boolean => {
  if (a === b) return true
  const keysA = Object.keys(a)
  const keysB = Object.keys(b)
  if (keysA.length !== keysB.length) return false
  for (const key of keysA) {
    const id = Number(key)
    const entryA = a[id]
    const entryB = b[id]
    if (!entryB || entryA.level !== entryB.level || entryA.name !== entryB.name) {
      return false
    }
  }
  return true
}

const shallowAirbaseSummaryListEqual = (
  a: ReadonlyArray<AirbaseSummary | undefined>,
  b: ReadonlyArray<AirbaseSummary | undefined>,
): boolean => {
  if (a === b) return true
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i += 1) {
    const entryA = a[i]
    const entryB = b[i]
    if (!entryA && !entryB) continue
    if (!entryA || !entryB) return false
    if (entryA.name !== entryB.name || entryA.area !== entryB.area) return false
  }
  return true
}

// [$equip.api_id]: $equip.api_type[3] (icon id)
export const equipIconMapSelector = createSelector(
  [constSelector],
  (constState): Record<string, number> => {
    const $equips = constState?.$equips ?? EMPTY_EQUIPS
    const out: Record<string, number> = {}
    for (const [id, equip] of Object.entries($equips)) {
      if (equip) out[id] = equip.api_type[3]
    }
    return out
  },
)

// [$equip.api_type[3]]: [$equip.api_id with same icon id]
export const iconEquipMapSelector = createSelector(
  [equipIconMapSelector],
  (equipIconMap): Record<string, number[]> => {
    const out: Record<string, number[]> = {}
    for (const [equipId, iconId] of Object.entries(equipIconMap)) {
      const key = String(iconId)
      let bucket = out[key]
      if (!bucket) {
        bucket = []
        out[key] = bucket
      }
      bucket.push(Number(equipId))
    }
    return out
  },
)

// equip.api_id -> ship.api_id (positive).
// Stabilized with resultEqualityCheck so morale/HP/resupply ticks on ships
// do not invalidate downstream equipment row selectors.
const equipShipMapSelector = createSelector(
  [shipsSelector],
  (ships = {}): Record<string, number> => {
    const out: Record<string, number> = {}
    for (const ship of Object.values(ships)) {
      if (!ship) continue
      const slots = ship.api_slot ?? []
      for (const slotId of slots) {
        if (slotId > 0) out[String(slotId)] = ship.api_id
      }
      if (ship.api_slot_ex && ship.api_slot_ex > 0) {
        out[String(ship.api_slot_ex)] = ship.api_id
      }
    }
    return out
  },
  { memoizeOptions: { resultEqualityCheck: shallowNumberMapEqual } },
)

// equip.api_id -> -(airbaseIndex + 1) (negative).
const equipAirbaseMapSelector = createSelector(
  [(state: IState) => state.info?.airbase ?? EMPTY_AIRBASE],
  (airbase): Record<string, number> => {
    const out: Record<string, number> = {}
    for (let index = 0; index < airbase.length; index += 1) {
      const planes = airbase[index]?.api_plane_info ?? []
      for (const plane of planes) {
        if (plane && plane.api_slotid > 0) {
          out[String(plane.api_slotid)] = -(index + 1)
        }
      }
    }
    return out
  },
  { memoizeOptions: { resultEqualityCheck: shallowNumberMapEqual } },
)

// Ship owner summary lookup keyed by ship api_id.
// Replaces unbounded per-id lodash.memoize selector factories and stays
// reference-equal across non-identity updates like cond/HP/fuel ticks.
export const shipSummaryMapSelector = createSelector(
  [shipsSelector, constSelector],
  (ships = {}, constState): Record<number, ShipSummary> => {
    const $ships = constState?.$ships ?? {}
    const out: Record<number, ShipSummary> = {}
    for (const ship of Object.values(ships)) {
      if (!ship) continue
      const master = $ships[String(ship.api_ship_id ?? -1)]
      out[ship.api_id] = {
        level: ship.api_lv ?? 0,
        name: master?.api_name ?? '',
      }
    }
    return out
  },
  { memoizeOptions: { resultEqualityCheck: shallowShipSummaryMapEqual } },
)

export const airbaseSummaryListSelector = createSelector(
  [
    (state: IState) => state.info?.airbase ?? EMPTY_AIRBASE,
    (state: IState) => state.const?.$mapareas,
  ],
  (airbase, mapareas): Array<AirbaseSummary | undefined> =>
    Array.from({ length: airbase.length }, (_, index) => {
      const squad = airbase[index]
      if (!squad) return undefined
      return {
        area:
          squad.api_area_id != null
            ? mapareas?.[String(squad.api_area_id)]?.api_name
            : undefined,
        name: squad.api_name ?? '',
      }
    }),
  { memoizeOptions: { resultEqualityCheck: shallowAirbaseSummaryListEqual } },
)

interface OwnedEquipWithOwner extends APISlotItem {
  shipId: number
}

const equipsWithOwnerSelector = createSelector(
  [equipsSelector, equipShipMapSelector, equipAirbaseMapSelector],
  (
    equips = EMPTY_OWNED_EQUIPS,
    equipShipMap,
    equipAirbaseMap,
  ): OwnedEquipWithOwner[] => {
    const out: OwnedEquipWithOwner[] = []
    for (const equip of Object.values(equips)) {
      if (!equip) continue
      const idKey = String(equip.api_id)
      out.push({
        ...equip,
        shipId: equipShipMap[idKey] ?? equipAirbaseMap[idKey] ?? 0,
      })
    }
    return out
  },
)

export const lockFilterSelector = createSelector(
  [(state: IState) => getConfigValue<number>(state, 'plugin.ItemInfo.lock', 7)],
  (raw): LockFilter => {
    const parsed = int2BoolArray(raw)
    const allowLocked = Boolean(parsed[0] ?? true)
    const allowUnlocked = Boolean(parsed[1] ?? true)
    // Legacy versions allowed unchecking both boxes (lock = 4), which has no
    // representation in the exclusive Locked/Unlocked toggle UI. Normalize to
    // showing both so button state always matches visible results.
    if (!allowLocked && !allowUnlocked) {
      return [true, true]
    }
    return [allowLocked, allowUnlocked]
  },
)

export const hideCheckboxHintSelector = (state: IState): boolean =>
  Boolean(
    getConfigValue<boolean>(state, 'plugin.ItemInfo.hideCheckboxHint', false),
  )

export const filteredEquipsSelector = createSelector(
  [equipsWithOwnerSelector, lockFilterSelector],
  (equips, lock): OwnedEquipWithOwner[] => {
    const allowLocked = lock[0]
    const allowUnlocked = lock[1]
    const result: OwnedEquipWithOwner[] = []
    for (const equip of equips) {
      const isLocked = Boolean(equip.api_locked)
      if ((isLocked && allowLocked) || (!isLocked && allowUnlocked)) {
        result.push(equip)
      }
    }
    return result
  },
)

export const expectedTypeLengthSelector = createSelector(
  [iconEquipMapSelector],
  (iconEquipMap): number => {
    let maxId = -1
    for (const key of Object.keys(iconEquipMap)) {
      const id = Number(key)
      if (Number.isFinite(id) && id > maxId) maxId = id
    }
    return maxId + 1
  },
)

// Reads `config.plugin.ItemInfo.typeV2`, falling back to legacy bitmask
// `config.plugin.ItemInfo.type`. When the icon id range grows, preserves
// existing boolean entries and defaults newly added entries to `true`.
export const typeFilterSelector = createSelector(
  [
    expectedTypeLengthSelector,
    (state: IState) =>
      getConfigValue<boolean[] | undefined>(
        state,
        'plugin.ItemInfo.typeV2',
        undefined,
      ),
    (state: IState) =>
      getConfigValue<number | undefined>(
        state,
        'plugin.ItemInfo.type',
        undefined,
      ),
  ],
  (expectedLength, typeV2, legacyType): boolean[] => {
    if (expectedLength === 0) return []

    const raw = Array.isArray(typeV2)
      ? typeV2
      : typeof legacyType === 'number'
        ? int2BoolArray(legacyType)
        : undefined

    if (!raw || raw.length === 0) {
      return Array.from({ length: expectedLength }, () => true)
    }

    if (raw.length === expectedLength) {
      return raw.map(Boolean)
    }

    return Array.from({ length: expectedLength }, (_, index) =>
      index < raw.length ? Boolean(raw[index]) : true,
    )
  },
)

// Builds rows only for owned master equipment ids instead of allocating ~200
// empty rows for unowned `$equips` entries on every inventory update.
export const ownedRowsSelector = createSelector(
  [constSelector, filteredEquipsSelector],
  (constState, filteredEquips): EquipmentRow[] => {
    const $equips = constState?.$equips ?? EMPTY_EQUIPS
    const equipsByMasterId = new Map<number, OwnedEquipWithOwner[]>()
    for (const equip of filteredEquips) {
      let bucket = equipsByMasterId.get(equip.api_slotitem_id)
      if (!bucket) {
        bucket = []
        equipsByMasterId.set(equip.api_slotitem_id, bucket)
      }
      bucket.push(equip)
    }

    const rows: EquipmentRow[] = []
    for (const [masterId, equips] of equipsByMasterId.entries()) {
      const $equip = $equips[String(masterId)]
      if (!$equip || equips.length === 0) continue

      let hasAlv = false
      let hasLevel = false
      let active = 0
      let maxLevel = 0
      let maxAlv = 0

      const lvCount: Record<number, number> = {}
      const lvShip: Record<number, Record<number, number>> = {}
      const lvFree: Record<number, number> = {}

      for (const equip of equips) {
        if (typeof equip.api_alv === 'number') hasAlv = true
        const level = equip.api_level ?? 0
        const alv = equip.api_alv ?? 0
        if (typeof equip.api_level === 'number' && level > 0) hasLevel = true
        if (level > maxLevel) maxLevel = level
        if (alv > maxAlv) maxAlv = alv
        if (equip.shipId !== 0) active += 1

        const key = getLevelKey(alv, level)
        lvCount[key] = (lvCount[key] ?? 0) + 1

        if (equip.shipId === 0) {
          lvFree[key] = (lvFree[key] ?? 0) + 1
        } else {
          let owners = lvShip[key]
          if (!owners) {
            owners = {}
            lvShip[key] = owners
          }
          owners[equip.shipId] = (owners[equip.shipId] ?? 0) + 1
        }
      }

      const total = equips.length
      rows.push({
        ...$equip,
        iconId: $equip.api_type[3],
        typeId: $equip.api_type[2],
        hasAlv,
        hasLevel,
        total,
        active,
        free: total - active,
        lvCount,
        lvShip,
        lvFree,
        maxLevel,
        maxAlv,
      })
    }

    return rows
  },
)

// Retained alias for existing callers and tests.
export const rowsSelector = ownedRowsSelector

export const equipTypeOptionsSelector = createSelector(
  [constSelector, iconEquipMapSelector, ownedRowsSelector],
  (constState, iconEquipMap, ownedRows): EquipmentTypeOption[] => {
    const $equips = constState?.$equips ?? EMPTY_EQUIPS
    const $equipTypes = constState?.$equipTypes ?? {}
    const rowsByIcon = new Map<number, EquipmentRow[]>()
    for (const row of ownedRows) {
      let bucket = rowsByIcon.get(row.iconId)
      if (!bucket) {
        bucket = []
        rowsByIcon.set(row.iconId, bucket)
      }
      bucket.push(row)
    }

    return Object.keys(iconEquipMap)
      .map(Number)
      .filter(Number.isFinite)
      .sort((a, b) => a - b)
      .map((iconId): EquipmentTypeOption => {
        const equipIds = iconEquipMap[String(iconId)] ?? []
        const typeIdCounts = new Map<number, number>()
        for (const id of equipIds) {
          const equip = $equips[String(id)]
          if (!equip) continue
          const typeId = equip.api_type[2]
          typeIdCounts.set(typeId, (typeIdCounts.get(typeId) ?? 0) + 1)
        }
        const sortedTypeNames = Array.from(typeIdCounts.entries())
          .sort((a, b) => b[1] - a[1] || a[0] - b[0])
          .map(([typeId]) => $equipTypes[String(typeId)]?.api_name)
          .filter((name): name is string => Boolean(name))

        const iconRows = rowsByIcon.get(iconId) ?? []
        let ownedTypes = 0
        let ownedItems = 0
        for (const row of iconRows) {
          if (row.total > 0) {
            ownedTypes += 1
            ownedItems += row.total
          }
        }

        return {
          iconId,
          label: sortedTypeNames[0] ?? `#${iconId}`,
          typeNames: sortedTypeNames,
          ownedTypes,
          ownedItems,
        }
      })
  },
)

const collatorCache = new Map<string, Intl.Collator>()

const getCollator = (locale?: string): Intl.Collator => {
  const key = locale ?? ''
  let collator = collatorCache.get(key)
  if (!collator) {
    collator = new Intl.Collator(locale || undefined)
    collatorCache.set(key, collator)
  }
  return collator
}

export const sortRows = (
  rows: readonly EquipmentRow[],
  sortKey: SortKey,
  sortDirection: SortDirection,
  getLocalizedName: (row: EquipmentRow) => string,
  locale?: string,
): EquipmentRow[] => {
  const dir = sortDirection === 'asc' ? 1 : -1

  if (sortKey === 'name') {
    const collator = getCollator(locale)
    return rows
      .map((row) => ({ row, name: getLocalizedName(row) }))
      .sort((a, b) => {
        const cmp = collator.compare(a.name, b.name)
        if (cmp !== 0) return cmp * dir
        return a.row.iconId - b.row.iconId || a.row.api_id - b.row.api_id
      })
      .map((entry) => entry.row)
  }

  return rows.slice().sort((a, b) => {
    let cmp = 0
    if (sortKey === 'total') {
      cmp = a.total - b.total
    } else if (sortKey === 'free') {
      cmp = a.free - b.free
    } else {
      return a.iconId - b.iconId || a.api_id - b.api_id
    }
    if (cmp !== 0) return cmp * dir
    return a.iconId - b.iconId || a.api_id - b.api_id
  })
}
