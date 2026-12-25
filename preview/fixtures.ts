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
