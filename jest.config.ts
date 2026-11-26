/**
 * For a detailed explanation regarding each configuration property, visit:
 * https://jestjs.io/docs/configuration
 */

import type { Config } from 'jest'

const config: Config = {
  clearMocks: true,
  coverageProvider: 'v8',
  testMatch: [
    './test/**/*.?([mc])[jt]s?(x)'
    //  "**/__tests__/**/*.?([mc])[jt]s?(x)",
    //  "**/?(*.)+(spec|test).?([mc])[jt]s?(x)"
  ]
}

export default config
