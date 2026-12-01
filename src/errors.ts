export type AntiBotErrorCode = 'script-failed' | 'missing-sitekey' | 'unknown-provider'

export class AntiBotError extends Error {
  readonly code: AntiBotErrorCode

  constructor(code: AntiBotErrorCode, message: string) {
    super(message)
    this.name = 'AntiBotError'
    this.code = code
  }
}
