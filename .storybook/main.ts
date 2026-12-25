import type { StorybookConfig } from '@storybook/react-vite'
import { mergeConfig } from 'vite-plus'

import { hostAliases } from '../preview/aliases.ts'

const config: StorybookConfig = {
  stories: ['../stories/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-vitest'],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  core: {
    disableTelemetry: true,
  },
  async viteFinal(viteConfig) {
    return mergeConfig(viteConfig, {
      resolve: {
        alias: hostAliases,
      },
    })
  },
}

export default config
