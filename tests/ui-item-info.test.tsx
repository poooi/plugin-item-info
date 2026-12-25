// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('views/utils/selectors', async () => {
  const { poiSelectors } = await import('./helpers/host')
  return poiSelectors
})

vi.mock('views/components/etc/icon', () => ({
  SlotitemIcon: ({ slotitemId }: { slotitemId?: number }) =>
    React.createElement('span', { 'data-slotitem': slotitemId }),
}))

vi.mock('views/components/etc/overlay', () => ({
  Dialog: ({ isOpen, children }: any) => (isOpen ? children : null),
  Popover: ({ content, children }: any) =>
    React.createElement(React.Fragment, null, children, content),
  Tooltip: ({ children }: any) => children,
}))

vi.mock('views/components/etc/window-env', () => ({
  WindowEnv: React.createContext({ window }),
}))

vi.mock('views/env-parts/i18next', async () => {
  const { default: i18n } = await import('../preview/i18n')
  return { default: i18n }
})

import { createEmptyState, createEquipmentState } from '../preview/fixtures'
import {
  createScenarioEnvironment,
  defaultTheme,
  Providers,
} from '../preview/scenario'
import { ItemInfoApp } from '../src/views'

const origOffsetHeight = Object.getOwnPropertyDescriptor(
  window.HTMLElement.prototype,
  'offsetHeight',
)
const origOffsetWidth = Object.getOwnPropertyDescriptor(
  window.HTMLElement.prototype,
  'offsetWidth',
)
const origClientHeight = Object.getOwnPropertyDescriptor(
  window.HTMLElement.prototype,
  'clientHeight',
)
const origClientWidth = Object.getOwnPropertyDescriptor(
  window.HTMLElement.prototype,
  'clientWidth',
)
const origGetBoundingClientRect = window.HTMLElement.prototype.getBoundingClientRect

beforeEach(() => {
  Object.defineProperty(window.HTMLElement.prototype, 'offsetHeight', {
    configurable: true,
    get: () => 600,
  })
  Object.defineProperty(window.HTMLElement.prototype, 'offsetWidth', {
    configurable: true,
    get: () => 960,
  })
  Object.defineProperty(window.HTMLElement.prototype, 'clientHeight', {
    configurable: true,
    get: () => 600,
  })
  Object.defineProperty(window.HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    get: () => 960,
  })
  window.HTMLElement.prototype.getBoundingClientRect = function () {
    return {
      bottom: 56,
      height: 56,
      left: 0,
      right: 960,
      top: 0,
      width: 960,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }
  }
  class ResizeObserverStub {
    private cb: any
    constructor(cb: any) {
      this.cb = cb
    }
    observe(target: Element) {
      this.cb([{ contentRect: { height: 600, width: 960 }, target }], this)
    }
    unobserve() {}
    disconnect() {}
  }
  ;(window as any).ResizeObserver = ResizeObserverStub
  ;(globalThis as any).ResizeObserver = ResizeObserverStub
})

afterEach(() => {
  cleanup()
  if (origOffsetHeight) {
    Object.defineProperty(
      window.HTMLElement.prototype,
      'offsetHeight',
      origOffsetHeight,
    )
  }
  if (origOffsetWidth) {
    Object.defineProperty(
      window.HTMLElement.prototype,
      'offsetWidth',
      origOffsetWidth,
    )
  }
  if (origClientHeight) {
    Object.defineProperty(
      window.HTMLElement.prototype,
      'clientHeight',
      origClientHeight,
    )
  }
  if (origClientWidth) {
    Object.defineProperty(
      window.HTMLElement.prototype,
      'clientWidth',
      origClientWidth,
    )
  }
  window.HTMLElement.prototype.getBoundingClientRect = origGetBoundingClientRect
  delete (window as any).ResizeObserver
})

const renderApp = (initialState = createEquipmentState()) => {
  const env = createScenarioEnvironment(initialState, 'en-US')
  const utils = render(
    <Providers environment={env} theme={defaultTheme}>
      <div style={{ height: 640, width: 960 }}>
        <ItemInfoApp />
      </div>
    </Providers>,
  )
  return { env, ...utils }
}

describe('ItemInfoApp jsdom integration', () => {
  it('renders equipment rows and summary count', () => {
    renderApp()
    expect(screen.getByText('12.7cm Twin Gun Mount')).toBeTruthy()
    expect(screen.getByText('Reppuu')).toBeTruthy()
    expect(screen.getByText('Prototype Shuusui')).toBeTruthy()
  })

  it('filters by search query and resets cleanly', () => {
    renderApp()
    const search = screen.getByRole('textbox', {
      name: 'Search name, romaji, or /regex/',
    })
    fireEvent.change(search, { target: { value: 'Shuusui' } })
    expect(screen.getByText('Prototype Shuusui')).toBeTruthy()
    expect(screen.queryByText('Reppuu')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }))
    expect(screen.getByText('Reppuu')).toBeTruthy()
  })

  it('persists lock toggle changes to window.config', () => {
    const { env } = renderApp()
    // Clicking Locked selects locked-only (lock=6); clicking Unlocked switches to unlocked-only (lock=5).
    fireEvent.click(screen.getByRole('button', { name: 'Locked' }))
    expect(env.configCalls).toContainEqual(['plugin.ItemInfo.lock', 6])
    expect(screen.getByText('Reppuu')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Unlocked' }))
    expect(env.configCalls).toContainEqual(['plugin.ItemInfo.lock', 5])
    expect(screen.queryByText('Reppuu')).toBeNull()
    expect(screen.getByText('12.7cm Twin Gun Mount')).toBeTruthy()
  })

  it('shows empty state when no equipment data is loaded', () => {
    renderApp(createEmptyState())
    expect(screen.getByText('No equipment data loaded yet')).toBeTruthy()
  })

  it('normalizes legacy lock=4 config so buttons and visible rows stay consistent', () => {
    renderApp(createEquipmentState({ pluginConfig: { lock: 4 } }))
    expect(screen.getByText('12.7cm Twin Gun Mount')).toBeTruthy()
    expect(screen.getByText('Reppuu')).toBeTruthy()
    expect(
      screen.getByRole('button', { name: 'Locked' }).getAttribute('aria-pressed'),
    ).toBe('false')
    expect(
      screen.getByRole('button', { name: 'Unlocked' }).getAttribute('aria-pressed'),
    ).toBe('false')
  })

  it('exposes virtual table row count, row index, and keyboard-focusable stats icon', () => {
    renderApp()
    const table = screen.getByRole('table')
    expect(table.getAttribute('aria-rowcount')).toBe('10')
    const gunRow = document.querySelector('[data-equip-id="2"]')
    expect(gunRow?.getAttribute('aria-rowindex')).toBe('2')
    const focusableIcon = gunRow?.querySelector('[tabindex="0"]')
    expect(focusableIcon).toBeTruthy()
  })
})
