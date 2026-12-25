import { Classes } from '@blueprintjs/core'
import type { Decorator } from '@storybook/react-vite'
import React, { useEffect, useMemo } from 'react'

import { isLanguage, setLanguage, type Language } from './i18n'
import {
  createScenarioEnvironment,
  getTheme,
  Providers,
  type ItemInfoScenarioParameters,
} from './scenario'

const readVariant = (value: unknown): 'light' | 'dark' =>
  value === 'light' ? 'light' : 'dark'

const readLanguage = (value: unknown): Language =>
  isLanguage(value) ? value : 'en-US'

export const withItemInfo: Decorator = (Story, context) => {
  const parameters = (context.parameters.itemInfo ??
    {}) as ItemInfoScenarioParameters
  const theme = readVariant(parameters.theme ?? context.globals.theme)
  const language = readLanguage(parameters.language ?? context.globals.locale)
  const dimensions = parameters.dimensions ?? { width: 960, height: 640 }

  const environment = useMemo(
    () => createScenarioEnvironment(parameters.state, language),
    [context.id, parameters.state, language],
  )

  useEffect(() => {
    setLanguage(language)
  }, [language])

  useEffect(() => {
    document.body.classList.toggle(Classes.DARK, theme === 'dark')
    return () => document.body.classList.remove(Classes.DARK)
  }, [theme])

  return (
    <Providers environment={environment} theme={getTheme(theme)}>
      <div
        data-item-info-scenario=""
        style={{
          background: theme === 'dark' ? '#1c2127' : '#f6f7f9',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          height: dimensions.height,
          width: dimensions.width,
        }}
      >
        <Story />
      </div>
    </Providers>
  )
}
