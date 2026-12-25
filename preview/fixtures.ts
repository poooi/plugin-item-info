import fullRosterData from './full-roster-data.json'

export interface FixtureStateOptions {
  pluginConfig?: Record<string, unknown>
}

export const createEmptyState = (): Record<string, any> => ({
  config: {},
  const: {
    $equipTypes: {},
    $equips: {},
    $mapareas: {},
    $ships: {},
  },
  info: {
    airbase: [],
    equips: {},
    ships: {},
  },
})

export const createEquipmentState = (
  options: FixtureStateOptions = {},
): Record<string, any> => ({
  config: options.pluginConfig
    ? { plugin: { ItemInfo: options.pluginConfig } }
    : {},
  const: {
    $equipTypes: {
      1: { api_id: 1, api_name: '小口径主砲' },
      2: { api_id: 2, api_name: '中口径主砲' },
      3: { api_id: 3, api_name: '大口径主砲' },
      5: { api_id: 5, api_name: '魚雷' },
      6: { api_id: 6, api_name: '艦上戦闘機' },
      12: { api_id: 12, api_name: '小型電探' },
      14: { api_id: 14, api_name: 'ソナー' },
      48: { api_id: 48, api_name: '局地戦闘機' },
    },
    $equips: {
      2: {
        api_id: 2,
        api_name: '12.7cm連装砲',
        api_type: [1, 1, 1, 1, 0],
        api_houg: 2,
        api_tyku: 2,
        api_leng: 1,
      },
      9: {
        api_id: 9,
        api_name: '46cm三連装砲',
        api_type: [1, 1, 3, 3, 0],
        api_houg: 26,
        api_tyku: 5,
        api_leng: 4,
      },
      21: {
        api_id: 21,
        api_name: '零式艦戦52型',
        api_type: [3, 5, 6, 6, 12],
        api_tyku: 6,
      },
      22: {
        api_id: 22,
        api_name: '烈風',
        api_type: [3, 5, 6, 6, 12],
        api_tyku: 10,
      },
      28: {
        api_id: 28,
        api_name: '22号対水上電探',
        api_type: [5, 8, 12, 11, 0],
        api_houm: 3,
        api_saku: 5,
      },
      47: {
        api_id: 47,
        api_name: '三式水中探信儀',
        api_type: [7, 10, 14, 18, 0],
        api_tais: 10,
        api_houm: 2,
      },
      58: {
        api_id: 58,
        api_name: '61cm五連装(酸素)魚雷',
        api_type: [2, 3, 5, 5, 0],
        api_raig: 12,
        api_houm: 1,
        api_leng: 1,
      },
      123: {
        api_id: 123,
        api_name: '20.3cm(3号)連装砲',
        api_type: [1, 1, 2, 2, 0],
        api_houg: 10,
        api_tyku: 4,
        api_leng: 2,
      },
      351: {
        api_id: 351,
        api_name: '試製秋水',
        api_type: [3, 21, 48, 44, 38],
        api_tyku: 15,
        api_houm: 2,
        api_houk: 9,
      },
      // Master equipment type with zero owned items to exercise empty-type filtering.
      999: {
        api_id: 999,
        api_name: 'Unused Radar Type',
        api_type: [5, 8, 12, 17, 0],
        api_saku: 1,
      },
    },
    $mapareas: {
      2: { api_id: 2, api_name: '南西海域' },
    },
    $ships: {
      426: { api_id: 426, api_name: '吹雪改二' },
      195: { api_id: 195, api_name: '綾波改二' },
      911: { api_id: 911, api_name: '大和改二' },
      594: { api_id: 594, api_name: '赤城改二' },
      119: { api_id: 119, api_name: '北上改二' },
    },
  },
  info: {
    ships: {
      1: {
        api_id: 1,
        api_ship_id: 426,
        api_lv: 99,
        api_slot: [101, 102, 108, -1, -1],
        api_slot_ex: 109,
      },
      2: {
        api_id: 2,
        api_ship_id: 195,
        api_lv: 132,
        api_slot: [103, 104, -1, -1, -1],
        api_slot_ex: -1,
      },
      3: {
        api_id: 3,
        api_ship_id: 911,
        api_lv: 175,
        api_slot: [201, 202, -1, -1, -1],
        api_slot_ex: -1,
      },
      4: {
        api_id: 4,
        api_ship_id: 594,
        api_lv: 140,
        api_slot: [301, 302, 303, -1, -1],
        api_slot_ex: -1,
      },
      5: {
        api_id: 5,
        api_ship_id: 119,
        api_lv: 120,
        api_slot: [401, 402, -1, -1, -1],
        api_slot_ex: -1,
      },
    },
    airbase: [
      {
        api_area_id: 2,
        api_rid: 1,
        api_name: '第一航空隊',
        api_plane_info: [
          { api_slotid: 501 },
          { api_slotid: 502 },
        ],
      },
    ],
    equips: {
      // 12.7cm Twin Gun Mount (mixed improved & unimproved, locked & unlocked)
      101: { api_id: 101, api_slotitem_id: 2, api_locked: 1, api_level: 10 },
      102: { api_id: 102, api_slotitem_id: 2, api_locked: 1, api_level: 10 },
      103: { api_id: 103, api_slotitem_id: 2, api_locked: 1, api_level: 6 },
      104: { api_id: 104, api_slotitem_id: 2, api_locked: 0, api_level: 0 },
      105: { api_id: 105, api_slotitem_id: 2, api_locked: 0, api_level: 0 },
      106: { api_id: 106, api_slotitem_id: 2, api_locked: 1, api_level: 10 },

      // Radar & sonar (including ex-slot)
      108: { api_id: 108, api_slotitem_id: 47, api_locked: 1, api_level: 4 },
      109: { api_id: 109, api_slotitem_id: 28, api_locked: 1, api_level: 8 },
      110: { api_id: 110, api_slotitem_id: 28, api_locked: 0, api_level: 0 },

      // 46cm Triple Gun Mount
      201: { api_id: 201, api_slotitem_id: 9, api_locked: 1, api_level: 10 },
      202: { api_id: 202, api_slotitem_id: 9, api_locked: 1, api_level: 7 },
      203: { api_id: 203, api_slotitem_id: 9, api_locked: 1, api_level: 0 },

      // 20.3cm No.3 (unequipped spare only)
      210: { api_id: 210, api_slotitem_id: 123, api_locked: 1, api_level: 9 },
      211: { api_id: 211, api_slotitem_id: 123, api_locked: 1, api_level: 4 },

      // Carrier Fighters (full proficiency spectrum 0..7)
      301: { api_id: 301, api_slotitem_id: 22, api_locked: 1, api_alv: 7, api_level: 10 },
      302: { api_id: 302, api_slotitem_id: 22, api_locked: 1, api_alv: 5, api_level: 0 },
      303: { api_id: 303, api_slotitem_id: 21, api_locked: 1, api_alv: 3, api_level: 6 },
      304: { api_id: 304, api_slotitem_id: 21, api_locked: 1, api_alv: 0, api_level: 0 },

      // Torpedoes
      401: { api_id: 401, api_slotitem_id: 58, api_locked: 1, api_level: 10 },
      402: { api_id: 402, api_slotitem_id: 58, api_locked: 1, api_level: 10 },
      403: { api_id: 403, api_slotitem_id: 58, api_locked: 1, api_level: 6 },

      // LBAS fighters (Interception / Anti-Bomber stats)
      501: { api_id: 501, api_slotitem_id: 351, api_locked: 1, api_alv: 7, api_level: 0 },
      502: { api_id: 502, api_slotitem_id: 351, api_locked: 1, api_alv: 4, api_level: 0 },
    },
  },
})

// Generates a dense 240-type roster to stress-test virtualization and scrolling.
export const createDenseEquipmentState = (count = 240) => {
  const base = createEquipmentState()
  const $equips: Record<string, any> = { ...base.const.$equips }
  const equips: Record<string, any> = { ...base.info.equips }
  let nextEquipId = 2000

  for (let i = 1; i <= count; i += 1) {
    const masterId = 1000 + i
    const iconId = ((i - 1) % 10) + 1
    $equips[masterId] = {
      api_id: masterId,
      api_name: `Equipment #${String(i).padStart(3, '0')}`,
      api_type: [1, 1, 1, iconId, 0],
      api_houg: i % 15,
      api_tyku: i % 9,
      api_raig: i % 7,
    }
    const copies = (i % 4) + 1
    for (let c = 0; c < copies; c += 1) {
      const id = nextEquipId++
      equips[id] = {
        api_id: id,
        api_slotitem_id: masterId,
        api_locked: c % 2 === 0 ? 1 : 0,
        api_level: c === 0 ? (i % 11) : 0,
        ...(iconId === 6 ? { api_alv: (i + c) % 8 } : {}),
      }
    }
  }

  return {
    ...base,
    const: { ...base.const, $equips },
    info: { ...base.info, equips },
  }
}

const AIRCRAFT_ICON_IDS = new Set([
  6, 7, 8, 9, 10, 21, 22, 33, 37, 38, 39, 40, 43, 44, 45, 46, 47, 48, 49, 50,
  51, 56,
])

// Deterministic PRNG (Mulberry32) so full-scale Storybook and browser tests are
// reproducible across runs.
const createSeededRandom = (seed: number) => {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Generates a realistic full-scale KanColle fleet roster backed by real
// equipment types, equipment entries, stats, and ships from wctf-db.
export const createFullKanColleState = (
  options: FixtureStateOptions = {},
): Record<string, any> => {
  const rand = createSeededRandom(20261225)
  const improvableSet = new Set<number>(fullRosterData.improvableIds)
  const $equips: Record<string, any> = fullRosterData.equips
  const $equipTypes: Record<string, any> = fullRosterData.equipTypes
  const $ships: Record<string, any> = fullRosterData.ships

  const allMasterEquips = Object.values($equips) as Array<{
    api_id: number
    api_name: string
    api_type: number[]
  }>
  const shipMasters = Object.values($ships) as Array<{
    api_id: number
    api_name: string
    api_slot_num: number
  }>

  // Keep ~340 distinct owned equipment types (including every icon ID at least
  // once so the 45+ type popover is richly populated), leaving ~180 unowned.
  const chosenByIcon = new Set<number>()
  const ownedMasters: typeof allMasterEquips = []
  const remaining: typeof allMasterEquips = []

  for (const equip of allMasterEquips) {
    const iconId = equip.api_type[3] ?? 0
    if (iconId > 0 && !chosenByIcon.has(iconId)) {
      chosenByIcon.add(iconId)
      ownedMasters.push(equip)
    } else {
      remaining.push(equip)
    }
  }

  for (const equip of remaining) {
    const isImprovable = improvableSet.has(equip.api_id)
    const keepProb = isImprovable ? 0.68 : 0.48
    if (rand() < keepProb && ownedMasters.length < 340) {
      ownedMasters.push(equip)
    }
  }

  const equips: Record<string, any> = {}
  const equipIdsByAircraft: number[] = []
  const equipIdsForShips: number[] = []
  let nextInstanceId = 1

  // Build ~1,400–1,600 owned equipment instances with tall multi-bucket rows
  // (guns, torpedoes, radars, and aircraft with many ★ levels & owners).
  ownedMasters.forEach((master, index) => {
    const iconId = master.api_type[3] ?? 0
    const isAircraft = AIRCRAFT_ICON_IDS.has(iconId)
    const isImprovable = improvableSet.has(master.api_id)
    const isHighVolume =
      (index < 24 && isImprovable) ||
      (index % 11 === 0 && (iconId === 1 || iconId === 2 || iconId === 3 || iconId === 5 || iconId === 6 || iconId === 11))

    let copies: number
    if (isHighVolume) {
      copies = 14 + Math.floor(rand() * 14) // 14–27 copies -> tall multi-owner rows
    } else if (isImprovable && rand() < 0.35) {
      copies = 5 + Math.floor(rand() * 6) // 5–10 copies
    } else {
      copies = 1 + Math.floor(rand() * 4) // 1–4 copies
    }

    const levelPool = isHighVolume
      ? [10, 9, 8, 7, 6, 4, 2, 1, 0]
      : isImprovable
        ? [10, 9, 7, 6, 4, 2, 0]
        : [0]

    for (let c = 0; c < copies; c += 1) {
      const id = nextInstanceId++
      let api_level = 0
      if (isImprovable) {
        if (isHighVolume) {
          api_level = levelPool[c % levelPool.length] ?? 0
        } else if (rand() < 0.55) {
          api_level = levelPool[Math.floor(rand() * levelPool.length)] ?? 0
        }
      }

      const api_locked = rand() < 0.85 ? 1 : 0
      const item: Record<string, any> = {
        api_id: id,
        api_slotitem_id: master.api_id,
        api_locked,
        api_level,
      }
      if (isAircraft) {
        item.api_alv = isHighVolume
          ? c % 8
          : rand() < 0.25
            ? 0
            : 1 + Math.floor(rand() * 7)
      }
      equips[id] = item
      if (isAircraft && (iconId === 38 || iconId === 44 || iconId === 47 || iconId === 48 || iconId === 49 || iconId === 6 || iconId === 7 || iconId === 8)) {
        equipIdsByAircraft.push(id)
      } else {
        equipIdsForShips.push(id)
      }
    }
  })

  // Shuffle helper so equipped items are spread across real ships naturally.
  const shuffle = <T,>(arr: T[]) => {
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1))
      const tmp = arr[i]!
      arr[i] = arr[j]!
      arr[j] = tmp
    }
  }
  shuffle(equipIdsByAircraft)
  shuffle(equipIdsForShips)

  // Reserve 12 planes for 3 airbase squadrons across 2 map areas.
  const airbasePlanes = equipIdsByAircraft.splice(0, 12)
  const airbase = [
    {
      api_area_id: 2,
      api_rid: 1,
      api_name: '第一航空隊',
      api_plane_info: airbasePlanes.slice(0, 4).map((api_slotid) => ({ api_slotid })),
    },
    {
      api_area_id: 2,
      api_rid: 2,
      api_name: '第二航空隊',
      api_plane_info: airbasePlanes.slice(4, 8).map((api_slotid) => ({ api_slotid })),
    },
    {
      api_area_id: 6,
      api_rid: 1,
      api_name: '第三航空隊',
      api_plane_info: airbasePlanes.slice(8, 12).map((api_slotid) => ({ api_slotid })),
    },
  ]

  // Assign remaining aircraft + ship equipment to ~160 owned ships.
  const shipPool = [...equipIdsForShips, ...equipIdsByAircraft]
  shuffle(shipPool)
  let poolCursor = 0
  const ships: Record<string, any> = {}
  const shipCount = Math.min(160, shipMasters.length)

  for (let i = 0; i < shipCount; i += 1) {
    const master = shipMasters[i]!
    const slotCount = Math.max(2, Math.min(5, master.api_slot_num))
    const api_slot = [-1, -1, -1, -1, -1]
    for (let s = 0; s < slotCount; s += 1) {
      if (poolCursor < shipPool.length && rand() < 0.88) {
        api_slot[s] = shipPool[poolCursor++]!
      }
    }
    const api_slot_ex =
      poolCursor < shipPool.length && rand() < 0.42
        ? shipPool[poolCursor++]!
        : -1
    const api_lv =
      i < 20
        ? 120 + Math.floor(rand() * 56) // 120–175
        : 30 + Math.floor(rand() * 90) // 30–119

    ships[i + 1] = {
      api_id: i + 1,
      api_ship_id: master.api_id,
      api_lv,
      api_slot,
      api_slot_ex,
    }
  }

  return {
    config: options.pluginConfig
      ? { plugin: { ItemInfo: options.pluginConfig } }
      : {},
    const: {
      $equipTypes,
      $equips,
      $mapareas: {
        2: { api_id: 2, api_name: '南西海域' },
        6: { api_id: 6, api_name: '中部海域' },
      },
      $ships,
    },
    info: {
      airbase,
      equips,
      ships,
    },
  }
}
