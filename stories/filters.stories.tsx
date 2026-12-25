import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'

import {
  createEquipmentState,
  createFullKanColleState,
} from '../preview/fixtures'
import { getEnvironment } from '../preview/scenario'
import { ItemInfoApp } from '../src/views'

const meta = {
  title: 'ItemInfo/Filters',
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

export const TypePopoverToggleAndExclusiveRightClick: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(await canvas.findByText('Reppuu')).toBeTruthy()

    const typesButton = canvas.getByRole('button', { name: 'Types' })
    const initialButtonWidth = typesButton.getBoundingClientRect().width
    await userEvent.click(typesButton)
    const panel = await screen.findByText('Filter Setting')
    const panelRoot = panel.closest('[data-type-filter-panel]') as HTMLElement
    await expect(panelRoot).toBeTruthy()
    // Wait for Blueprint's popover enter transition (scale transform) to settle
    // before capturing the baseline position.
    let initialPopoverLeft = 0
    await waitFor(async () => {
      const container = panelRoot.closest(
        '.bp6-popover-transition-container',
      ) as HTMLElement | null
      if (container) {
        await expect(getComputedStyle(container).opacity).toBe('1')
      }
      const popoverEl = panelRoot.closest('.bp6-popover') as HTMLElement | null
      if (popoverEl) {
        const transform = getComputedStyle(popoverEl).transform
        await expect(transform === 'none' || transform === 'matrix(1, 0, 0, 1, 0, 0)').toBe(true)
      }
      initialPopoverLeft = panelRoot.getBoundingClientRect().left
    })

    // Right-click Carrier Fighter (iconId 6) to select exclusively.
    const fighterCard = panelRoot.querySelector(
      '[data-type-icon-id="6"]',
    ) as HTMLElement
    await expect(fighterCard).toBeTruthy()
    await userEvent.pointer({ keys: '[MouseRight]', target: fighterCard })

    await waitFor(async () => {
      await expect(canvas.getByText('Reppuu')).toBeTruthy()
      await expect(canvas.queryByText('46cm Triple Gun Mount')).toBeNull()
    })

    // Trigger button width and open popover left edge must stay stable!
    const modifiedButton = canvas.getByRole('button', {
      name: 'Types · Modified',
    })
    await expect(
      Math.abs(modifiedButton.getBoundingClientRect().width - initialButtonWidth),
    ).toBeLessThanOrEqual(1)
    await expect(
      Math.abs(panelRoot.getBoundingClientRect().left - initialPopoverLeft),
    ).toBeLessThanOrEqual(1)

    // Toggle Small Caliber Main Gun (iconId 1) back on.
    const smallGunCard = panelRoot.querySelector(
      '[data-type-icon-id="1"]',
    ) as HTMLElement
    await userEvent.click(smallGunCard)
    await waitFor(async () => {
      await expect(canvas.getByText('12.7cm Twin Gun Mount')).toBeTruthy()
    })
  },
}

export const SelectAllAndDeselectAll: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(await canvas.findByText('Reppuu')).toBeTruthy()

    await userEvent.click(canvas.getByRole('button', { name: 'Types' }))
    await userEvent.click(
      await screen.findByRole('button', { name: 'Deselect All' }),
    )
    await waitFor(async () => {
      await expect(
        canvas.getByText('No equipment matches the current filters'),
      ).toBeTruthy()
    })

    await userEvent.click(
      await screen.findByRole('button', { name: 'Select All' }),
    )
    await waitFor(async () => {
      await expect(canvas.getByText('Reppuu')).toBeTruthy()
      await expect(canvas.getByText('46cm Triple Gun Mount')).toBeTruthy()
    })
  },
}

export const LockUnlockFilterPersistence: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      await canvas.findByText('12.7cm Twin Gun Mount'),
    ).toBeTruthy()

    const lockedBtn = canvas.getByRole('button', { name: 'Locked' })
    const unlockedBtn = canvas.getByRole('button', { name: 'Unlocked' })

    // Neither active by default (shows both locked and unlocked).
    await expect(lockedBtn.getAttribute('aria-pressed')).toBe('false')
    await expect(unlockedBtn.getAttribute('aria-pressed')).toBe('false')

    // Click Locked -> shows locked-only items (Reppuu is locked).
    await userEvent.click(lockedBtn)
    await waitFor(async () => {
      await expect(lockedBtn.getAttribute('aria-pressed')).toBe('true')
      await expect(unlockedBtn.getAttribute('aria-pressed')).toBe('false')
      await expect(canvas.getByText('Reppuu')).toBeTruthy()
      const gunRow = canvasElement.querySelector('[data-equip-id="2"]')
      await expect(gunRow?.textContent).toContain('4')
    })

    // Click Unlocked -> switches to unlocked-only items (Reppuu hidden, 12.7cm shows 2).
    await userEvent.click(unlockedBtn)
    await waitFor(async () => {
      await expect(lockedBtn.getAttribute('aria-pressed')).toBe('false')
      await expect(unlockedBtn.getAttribute('aria-pressed')).toBe('true')
      await expect(canvas.queryByText('Reppuu')).toBeNull()
      const gunRow = canvasElement.querySelector('[data-equip-id="2"]')
      await expect(gunRow?.textContent).toContain('2')
    })

    // Click Unlocked again -> clears filter back to showing all (23 items).
    await userEvent.click(unlockedBtn)
    await waitFor(async () => {
      await expect(lockedBtn.getAttribute('aria-pressed')).toBe('false')
      await expect(unlockedBtn.getAttribute('aria-pressed')).toBe('false')
      await expect(canvas.getByText('Reppuu')).toBeTruthy()
      const gunRow = canvasElement.querySelector('[data-equip-id="2"]')
      await expect(gunRow?.textContent).toContain('6')
    })

    // Verify rendered rows never overlap after toggling filters.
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
        const currentRect = renderedRows[i].getBoundingClientRect()
        const nextRect = renderedRows[i + 1].getBoundingClientRect()
        await expect(currentRect.bottom).toBeLessThanOrEqual(nextRect.top + 1)
      }
    })

    const calls = getEnvironment().configCalls
    await expect(calls.some(([key]) => key === 'plugin.ItemInfo.lock')).toBe(
      true,
    )
  },
}

export const UsageAndImprovedFilters: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      await canvas.findByText('20.3cm (No.3) Twin Gun Mount'),
    ).toBeTruthy()

    const freeBtn = canvas.getByRole('button', { name: 'Free' })
    const improvedBtn = canvas.getByRole('button', { name: '★+ Improved' })

    // Free only hides items with zero spare copies (like Reppuu & Prototype Shuusui).
    await userEvent.click(freeBtn)
    await waitFor(async () => {
      await expect(freeBtn.getAttribute('aria-pressed')).toBe('true')
      await expect(canvas.queryByText('Prototype Shuusui')).toBeNull()
      await expect(canvas.getByText('20.3cm (No.3) Twin Gun Mount')).toBeTruthy()
    })

    // Clicking Free again clears the usage filter.
    await userEvent.click(freeBtn)
    await waitFor(async () => {
      await expect(freeBtn.getAttribute('aria-pressed')).toBe('false')
      await expect(canvas.getByText('Prototype Shuusui')).toBeTruthy()
    })

    // Improved only shows items with at least one improved copy.
    await userEvent.click(improvedBtn)
    await waitFor(async () => {
      await expect(improvedBtn.getAttribute('aria-pressed')).toBe('true')
      await expect(canvas.queryByText('Prototype Shuusui')).toBeNull()
      await expect(canvas.getByText('46cm Triple Gun Mount')).toBeTruthy()
    })
  },
}

export const SearchPlainLocalizedRomajiAndRegex: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = await canvas.findByRole('textbox', {
      name: 'Search name, romaji, or /regex/',
    })

    // English localized name
    await userEvent.type(input, 'Shuusui')
    await waitFor(async () => {
      await expect(canvas.getByText('Prototype Shuusui')).toBeTruthy()
      await expect(canvas.queryByText('Reppuu')).toBeNull()
    })

    // Regex search
    await userEvent.clear(input)
    await userEvent.type(input, '/^46cm/')
    await waitFor(async () => {
      await expect(canvas.getByText('46cm Triple Gun Mount')).toBeTruthy()
      await expect(canvas.queryByText('Prototype Shuusui')).toBeNull()
    })

    // Invalid regex must not throw or emit console warnings.
    await userEvent.clear(input)
    await userEvent.type(input, '/[[invalid/')
    await waitFor(async () => {
      await expect(
        canvas.getByText('No equipment matches the current filters'),
      ).toBeTruthy()
    })
  },
}

export const ResetRestoresDefaults: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = await canvas.findByRole('textbox', {
      name: 'Search name, romaji, or /regex/',
    })
    await userEvent.type(input, 'Reppuu')
    await waitFor(async () => {
      await expect(canvas.queryByText('46cm Triple Gun Mount')).toBeNull()
    })

    await userEvent.click(
      canvas.getByRole('button', { name: 'Reset filters' }),
    )
    await waitFor(async () => {
      await expect(canvas.getByText('46cm Triple Gun Mount')).toBeTruthy()
      await expect(canvas.getByText('Reppuu')).toBeTruthy()
    })
  },
}

const nextFrame = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve())
  })

const checkRowGeometryOnce = async (
  canvasElement: HTMLElement,
  options?: { expectAtTop?: boolean; expectAtBottom?: boolean },
) => {
  const scroll = canvasElement.querySelector(
    '[data-equipment-scroll]',
  ) as HTMLElement | null
  await expect(scroll).toBeTruthy()
  const renderedRows = Array.from(
    canvasElement.querySelectorAll<HTMLElement>('[data-equip-id]'),
  ).sort(
    (a, b) =>
      Number(a.getAttribute('data-index')) -
      Number(b.getAttribute('data-index')),
  )
  await expect(renderedRows.length).toBeGreaterThan(1)

  // Verify contiguous indices (no missing virtual row inside range)
  for (let i = 0; i < renderedRows.length - 1; i += 1) {
    const idxA = Number(renderedRows[i]!.getAttribute('data-index'))
    const idxB = Number(renderedRows[i + 1]!.getAttribute('data-index'))
    await expect(idxB).toBe(idxA + 1)

    const currentRect = renderedRows[i]!.getBoundingClientRect()
    const nextRect = renderedRows[i + 1]!.getBoundingClientRect()
    const gap = nextRect.top - currentRect.bottom
    await expect(gap).toBeGreaterThanOrEqual(-0.5)
    await expect(gap).toBeLessThanOrEqual(2)
  }

  // Verify viewport coverage so shifted rows leaving blank voids fail
  const tableEl = canvasElement.querySelector('[role="table"]')
  const headerEl = canvasElement.querySelector(
    '[role="row"][aria-rowindex="1"]',
  )
  const rowCountAttr = Number(tableEl?.getAttribute('aria-rowcount') ?? '0')
  const dataCount = Math.max(0, rowCountAttr - 1)
  const scrollRect = scroll!.getBoundingClientRect()
  const headerBottom = headerEl
    ? headerEl.getBoundingClientRect().bottom
    : scrollRect.top
  const firstIdx = Number(renderedRows[0]!.getAttribute('data-index'))
  const lastIdx = Number(
    renderedRows[renderedRows.length - 1]!.getAttribute('data-index'),
  )
  const firstRect = renderedRows[0]!.getBoundingClientRect()
  const lastRect = renderedRows[renderedRows.length - 1]!.getBoundingClientRect()

  if (options?.expectAtTop) {
    await expect(firstIdx).toBe(0)
    await expect(scroll!.scrollTop).toBe(0)
    await expect(Math.abs(firstRect.top - headerBottom)).toBeLessThanOrEqual(2)
  } else if (firstIdx > 0) {
    await expect(firstRect.top).toBeLessThanOrEqual(headerBottom + 2)
  }

  if (options?.expectAtBottom) {
    await expect(lastIdx).toBe(dataCount - 1)
    await expect(lastRect.top).toBeLessThan(scrollRect.bottom)
    await expect(lastRect.bottom).toBeGreaterThanOrEqual(scrollRect.bottom - 2)
    await expect(lastRect.bottom).toBeLessThanOrEqual(scrollRect.bottom + 2)
  } else if (lastIdx < dataCount - 1) {
    await expect(lastRect.bottom).toBeGreaterThanOrEqual(scrollRect.bottom - 2)
  }
}

const waitForZeroOverlapAndGaps = async (
  canvasElement: HTMLElement,
  options?: { expectAtTop?: boolean; expectAtBottom?: boolean },
) => {
  await waitFor(async () => {
    await nextFrame()
    await checkRowGeometryOnce(canvasElement, options)
    await nextFrame()
    await checkRowGeometryOnce(canvasElement, options)
  })
}

export const FullRosterImprovedAndFilterLayoutIntegrity: Story = {
  parameters: {
    itemInfo: {
      dimensions: { width: 960, height: 640 },
      state: createFullKanColleState(),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const getScroll = () =>
      canvasElement.querySelector('[data-equipment-scroll]') as HTMLElement

    await waitFor(() => {
      if (!getScroll()) throw new Error('scroll container not mounted')
    })

    // Initial full roster layout check
    await waitForZeroOverlapAndGaps(canvasElement, { expectAtTop: true })
    const initialFirstEquipId = canvasElement
      .querySelector('[data-index="0"]')
      ?.getAttribute('data-equip-id')

    const improvedBtn = canvas.getByRole('button', { name: '★+ Improved' })
    const lockedBtn = canvas.getByRole('button', { name: 'Locked' })
    const unlockedBtn = canvas.getByRole('button', { name: 'Unlocked' })
    const freeBtn = canvas.getByRole('button', { name: 'Free' })
    const equippedBtn = canvas.getByRole('button', { name: 'Equipped' })

    // Deep scroll to ~50% then toggle ★+ Improved
    const s1 = getScroll()
    s1.scrollTop = Math.floor(s1.scrollHeight * 0.5)
    s1.dispatchEvent(new Event('scroll'))
    await waitFor(async () => {
      const firstMounted = Number(
        canvasElement
          .querySelector('[data-equip-id]')
          ?.getAttribute('data-index') ?? '0',
      )
      await expect(firstMounted).toBeGreaterThan(20)
    })
    await userEvent.click(improvedBtn)
    await waitFor(async () => {
      await expect(improvedBtn.getAttribute('aria-pressed')).toBe('true')
    })
    await waitForZeroOverlapAndGaps(canvasElement, { expectAtTop: true })

    // Scroll to ~90% of improved list, toggle off, verify top reset & initial row
    const s2 = getScroll()
    s2.scrollTop = Math.floor(s2.scrollHeight * 0.9)
    s2.dispatchEvent(new Event('scroll'))
    await waitFor(async () => {
      await expect(s2.scrollTop).toBeGreaterThan(s2.clientHeight)
    })
    await userEvent.click(improvedBtn)
    await waitFor(async () => {
      await expect(improvedBtn.getAttribute('aria-pressed')).toBe('false')
    })
    await waitForZeroOverlapAndGaps(canvasElement, { expectAtTop: true })
    await expect(
      canvasElement.querySelector('[data-index="0"]')?.getAttribute('data-equip-id'),
    ).toBe(initialFirstEquipId)

    // Toggle ★+ Improved back on and test 3-state sort on Total
    await userEvent.click(improvedBtn)
    await waitForZeroOverlapAndGaps(canvasElement, { expectAtTop: true })
    const totalHeader = canvas.getByRole('columnheader', { name: /Total/ })
    const getFirstTwoTotals = () =>
      Array.from(
        canvasElement.querySelectorAll<HTMLElement>('[data-equip-id]'),
      )
        .sort(
          (a, b) =>
            Number(a.getAttribute('data-index')) -
            Number(b.getAttribute('data-index')),
        )
        .slice(0, 2)
        .map((row) =>
          Number(row.querySelectorAll('[role="cell"]')[1]?.textContent ?? '0'),
        )

    await userEvent.click(totalHeader)
    await waitFor(async () => {
      await expect(totalHeader.getAttribute('aria-sort')).toBe('descending')
      const [a, b] = getFirstTwoTotals()
      await expect(a).toBeGreaterThanOrEqual(b!)
    })
    await waitForZeroOverlapAndGaps(canvasElement, { expectAtTop: true })

    await userEvent.click(totalHeader)
    await waitFor(async () => {
      await expect(totalHeader.getAttribute('aria-sort')).toBe('ascending')
      const [a, b] = getFirstTwoTotals()
      await expect(a).toBeLessThanOrEqual(b!)
    })
    await waitForZeroOverlapAndGaps(canvasElement, { expectAtTop: true })

    await userEvent.click(totalHeader)
    await waitFor(async () => {
      await expect(totalHeader.getAttribute('aria-sort')).toBe('none')
    })
    await waitForZeroOverlapAndGaps(canvasElement, { expectAtTop: true })

    // Toggle Locked -> Unlocked -> clear -> Free -> Equipped
    await userEvent.click(lockedBtn)
    await waitForZeroOverlapAndGaps(canvasElement, { expectAtTop: true })
    await userEvent.click(unlockedBtn)
    await waitForZeroOverlapAndGaps(canvasElement, { expectAtTop: true })
    await userEvent.click(unlockedBtn)
    await waitForZeroOverlapAndGaps(canvasElement, { expectAtTop: true })
    await userEvent.click(freeBtn)
    await waitForZeroOverlapAndGaps(canvasElement, { expectAtTop: true })
    await userEvent.click(equippedBtn)
    await waitForZeroOverlapAndGaps(canvasElement, { expectAtTop: true })

    // Scroll filtered list all the way to the bottom, letting dynamic row
    // measurements settle scrollHeight so the true last row aligns with the bottom.
    const sEnd = getScroll()
    await waitFor(async () => {
      const target = sEnd.scrollHeight
      if (Math.abs(sEnd.scrollTop + sEnd.clientHeight - target) > 2) {
        sEnd.scrollTop = target
        sEnd.dispatchEvent(new Event('scroll'))
      }
      await nextFrame()
      await checkRowGeometryOnce(canvasElement, { expectAtBottom: true })
    })
    await waitForZeroOverlapAndGaps(canvasElement, { expectAtBottom: true })

    // Live container resize on the same mounted instance: 960 -> 480 -> 960
    const rootFrame = canvasElement.querySelector(
      '#poi-plugin-item-info',
    )?.parentElement as HTMLElement | null
    await expect(rootFrame).toBeTruthy()
    const prevWidth = rootFrame!.style.width
    rootFrame!.style.width = '480px'
    await waitForZeroOverlapAndGaps(canvasElement)
    rootFrame!.style.width = prevWidth || '960px'
    await waitForZeroOverlapAndGaps(canvasElement)

    // Clear usage & improved filters back to full roster
    await userEvent.click(equippedBtn)
    await userEvent.click(improvedBtn)
    await waitForZeroOverlapAndGaps(canvasElement, { expectAtTop: true })

    // Open 45+ type popover and verify button width, anchoring, AND unchecked CSS
    const typesButton = canvas.getByRole('button', { name: 'Types' })
    const initialButtonWidth = typesButton.getBoundingClientRect().width
    await userEvent.click(typesButton)
    const panelTitle = await screen.findByText('Filter Setting')
    const panelRoot = panelTitle.closest(
      '[data-type-filter-panel]',
    ) as HTMLElement
    await expect(panelRoot).toBeTruthy()
    await expect(
      panelRoot.querySelectorAll('[data-type-icon-id]').length,
    ).toBeGreaterThanOrEqual(45)

    let initialPopoverLeft = 0
    await waitFor(async () => {
      const container = panelRoot.closest(
        '.bp6-popover-transition-container',
      ) as HTMLElement | null
      if (container) {
        await expect(getComputedStyle(container).opacity).toBe('1')
      }
      const popoverEl = panelRoot.closest('.bp6-popover') as HTMLElement | null
      if (popoverEl) {
        const transform = getComputedStyle(popoverEl).transform
        await expect(
          transform === 'none' || transform === 'matrix(1, 0, 0, 1, 0, 0)',
        ).toBe(true)
      }
      initialPopoverLeft = panelRoot.getBoundingClientRect().left
    })

    // Right-click a single type (1/45+)
    const firstCard = panelRoot.querySelector(
      '[data-type-icon-id]',
    ) as HTMLElement
    const secondCard = panelRoot.querySelectorAll(
      '[data-type-icon-id]',
    )[1] as HTMLElement
    await userEvent.pointer({ keys: '[MouseRight]', target: firstCard })
    await waitFor(async () => {
      const modBtn = canvas.getByRole('button', { name: 'Types · Modified' })
      await expect(
        Math.abs(modBtn.getBoundingClientRect().width - initialButtonWidth),
      ).toBeLessThanOrEqual(1)
      await expect(
        Math.abs(panelRoot.getBoundingClientRect().left - initialPopoverLeft),
      ).toBeLessThanOrEqual(1)
    })

    // Verify unchecked type card uses valid CSS variable & fallback (not broken commas)
    const panelStyle = panelRoot.style
    const prevSurfaceVar = panelStyle.getPropertyValue(
      '--bp-surface-background-color-default-rest',
    )
    panelStyle.setProperty(
      '--bp-surface-background-color-default-rest',
      'rgb(12, 34, 56)',
    )
    try {
      await waitFor(async () => {
        await expect(getComputedStyle(secondCard).backgroundColor).toBe(
          'rgb(12, 34, 56)',
        )
      })
    } finally {
      if (prevSurfaceVar) {
        panelStyle.setProperty(
          '--bp-surface-background-color-default-rest',
          prevSurfaceVar,
        )
      } else {
        panelStyle.removeProperty('--bp-surface-background-color-default-rest')
      }
    }

    // Fallback without custom CSS var must be opaque (not rgba(0, 0, 0, 0))
    await waitFor(async () => {
      await expect(getComputedStyle(secondCard).backgroundColor).not.toBe(
        'rgba(0, 0, 0, 0)',
      )
    })

    // Toggle another type on (2/45+)
    await userEvent.click(secondCard)
    await waitFor(async () => {
      const modBtn = canvas.getByRole('button', { name: 'Types · Modified' })
      await expect(
        Math.abs(modBtn.getBoundingClientRect().width - initialButtonWidth),
      ).toBeLessThanOrEqual(1)
      await expect(
        Math.abs(panelRoot.getBoundingClientRect().left - initialPopoverLeft),
      ).toBeLessThanOrEqual(1)
    })

    // Restore all 321 rows first, then deep-scroll right before Deselect All
    await userEvent.click(
      await screen.findByRole('button', { name: 'Select All' }),
    )
    await waitFor(async () => {
      const tableEl = canvasElement.querySelector('[role="table"]')
      await expect(Number(tableEl?.getAttribute('aria-rowcount') ?? '0')).toBeGreaterThan(200)
    })
    const sBeforeEmpty = getScroll()
    sBeforeEmpty.scrollTop = Math.floor(sBeforeEmpty.scrollHeight * 0.6)
    sBeforeEmpty.dispatchEvent(new Event('scroll'))
    await waitFor(async () => {
      const firstMounted = Number(
        canvasElement
          .querySelector('[data-equip-id]')
          ?.getAttribute('data-index') ?? '0',
      )
      await expect(firstMounted).toBeGreaterThan(20)
    })

    // Deselect All (0/45+) -> empty state, then Select All -> clean recovery
    await userEvent.click(
      await screen.findByRole('button', { name: 'Deselect All' }),
    )
    await waitFor(async () => {
      await expect(
        canvas.getByText('No equipment matches the current filters'),
      ).toBeTruthy()
      const modBtn = canvas.getByRole('button', { name: 'Types · Modified' })
      await expect(
        Math.abs(modBtn.getBoundingClientRect().width - initialButtonWidth),
      ).toBeLessThanOrEqual(1)
      await expect(
        Math.abs(panelRoot.getBoundingClientRect().left - initialPopoverLeft),
      ).toBeLessThanOrEqual(1)
    })

    await userEvent.click(
      await screen.findByRole('button', { name: 'Select All' }),
    )
    await waitFor(async () => {
      const restoredBtn = canvas.getByRole('button', { name: 'Types' })
      await expect(
        Math.abs(restoredBtn.getBoundingClientRect().width - initialButtonWidth),
      ).toBeLessThanOrEqual(1)
      await expect(
        Math.abs(panelRoot.getBoundingClientRect().left - initialPopoverLeft),
      ).toBeLessThanOrEqual(1)
    })
    await waitForZeroOverlapAndGaps(canvasElement, { expectAtTop: true })
  },
}
