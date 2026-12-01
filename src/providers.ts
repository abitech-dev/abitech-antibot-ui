import { AntiBotError } from './errors.js'
import { loadScript } from './load-script.js'

export type ProviderName = 'turnstile' | 'recaptcha_v2' | 'recaptcha_v3'

export interface TurnstileRenderOptions {
  readonly sitekey: string
  readonly action?: string
  readonly theme?: string
  readonly size?: string
  readonly language?: string
  readonly 'response-field': false
  readonly callback: (token: string) => void
  readonly 'expired-callback': () => void
  readonly 'error-callback': (code: string) => void
}

export interface TurnstileApi {
  render(container: HTMLElement, options: TurnstileRenderOptions): string | undefined
  reset(widgetId: string): void
  remove(widgetId: string): void
}

export interface GrecaptchaApi {
  ready(callback: () => void): void
  render(
    container: HTMLElement,
    options: {
      readonly sitekey: string
      readonly theme?: string
      readonly size?: string
      readonly callback: (token: string) => void
      readonly 'expired-callback': () => void
      readonly 'error-callback': () => void
    },
  ): number
  reset(widgetId?: number): void
  execute(sitekey: string, options: { readonly action: string }): Promise<string>
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
    grecaptcha?: GrecaptchaApi
  }
}

export interface WidgetOptions {
  readonly sitekey: string
  readonly action: string | null
  readonly theme: string | null
  readonly size: string | null
  readonly language: string | null
  readonly onToken: (token: string) => void
  readonly onExpired: () => void
  readonly onError: (code: string) => void
}

export interface Widget {
  reset(): void
  remove(): void
}

export interface Provider {
  /** Nombre del campo que esperan los paquetes del servidor. */
  readonly fieldName: string
  render(container: HTMLElement, options: WidgetOptions): Promise<Widget>
}

/** El token de reCAPTCHA v3 vence a los dos minutos; se renueva antes. */
export const RECAPTCHA_V3_REFRESH_MS = 100_000

const TURNSTILE_SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
const RECAPTCHA_SCRIPT = 'https://www.google.com/recaptcha/api.js'

async function turnstileApi(): Promise<TurnstileApi> {
  if (window.turnstile === undefined) await loadScript(TURNSTILE_SCRIPT)
  const api = window.turnstile
  if (api === undefined) throw new AntiBotError('script-failed', 'Turnstile no quedó disponible.')
  return api
}

async function grecaptchaApi(src: string): Promise<GrecaptchaApi> {
  if (window.grecaptcha === undefined) await loadScript(src)
  const api = window.grecaptcha
  if (api === undefined) throw new AntiBotError('script-failed', 'reCAPTCHA no quedó disponible.')
  await new Promise<void>((resolve) => api.ready(resolve))
  return api
}

/** Solo las claves con valor; Turnstile rechaza `undefined` explícito. */
function present(values: Record<string, string | null>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(values).filter((entry): entry is [string, string] => entry[1] !== null),
  )
}

const turnstile: Provider = {
  fieldName: 'cf-turnstile-response',
  async render(container, options) {
    const api = await turnstileApi()
    const widgetId = api.render(container, {
      sitekey: options.sitekey,
      ...present({
        action: options.action,
        theme: options.theme,
        size: options.size,
        language: options.language,
      }),
      // El elemento envía el token; el campo oculto de Turnstile lo duplicaría.
      'response-field': false,
      callback: options.onToken,
      'expired-callback': options.onExpired,
      'error-callback': options.onError,
    })
    return {
      reset: () => {
        if (widgetId !== undefined) api.reset(widgetId)
      },
      remove: () => {
        if (widgetId !== undefined) api.remove(widgetId)
      },
    }
  },
}

const recaptchaV2: Provider = {
  fieldName: 'g-recaptcha-response',
  async render(container, options) {
    const api = await grecaptchaApi(`${RECAPTCHA_SCRIPT}?render=explicit`)
    const widgetId = api.render(container, {
      sitekey: options.sitekey,
      ...present({ theme: options.theme, size: options.size }),
      callback: options.onToken,
      'expired-callback': options.onExpired,
      'error-callback': () => options.onError('recaptcha-error'),
    })
    // Google agrega su propio campo; sin nombre, el token viaja una sola vez.
    for (const area of container.querySelectorAll('textarea[name="g-recaptcha-response"]')) {
      area.removeAttribute('name')
    }
    return {
      reset: () => api.reset(widgetId),
      remove: () => container.replaceChildren(),
    }
  },
}

const recaptchaV3: Provider = {
  fieldName: 'g-recaptcha-response',
  async render(_container, options) {
    const src = `${RECAPTCHA_SCRIPT}?render=${encodeURIComponent(options.sitekey)}`
    const api = await grecaptchaApi(src)
    const action = options.action ?? 'submit'
    const request = (): void => {
      api.execute(options.sitekey, { action }).then(options.onToken, () => {
        options.onError('recaptcha-error')
      })
    }
    request()
    const timer = setInterval(request, RECAPTCHA_V3_REFRESH_MS)
    return {
      reset: request,
      remove: () => clearInterval(timer),
    }
  },
}

export const PROVIDERS: Readonly<Record<ProviderName, Provider>> = {
  turnstile,
  recaptcha_v2: recaptchaV2,
  recaptcha_v3: recaptchaV3,
}

export function isProviderName(value: string): value is ProviderName {
  return Object.hasOwn(PROVIDERS, value)
}
