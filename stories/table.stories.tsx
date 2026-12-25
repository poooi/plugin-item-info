import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'

import { createEquipmentState } from '../preview/fixtures'
import { ItemInfoApp } from '../src/views'

const meta = {
  title: 'ItemInfo/Table',
  component: ItemInfoApp,
  parameters: {
    itemInfo: {
      dimensions: { width: 960, height: 640 },
      state: createEquipmentState(),
    },
  },
} satisfies Meta<typeof ItemInfoApp>

export default meta
type Story = StoryObj<typeof meta>

export const SortByNameTotalAndFree: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      await canvas.findByText('12.7cm Twin Gun Mount'),
    ).toBeTruthy()

    const totalHeader = canvas.getByRole('columnheader', { name: 'Total' })
    await userEvent.click(totalHeader)
    await expect(totalHeader.getAttribute('aria-sort')).toBe('descending')

    await waitFor(async () => {
      const firstRow = canvasElement.querySelector(
        '[data-index="0"]',
      ) as HTMLElement
      await expect(firstRow.getAttribute('data-equip-id')).toBe('2')
    })

    const freeHeader = canvas.getByRole('columnheader', { name: 'Free' })
    await userEvent.click(freeHeader)
    await expect(freeHeader.getAttribute('aria-sort')).toBe('descending')

    const nameHeader = canvas.getByRole('columnheader', { name: 'Name' })
    await userEvent.click(nameHeader)
    await expect(nameHeader.getAttribute('aria-sort')).toBe('ascending')
  },
}

export const EquipmentStatTooltipAndLbasStats: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(await canvas.findByText('Prototype Shuusui')).toBeTruthy()

    const lbasRow = canvasElement.querySelector(
      '[data-equip-id="351"]',
    ) as HTMLElement
    await expect(lbasRow.textContent).toContain('Anti-Bomber +2')
    await expect(lbasRow.textContent).toContain('Interception +9')

    const icon = lbasRow.querySelector('[data-slotitem="44"]') as HTMLElement
    await userEvent.hover(icon)
    const tooltip = await screen.findByText('試製秋水')
    await expect(tooltip).toBeTruthy()
  },
}

export const ProficiencyAndImprovementBucketsWithFreeChip: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(await canvas.findByText('Reppuu')).toBeTruthy()

    const reppuuRow = canvasElement.querySelector(
      '[data-equip-id="22"]',
    ) as HTMLElement
    const badges = Array.from(reppuuRow.querySelectorAll('[data-alv]')).map(
      (el) => Number(el.getAttribute('data-alv')),
    )
    // Sorted descending: alv 7 before alv 5.
    await expect(badges).toEqual([7, 5])

    const gunRow = canvasElement.querySelector(
      '[data-equip-id="2"]',
    ) as HTMLElement
    const freeChips = gunRow.querySelectorAll('[data-owner-type="free"]')
    await expect(freeChips.length).toBeGreaterThan(0)
  },
}

export const ShipAndAirbaseOwnerChips: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(await canvas.findByText('Prototype Shuusui')).toBeTruthy()

    const airbaseChip = canvasElement.querySelector(
      '[data-owner-type="airbase"]',
    ) as HTMLElement
    await expect(airbaseChip).toBeTruthy()
    await expect(airbaseChip.textContent).toContain('[Nansei Area]')
    await expect(airbaseChip.textContent).toContain('1st Air Corps')

    const shipChip = canvasElement.querySelector(
      '[data-owner-type="ship"]',
    ) as HTMLElement
    await expect(shipChip).toBeTruthy()
    await expect(shipChip.textContent).toContain('Lv.')
  },
}

export const LegacyBitmaskConfigMigration: Story = {
  parameters: {
    itemInfo: {
      state: createEquipmentState({
        pluginConfig: {
          // leading 1 + icon 0 (false) + icon 1 (true) => 0b101 = 5
          type: 5,
          // locked only: leading 1 + [true, false] => 0b110 = 6
          lock: 6,
        },
      }),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    // Legacy array only had length 2 (icon 0=false, 1=true), newer icon ids default to true.
    await expect(
      await canvas.findByText('12.7cm Twin Gun Mount'),
    ).toBeTruthy()
    await expect(canvas.getByText('Reppuu')).toBeTruthy()
  },
}
