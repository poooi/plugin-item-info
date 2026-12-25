import { afterEach, beforeEach } from 'vitest'

import {
  captureConsole,
  validateConsole,
  type ConsoleCapture,
  type ExpectedConsoleCall,
} from './browser-console'

interface StoryWithExpectedConsole {
  parameters?: {
    expectedConsole?: ExpectedConsoleCall[]
  }
}

let capture: ConsoleCapture | undefined

beforeEach(() => {
  capture = captureConsole()
})

afterEach((context) => {
  const active = capture
  capture = undefined
  try {
    const story = (context as { story?: StoryWithExpectedConsole }).story
    validateConsole(active?.calls ?? [], story?.parameters?.expectedConsole)
  } finally {
    active?.restore()
  }
})
