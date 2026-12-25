import { afterEach } from 'vitest'

const emptyStore = {}

const poiWindow = {
  APPDATA_PATH: '/tmp/item-info-test',
  ROOT: '/tmp/item-info-test',
  config: {
    get: <T = any>(_path: string, defaultValue: T): T => defaultValue,
    set: () => undefined,
  },
  getStore: () => emptyStore,
  isMain: false,
  language: 'en-US',
}

if (typeof window !== 'undefined' && typeof window.document !== 'undefined') {
  Object.assign(window, poiWindow)
} else {
  ;(globalThis as any).window = poiWindow
}

afterEach(() => {
  if (typeof window !== 'undefined') {
    window.config = poiWindow.config
  }
})
