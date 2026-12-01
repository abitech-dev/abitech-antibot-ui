import type { GrecaptchaApi, TurnstileApi, TurnstileRenderOptions } from '../src/providers.js'

export interface FakeTurnstile {
  readonly api: TurnstileApi
  readonly renders: { container: HTMLElement; options: TurnstileRenderOptions }[]
  readonly resets: string[]
  readonly removals: string[]
}

/** `window.turnstile` que guarda cada llamada y deja disparar sus callbacks. */
export function installTurnstile(): FakeTurnstile {
  const fake: FakeTurnstile = {
    renders: [],
    resets: [],
    removals: [],
    api: {
      render(container, options) {
        fake.renders.push({ container, options })
        return `widget-${fake.renders.length}`
      },
      reset(widgetId) {
        fake.resets.push(widgetId)
      },
      remove(widgetId) {
        fake.removals.push(widgetId)
      },
    },
  }
  window.turnstile = fake.api
  return fake
}

export interface GrecaptchaRenderCall {
  readonly container: HTMLElement
  readonly options: Parameters<GrecaptchaApi['render']>[1]
}

export interface FakeGrecaptcha {
  readonly api: GrecaptchaApi
  readonly renders: GrecaptchaRenderCall[]
  readonly executions: { sitekey: string; action: string }[]
  readonly resets: number[]
}

/** `window.grecaptcha` para v2 y v3; v2 deja el `textarea` que pone Google. */
export function installGrecaptcha(tokens: readonly string[] = ['token-v3']): FakeGrecaptcha {
  let next = 0
  const fake: FakeGrecaptcha = {
    renders: [],
    executions: [],
    resets: [],
    api: {
      ready(callback) {
        callback()
      },
      render(container, options) {
        const area = document.createElement('textarea')
        area.name = 'g-recaptcha-response'
        container.append(area)
        fake.renders.push({ container, options })
        return fake.renders.length
      },
      reset(widgetId) {
        fake.resets.push(widgetId ?? 0)
      },
      execute(sitekey, options) {
        fake.executions.push({ sitekey, action: options.action })
        const token = tokens[Math.min(next, tokens.length - 1)] ?? ''
        next += 1
        return Promise.resolve(token)
      },
    },
  }
  window.grecaptcha = fake.api
  return fake
}

export function uninstallProviders(): void {
  delete window.turnstile
  delete window.grecaptcha
}
