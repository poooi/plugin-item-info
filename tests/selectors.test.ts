import { describe, expect, it, vi } from 'vitest'

vi.mock('views/utils/selectors', async () => {
  const { poiSelectors } = await import('./helpers/host')
  return poiSelectors
})

import {
  createEquipmentState,
  createFullKanColleState,
} from '../preview/fixtures'
import {
  airbaseSummaryListSelector,
  equipIconMapSelector,
  equipTypeOptionsSelector,
  hideCheckboxHintSelector,
  iconEquipMapSelector,
  lockFilterSelector,
  ownedRowsSelector,
  rowsSelector,
  shipSummaryMapSelector,
  sortRows,
  typeFilterSelector,
} from '../src/selectors'
import { getLevelKey } from '../src/utils'

describe('equipment selectors', () => {
  it('builds icon <-> equipment id maps', () => {
    const state = createEquipmentState()
    expect(equipIconMapSelector(state)['2']).toBe(1)
    expect(iconEquipMapSelector(state)['6']).toEqual([21, 22])
  })

  it('falls back from typeV2 to legacy bitmask and preserves values when icon range grows', () => {
    // 0b101 = 5 => [false, true]
    const legacyState = createEquipmentState({ pluginConfig: { type: 5 } })
    const filter = typeFilterSelector(legacyState)
    expect(filter[0]).toBe(false)
    expect(filter[1]).toBe(true)
    // Newer icon indices default to true
    expect(filter[6]).toBe(true)
    expect(filter[44]).toBe(true)
    expect(filter.length).toBe(45)
  })

  it('parses lock filter as a 2-tuple and normalizes legacy lock=4', () => {
    expect(lockFilterSelector(createEquipmentState())).toEqual([true, true])
    expect(
      lockFilterSelector(createEquipmentState({ pluginConfig: { lock: 6 } })),
    ).toEqual([true, false])
    expect(
      lockFilterSelector(createEquipmentState({ pluginConfig: { lock: 5 } })),
    ).toEqual([false, true])
    // Legacy [false, false] (lock=4) normalizes to [true, true]
    expect(
      lockFilterSelector(createEquipmentState({ pluginConfig: { lock: 4 } })),
    ).toEqual([true, true])
  })

  it('reads legacy hideCheckboxHint preference', () => {
    expect(hideCheckboxHintSelector(createEquipmentState())).toBe(false)
    expect(
      hideCheckboxHintSelector(
        createEquipmentState({ pluginConfig: { hideCheckboxHint: true } }),
      ),
    ).toBe(true)
  })

  it('attributes ship slots, ex-slots, airbase planes, and spare copies accurately', () => {
    const state = createEquipmentState()
    const rows = rowsSelector(state)
    const gun = rows.find((r) => r.api_id === 2)!
    expect(gun.total).toBe(6)
    expect(gun.active).toBe(4)
    expect(gun.free).toBe(2)
    expect(gun.hasLevel).toBe(true)
    expect(gun.hasAlv).toBe(false)

    // 12.7cm ★10 has 2 on Fubuki (id=1) and 1 spare copy (id=106).
    const keyMax = getLevelKey(0, 10)
    expect(gun.lvCount[keyMax]).toBe(3)
    expect(gun.lvShip[keyMax]).toEqual({ 1: 2 })
    expect(gun.lvFree[keyMax]).toBe(1)

    // Ex-slot radar (id=109 on ship 1) is counted as equipped.
    const radar = rows.find((r) => r.api_id === 28)!
    expect(radar.total).toBe(2)
    expect(radar.active).toBe(1)
    expect(radar.free).toBe(1)

    // LBAS fighter is attributed to airbase index 0 (owner id -1).
    const shuusui = rows.find((r) => r.api_id === 351)!
    expect(shuusui.total).toBe(2)
    expect(shuusui.active).toBe(2)
    expect(shuusui.free).toBe(0)
    expect(shuusui.lvShip[getLevelKey(7, 0)]).toEqual({ [-1]: 1 })
    expect(shuusui.lvShip[getLevelKey(4, 0)]).toEqual({ [-1]: 1 })

    // ownedRowsSelector excludes master equipment with zero owned copies.
    const owned = ownedRowsSelector(state)
    expect(owned.some((r) => r.api_id === 999)).toBe(false)
    expect(owned.every((r) => r.total > 0)).toBe(true)
  })

  it('builds equipment type options with owned counts', () => {
    const options = equipTypeOptionsSelector(createEquipmentState())
    const fighter = options.find((opt) => opt.iconId === 6)!
    expect(fighter.label).toBe('艦上戦闘機')
    expect(fighter.ownedTypes).toBe(2)
    expect(fighter.ownedItems).toBe(4)
    const empty = options.find((opt) => opt.iconId === 17)!
    expect(empty.ownedItems).toBe(0)
  })

  it('resolves ship and airbase summaries cleanly, including sparse airbase arrays', () => {
    const state = createEquipmentState()
    expect(shipSummaryMapSelector(state)[1]).toEqual({
      level: 99,
      name: '吹雪改二',
    })
    expect(airbaseSummaryListSelector(state)[0]).toEqual({
      area: '南西海域',
      name: '第一航空隊',
    })

    // Sparse airbase array (as produced by poi when baseId >= 2 is populated first)
    const sparse1: any[] = []
    sparse1[2] = { api_area_id: 2, api_rid: 3, api_name: '第三航空隊', api_plane_info: [] }
    const sparseState1 = { ...state, info: { ...state.info, airbase: sparse1 } }
    const res1 = airbaseSummaryListSelector(sparseState1)
    expect(res1.length).toBe(3)
    expect(res1[0]).toBeUndefined()
    expect(res1[1]).toBeUndefined()
    expect(res1[2]).toEqual({ area: '南西海域', name: '第三航空隊' })

    // Same-length new sparse array reference must remain reference-equal without throwing
    const sparse2: any[] = []
    sparse2[2] = { api_area_id: 2, api_rid: 3, api_name: '第三航空隊', api_plane_info: [] }
    const sparseState2 = { ...state, info: { ...state.info, airbase: sparse2 } }
    expect(airbaseSummaryListSelector(sparseState2)).toBe(res1)

    // Backfilling index 0 updates the summary cleanly
    const filled: any[] = []
    filled[0] = { api_area_id: 2, api_rid: 1, api_name: '第一航空隊', api_plane_info: [] }
    filled[2] = { api_area_id: 2, api_rid: 3, api_name: '第三航空隊', api_plane_info: [] }
    const filledState = { ...state, info: { ...state.info, airbase: filled } }
    const res3 = airbaseSummaryListSelector(filledState)
    expect(res3).not.toBe(res1)
    expect(res3[0]).toEqual({ area: '南西海域', name: '第一航空隊' })
    expect(res3[2]).toEqual({ area: '南西海域', name: '第三航空隊' })
  })

  it('does not assign aircraft proficiency to army ground units in full roster fixture', () => {
    const rows = rowsSelector(createFullKanColleState())
    const infantry = rows.find((r) => r.api_id === 496)
    const tank = rows.find((r) => r.api_id === 498)
    const nightZuiun = rows.find((r) => r.api_id === 490)
    expect(infantry?.total).toBeGreaterThan(0)
    expect(infantry?.hasAlv).toBe(false)
    expect(tank?.total).toBeGreaterThan(0)
    expect(tank?.hasAlv).toBe(false)
    expect(nightZuiun?.total).toBeGreaterThan(0)
    expect(nightZuiun?.hasAlv).toBe(true)
  })

  it('keeps selector references stable across non-equipment ship updates (cond/HP ticks)', () => {
    const state = createEquipmentState()
    const rowsBefore = rowsSelector(state)
    const ownedBefore = ownedRowsSelector(state)
    const shipsBefore = shipSummaryMapSelector(state)

    // Mutate ship morale and HP without changing slots, level, or master name.
    const nextState = {
      ...state,
      info: {
        ...state.info,
        ships: {
          ...state.info.ships,
          1: { ...state.info.ships[1], api_cond: 85, api_nowhp: 20 },
        },
      },
    }

    expect(rowsSelector(nextState)).toBe(rowsBefore)
    expect(ownedRowsSelector(nextState)).toBe(ownedBefore)
    expect(shipSummaryMapSelector(nextState)).toBe(shipsBefore)

    // Changing a ship level updates shipSummaryMapSelector while leaving equipment rows stable.
    const leveledState = {
      ...nextState,
      info: {
        ...nextState.info,
        ships: {
          ...nextState.info.ships,
          1: { ...nextState.info.ships[1], api_lv: 100 },
        },
      },
    }

    expect(shipSummaryMapSelector(leveledState)).not.toBe(shipsBefore)
    expect(shipSummaryMapSelector(leveledState)[1].level).toBe(100)
    expect(rowsSelector(leveledState)).toBe(rowsBefore)
  })

  it('sorts deterministically by default, name (with locale collator), total, and free', () => {
    const rows = ownedRowsSelector(createEquipmentState())
    const byTotalDesc = sortRows(rows, 'total', 'desc', (r) => r.api_name)
    expect(byTotalDesc[0].api_id).toBe(2)

    const byFreeDesc = sortRows(rows, 'free', 'desc', (r) => r.api_name)
    expect(byFreeDesc[0].free).toBeGreaterThanOrEqual(byFreeDesc[1].free)

    // Schwartzian transform calls getLocalizedName exactly once per row
    let calls = 0
    const byNameAsc = sortRows(
      rows,
      'name',
      'asc',
      (r) => {
        calls += 1
        return r.api_name
      },
      'ja-JP',
    )
    expect(calls).toBe(rows.length)
    expect(byNameAsc.length).toBe(rows.length)

    // Verify en-US collator sorting returns stable alphabetical order
    const byNameEn = sortRows(
      rows,
      'name',
      'asc',
      (r) => (r.api_id === 2 ? 'Alpha' : r.api_id === 9 ? 'Beta' : `Zeta ${r.api_id}`),
      'en-US',
    )
    expect(byNameEn[0].api_id).toBe(2)
    expect(byNameEn[1].api_id).toBe(9)
  })
})
