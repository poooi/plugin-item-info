import { Classes } from '@blueprintjs/core'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, waitFor, within } from 'storybook/test'

import {
  createDenseEquipmentState,
  createEmptyState,
  createEquipmentState,
  createFullKanColleState,
} from '../preview/fixtures'
import { getEnvironment } from '../preview/scenario'
import { ItemInfoApp } from '../src/views'

const meta = {
  title: 'ItemInfo/Overview',
  component: ItemInfoApp,
  parameters: {
    itemInfo: {
      dimensions: { width: 960, height: 640 },
    },
  },
} satisfies Meta<typeof ItemInfoApp>

export default meta
type Story = StoryObj<typeof meta>

export const DefaultDark: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      await canvas.findByText('12.7cm Twin Gun Mount'),
    ).toBeTruthy()
    await expect(document.body.classList.contains(Classes.DARK)).toBe(true)
    await expect(canvas.getByText('Reppuu')).toBeTruthy()
    await expect(canvas.getByText('Prototype Shuusui')).toBeTruthy()
  },
}

export const LightTheme: Story = {
  parameters: {
    itemInfo: {
      theme: 'light',
      state: createEquipmentState(),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      await canvas.findByText('12.7cm Twin Gun Mount'),
    ).toBeTruthy()
    await expect(document.body.classList.contains(Classes.DARK)).toBe(false)
  },
}

export const NarrowLayout: Story = {
  parameters: {
    itemInfo: {
      dimensions: { width: 480, height: 640 },
      state: createEquipmentState(),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      await canvas.findByText('12.7cm Twin Gun Mount'),
    ).toBeTruthy()
    const scroll = canvasElement.querySelector(
      '[data-equipment-scroll]',
    ) as HTMLElement
    await expect(scroll).toBeTruthy()
    await expect(scroll.scrollWidth).toBeLessThanOrEqual(
      scroll.clientWidth + 2,
    )
  },
}

export const WideLayout: Story = {
  parameters: {
    itemInfo: {
      dimensions: { width: 1200, height: 720 },
      state: createEquipmentState(),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(await canvas.findByText('46cm Triple Gun Mount')).toBeTruthy()
    await expect(
      canvas.getByRole('toolbar').getBoundingClientRect().width,
    ).toBeGreaterThanOrEqual(1100)
  },
}

export const DenseRosterScroll: Story = {
  parameters: {
    itemInfo: {
      dimensions: { width: 960, height: 640 },
      state: createDenseEquipmentState(240),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(await canvas.findByText('12.7cm Twin Gun Mount')).toBeTruthy()
    const scroll = canvasElement.querySelector(
      '[data-equipment-scroll]',
    ) as HTMLElement
    await expect(scroll.scrollHeight).toBeGreaterThan(scroll.clientHeight)

    const initialCount = canvasElement.querySelectorAll('[data-equip-id]').length
    await expect(initialCount).toBeLessThan(100)

    scroll.scrollTop = scroll.scrollHeight
    scroll.dispatchEvent(new Event('scroll'))
    await waitFor(async () => {
      const ids = Array.from(
        canvasElement.querySelectorAll('[data-equip-id]'),
      ).map((el) => Number(el.getAttribute('data-equip-id')))
      await expect(ids.some((id) => id >= 1200)).toBe(true)
    })
  },
}

export const EmptyData: Story = {
  parameters: {
    itemInfo: {
      state: createEmptyState(),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      await canvas.findByText('No equipment data loaded yet'),
    ).toBeTruthy()
  },
}

export const LocalizedChinese: Story = {
  parameters: {
    itemInfo: {
      language: 'zh-CN',
      state: createEquipmentState(),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(await canvas.findByText('12.7cm连装炮')).toBeTruthy()
    await expect(canvas.getByText('类型')).toBeTruthy()
    await expect(canvas.getByText('装备名称')).toBeTruthy()
  },
}

export const LocalizedJapanese: Story = {
  parameters: {
    itemInfo: {
      language: 'ja-JP',
      state: createEquipmentState(),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(await canvas.findByText('12.7cm連装砲')).toBeTruthy()
    await expect(canvas.getByText('種別')).toBeTruthy()
    await expect(canvas.getByText('装備名')).toBeTruthy()
  },
}

export const LocalizedKorean: Story = {
  parameters: {
    itemInfo: {
      language: 'ko-KR',
      state: createEquipmentState(),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(await canvas.findByText('12.7cm 연장포')).toBeTruthy()
    await expect(canvas.getByText('종류')).toBeTruthy()
    await expect(canvas.getByText('장비명')).toBeTruthy()
  },
}

export const HostLiveUpdate: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      await canvas.findByText('12.7cm Twin Gun Mount'),
    ).toBeTruthy()
    const env = getEnvironment()
    const nextState = structuredClone(env.store.getState()) as Record<
      string,
      any
    >
    nextState.info.equips[9999] = {
      api_id: 9999,
      api_slotitem_id: 9,
      api_locked: 1,
      api_level: 10,
    }
    env.store.dispatch({ type: 'TEST/REPLACE', state: nextState })

    await waitFor(async () => {
      const row = canvasElement.querySelector('[data-equip-id="9"]')
      await expect(row?.textContent).toContain('4')
    })
  },
}

export const HostLiveOwnerRedistribution: Story = {
  parameters: {
    itemInfo: {
      dimensions: { width: 640, height: 640 },
      state: (() => {
        const state = createEquipmentState()
        // Add 12 ships so we can spread the same 12 copies of equip #2
        // across 1 ship (compact row) vs 12 ships (tall wrapped row) with
        // identical api_id, total, and lvCount keys.
        const $ships: Record<string, any> = { ...state.const.$ships }
        const ships: Record<string, any> = {}
        const equips: Record<string, any> = {}
        for (let i = 1; i <= 12; i += 1) {
          const sid = 100 + i
          $ships[sid] = { api_id: sid, api_name: `Ship ${i}` }
          ships[i] = {
            api_id: i,
            api_ship_id: sid,
            api_lv: 80 + i,
            api_slot: [-1, -1, -1, -1, -1],
            api_slot_ex: -1,
          }
          equips[i] = { api_id: i, api_slotitem_id: 2, api_locked: 1, api_level: 10 }
        }
        // Initially put 6 copies on ship 1 and leave 6 free -> 2 compact chips
        ships[1].api_slot = [1, 2, 3, 4, 5]
        ships[1].api_slot_ex = 6
        // Next rows (#9, #28) stay below #2 to verify zero overlap after height changes
        equips[500] = { api_id: 500, api_slotitem_id: 9, api_locked: 1, api_level: 0 }
        equips[501] = { api_id: 501, api_slotitem_id: 28, api_locked: 1, api_level: 0 }
        return {
          ...state,
          const: { ...state.const, $ships },
          info: { ...state.info, airbase: [], ships, equips },
        }
      })(),
    },
  },
  play: async ({ canvasElement }) => {
    const env = getEnvironment()
    const getRow = (id: number) =>
      canvasElement.querySelector(`[data-equip-id="${id}"]`) as HTMLElement

    await waitFor(async () => {
      await expect(getRow(2)).toBeTruthy()
      await expect(getRow(9)).toBeTruthy()
    })
    const initialHeight = getRow(2).getBoundingClientRect().height
    await assertRowGeometry(canvasElement)

    // Spread the exact same 12 copies across 12 ships (same total=12, same 1 bucket)
    const spreadState = structuredClone(env.store.getState()) as Record<string, any>
    for (let i = 1; i <= 12; i += 1) {
      spreadState.info.ships[i].api_slot = [i, -1, -1, -1, -1]
      spreadState.info.ships[i].api_slot_ex = -1
    }
    env.store.dispatch({ type: 'TEST/REPLACE', state: spreadState })

    await waitFor(async () => {
      await expect(getRow(2).getBoundingClientRect().height).toBeGreaterThan(
        initialHeight + 20,
      )
    })
    await assertRowGeometry(canvasElement)

    // Collapse back to 1 owner chip -> height shrinks cleanly with zero gap
    const collapsedState = structuredClone(spreadState) as Record<string, any>
    for (let i = 1; i <= 12; i += 1) {
      collapsedState.info.ships[i].api_slot = [-1, -1, -1, -1, -1]
      collapsedState.info.ships[i].api_slot_ex = -1
    }
    collapsedState.info.ships[1].api_slot = [1, 2, 3, 4, 5]
    collapsedState.info.ships[1].api_slot_ex = 6
    env.store.dispatch({ type: 'TEST/REPLACE', state: collapsedState })

    await waitFor(async () => {
      await expect(getRow(2).getBoundingClientRect().height).toBeLessThanOrEqual(
        initialHeight + 2,
      )
    })
    await assertRowGeometry(canvasElement)
  },
}

const assertRowGeometry = async (canvasElement: HTMLElement) => {
  await waitFor(async () => {
    const renderedRows = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('[data-equip-id]'),
    ).sort(
      (a, b) =>
        Number(a.getAttribute('data-index')) -
        Number(b.getAttribute('data-index')),
    )
    await expect(renderedRows.length).toBeGreaterThan(2)
    for (let i = 0; i < renderedRows.length - 1; i += 1) {
      const currentRect = renderedRows[i]!.getBoundingClientRect()
      const nextRect = renderedRows[i + 1]!.getBoundingClientRect()
      const gap = nextRect.top - currentRect.bottom
      await expect(gap).toBeGreaterThanOrEqual(-0.5)
      await expect(gap).toBeLessThanOrEqual(2)
    }
  })
}

export const FullRosterRealData: Story = {
  parameters: {
    itemInfo: {
      dimensions: { width: 960, height: 640 },
      state: createFullKanColleState(),
    },
  },
  play: async ({ canvasElement }) => {
    await waitFor(async () => {
      await expect(
        canvasElement.querySelectorAll('[data-equip-id]').length,
      ).toBeGreaterThan(3)
    })
    await assertRowGeometry(canvasElement)
  },
}

export const FullRosterLightTheme: Story = {
  parameters: {
    itemInfo: {
      dimensions: { width: 960, height: 640 },
      theme: 'light',
      state: createFullKanColleState(),
    },
  },
  play: async ({ canvasElement }) => {
    await expect(document.body.classList.contains(Classes.DARK)).toBe(false)
    await assertRowGeometry(canvasElement)
  },
}

export const FullRosterChinese: Story = {
  parameters: {
    itemInfo: {
      dimensions: { width: 960, height: 640 },
      language: 'zh-CN',
      state: createFullKanColleState(),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(await canvas.findByText('类型')).toBeTruthy()
    await expect(canvas.getByText('装备名称')).toBeTruthy()
    // Verify real wctf-db zh-CN equipment name translation rendered
    await expect(
      canvasElement.textContent?.includes('连装炮') ||
        canvasElement.textContent?.includes('三连装炮'),
    ).toBe(true)
    await assertRowGeometry(canvasElement)
  },
}

export const FullRosterNarrow: Story = {
  parameters: {
    itemInfo: {
      dimensions: { width: 480, height: 640 },
      state: createFullKanColleState(),
    },
  },
  play: async ({ canvasElement }) => {
    await waitFor(async () => {
      const scroll = canvasElement.querySelector(
        '[data-equipment-scroll]',
      ) as HTMLElement | null
      await expect(scroll).toBeTruthy()
      await expect(scroll!.scrollWidth).toBeLessThanOrEqual(
        scroll!.clientWidth + 2,
      )
    })
    await assertRowGeometry(canvasElement)
  },
}
