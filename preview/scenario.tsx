import React from 'react'
import { I18nextProvider } from 'react-i18next'
import { Provider as ReduxProvider } from 'react-redux'
import { legacy_createStore } from 'redux'
import { ThemeProvider } from 'styled-components'
import { WindowEnv } from 'views/components/etc/window-env'
import i18next from 'views/env-parts/i18next'

import { createEquipmentState } from './fixtures'

const setPath = (
  target: Record<string, any>,
  dotPath: string,
  value: unknown,
) => {
  const keys = dotPath.split('.')
  let current: Record<string, any> = target
  for (let i = 0; i < keys.length - 1; i += 1) {
    const key = keys[i]
    if (current[key] == null || typeof current[key] !== 'object') {
      current[key] = {}
    }
    current = current[key]
  }
  current[keys[keys.length - 1]] = value
}

export const defaultTheme = {
  BLUE1: '#106ba3',
  BLUE2: '#0e5a8a',
  BLUE3: '#0a4c76',
  BLUE4: '#084161',
  BLUE5: '#2b95d6',
  COBALT3: '#4c90f0',
  DARK_GRAY1: '#111418',
  DARK_GRAY2: '#1c2127',
  DARK_GRAY3: '#383e47',
  DARK_GRAY4: '#404854',
  DARK_GRAY5: '#1c2127',
  GRAY1: '#5f6b7c',
  GRAY2: '#738091',
  GRAY3: '#8f99a8',
  GRAY4: '#abb3bf',
  GRAY5: '#c5cbd3',
  GREEN1: '#0f9960',
  GREEN2: '#15b371',
  GREEN3: '#3dcc91',
  GREEN4: '#43bf74',
  GREEN5: '#76c576',
  INDIGO3: '#4c90f0',
  LIGHT_GRAY1: '#d3d8de',
  LIGHT_GRAY2: '#dce0e5',
  LIGHT_GRAY3: '#e5e8eb',
  LIGHT_GRAY4: '#edeff2',
  LIGHT_GRAY5: '#f6f7f9',
  LIME3: '#9bb50d',
  ORANGE1: '#c87619',
  ORANGE2: '#de7300',
  ORANGE3: '#c87619',
  ORANGE4: '#bb6b00',
  ORANGE5: '#b15b00',
  RED1: '#cd4246',
  RED2: '#ac2f33',
  RED3: '#cd4246',
  RED4: '#e76a6e',
  RED5: '#fa999c',
  TEXT_PRIMARY: '#f6f7f9',
  TEXT_SECONDARY: '#abb3bf',
  variant: 'dark' as 'light' | 'dark',
}

export const getTheme = (variant: 'light' | 'dark') =>
  variant === 'dark'
    ? defaultTheme
    : { ...defaultTheme, variant: 'light' as const }

export interface ItemInfoScenarioParameters {
  state?: Record<string, any>
  dimensions?: { width: number; height: number }
  theme?: 'dark' | 'light'
  language?: 'en-US' | 'ja-JP' | 'ko-KR' | 'zh-CN' | 'zh-TW'
}

export interface ScenarioEnvironment {
  configCalls: Array<[string, unknown]>
  setConfig: (path: string, value: unknown) => void
  store: ReturnType<typeof legacy_createStore>
  windowObj: Window
}

let activeEnvironment: ScenarioEnvironment | undefined

export const getEnvironment = (): ScenarioEnvironment => {
  if (!activeEnvironment) {
    throw new Error('No active Item Info scenario environment')
  }
  return activeEnvironment
}

export const createScenarioEnvironment = (
  initialState: Record<string, any> = createEquipmentState(),
  language = 'en-US',
): ScenarioEnvironment => {
  const configCalls: Array<[string, unknown]> = []

  const reducer = (state: any = initialState, action: any) => {
    if (action.type === 'TEST/SET_CONFIG') {
      const config = structuredClone(state.config ?? {})
      setPath(config, action.path, action.value)
      return { ...state, config }
    }
    if (action.type === 'TEST/REPLACE') {
      return { ...state, ...action.state }
    }
    return state
  }

  const store = legacy_createStore(reducer)

  const setConfig = (path: string, value: unknown) => {
    configCalls.push([path, value])
    store.dispatch({ type: 'TEST/SET_CONFIG', path, value })
  }

  const windowObj = Object.assign(
    {} as Window,
    {
      APPDATA_PATH: '/poi-appdata',
      ROOT: '/poi',
      config: {
        get: (path: string, fallback: unknown) =>
          path
            .split('.')
            .reduce(
              (acc: any, key) => (acc == null ? acc : acc[key]),
              store.getState().config,
            ) ?? fallback,
        set: setConfig,
      },
      getStore: () => store.getState(),
      isMain: true,
      language,
    },
  )

  Object.assign(window, {
    config: windowObj.config,
    getStore: windowObj.getStore,
    isMain: windowObj.isMain,
    language: windowObj.language,
  })

  const env = { configCalls, setConfig, store, windowObj }
  activeEnvironment = env
  return env
}

export const Providers: React.FC<{
  children: React.ReactNode
  environment: ScenarioEnvironment
  theme: typeof defaultTheme
}> = ({ children, environment, theme }) => (
  <ReduxProvider store={environment.store}>
    <I18nextProvider i18n={i18next}>
      <ThemeProvider theme={theme}>
        <WindowEnv.Provider value={{ window: environment.windowObj }}>
          {children}
        </WindowEnv.Provider>
      </ThemeProvider>
    </I18nextProvider>
  </ReduxProvider>
)
