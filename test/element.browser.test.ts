import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

import { AntiBotError, TAG_NAME } from '../src/index.js'
import { installGrecaptcha, installTurnstile, uninstallProviders } from './fakes.js'

beforeAll(async () => {
  await customElements.whenDefined(TAG_NAME)
})

afterEach(() => {
  document.body.replaceChildren()
  uninstallProviders()
  vi.useRealTimers()
})

/** Formulario con el elemento, ya conectado y con el widget pintado. */
async function mount(attributes: Record<string, string>) {
  const form = document.createElement('form')
  const element = document.createElement('abitech-antibot')
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value)
  form.append(element)
  document.body.append(form)
  await vi.waitFor(() => {
    if (element.querySelector('[data-antibot-widget]') === null) throw new Error('sin widget')
  })
  return { form, element }
}

function firstRender<T>(renders: readonly T[]): T {
  const render = renders[0]
  if (render === undefined) throw new Error('El proveedor no pintó el widget')
  return render
}

describe('Turnstile', () => {
  it('pinta el widget con la configuración del elemento', async () => {
    const turnstile = installTurnstile()

    await mount({ sitekey: 'clave-publica', action: 'registro', theme: 'dark' })

    const { options } = firstRender(turnstile.renders)
    expect(options.sitekey).toBe('clave-publica')
    expect(options.action).toBe('registro')
    expect(options.theme).toBe('dark')
    expect(options['response-field']).toBe(false)
  })

  it('envía el token con el formulario bajo cf-turnstile-response', async () => {
    const turnstile = installTurnstile()
    const { form } = await mount({ sitekey: 'clave-publica' })

    firstRender(turnstile.renders).options.callback('token-valido')

    expect(new FormData(form).get('cf-turnstile-response')).toBe('token-valido')
  })

  it('respeta otro nombre de campo', async () => {
    const turnstile = installTurnstile()
    const { form } = await mount({ sitekey: 'clave-publica', name: 'antibot' })

    firstRender(turnstile.renders).options.callback('token-valido')

    expect(new FormData(form).get('antibot')).toBe('token-valido')
  })

  it('avisa con un evento cuando hay token', async () => {
    const turnstile = installTurnstile()
    const { element } = await mount({ sitekey: 'clave-publica' })
    const recibido = new Promise<string>((resolve) => {
      element.addEventListener('antibot-token', (evento) => resolve(evento.detail.token))
    })

    firstRender(turnstile.renders).options.callback('token-valido')

    expect(await recibido).toBe('token-valido')
    expect(element.token).toBe('token-valido')
  })

  it('al vencer quita el token y lo avisa', async () => {
    const turnstile = installTurnstile()
    const { form, element } = await mount({ sitekey: 'clave-publica' })
    const vencido = vi.fn()
    element.addEventListener('antibot-expired', vencido)
    const { options } = firstRender(turnstile.renders)

    options.callback('token-valido')
    options['expired-callback']()

    expect(new FormData(form).get('cf-turnstile-response')).toBeNull()
    expect(vencido).toHaveBeenCalledOnce()
  })

  it('avisa el error del proveedor con su código', async () => {
    const turnstile = installTurnstile()
    const { element } = await mount({ sitekey: 'clave-publica' })
    const recibido = new Promise<string>((resolve) => {
      element.addEventListener('antibot-error', (evento) => resolve(evento.detail.code))
    })

    firstRender(turnstile.renders).options['error-callback']('110200')

    expect(await recibido).toBe('110200')
  })

  it('reset vuelve a pedir el desafío y borra el token', async () => {
    const turnstile = installTurnstile()
    const { form, element } = await mount({ sitekey: 'clave-publica' })
    firstRender(turnstile.renders).options.callback('token-valido')

    element.reset()

    expect(turnstile.resets).toEqual(['widget-1'])
    expect(new FormData(form).get('cf-turnstile-response')).toBeNull()
  })

  it('reiniciar el formulario reinicia el widget', async () => {
    const turnstile = installTurnstile()
    const { form } = await mount({ sitekey: 'clave-publica' })

    form.reset()

    expect(turnstile.resets).toEqual(['widget-1'])
  })

  it('con required, el formulario no es válido hasta tener token', async () => {
    const turnstile = installTurnstile()
    const { form, element } = await mount({ sitekey: 'clave-publica', required: '' })

    expect(form.checkValidity()).toBe(false)
    expect(element.validationMessage).toBe('Confirme que no es un robot.')

    firstRender(turnstile.renders).options.callback('token-valido')

    expect(form.checkValidity()).toBe(true)
  })

  it('al salir de la página quita el widget', async () => {
    const turnstile = installTurnstile()
    const { form } = await mount({ sitekey: 'clave-publica' })

    form.remove()

    expect(turnstile.removals).toEqual(['widget-1'])
  })

  it('cambiar la clave pública vuelve a pintar el widget', async () => {
    const turnstile = installTurnstile()
    const { element } = await mount({ sitekey: 'clave-vieja' })

    element.setAttribute('sitekey', 'clave-nueva')

    await vi.waitFor(() => expect(turnstile.renders).toHaveLength(2))
    expect(turnstile.removals).toEqual(['widget-1'])
    expect(turnstile.renders[1]?.options.sitekey).toBe('clave-nueva')
  })
})

describe('configuración inválida', () => {
  async function errorOf(attributes: Record<string, string>): Promise<string> {
    const element = document.createElement('abitech-antibot')
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value)
    const recibido = new Promise<string>((resolve) => {
      element.addEventListener('antibot-error', (evento) => resolve(evento.detail.code))
    })
    document.body.append(element)
    return recibido
  }

  it('sin clave pública avisa missing-sitekey', async () => {
    installTurnstile()

    expect(await errorOf({})).toBe('missing-sitekey')
  })

  it('un proveedor desconocido avisa unknown-provider', async () => {
    expect(await errorOf({ sitekey: 'clave', provider: 'hcaptcha' })).toBe('unknown-provider')
  })
})

describe('reCAPTCHA v2', () => {
  it('envía el token bajo g-recaptcha-response, una sola vez', async () => {
    const grecaptcha = installGrecaptcha()
    const { form } = await mount({ provider: 'recaptcha_v2', sitekey: 'clave-publica' })

    firstRender(grecaptcha.renders).options.callback('token-v2')

    expect(new FormData(form).getAll('g-recaptcha-response')).toEqual(['token-v2'])
  })

  it('reset reinicia su widget', async () => {
    const grecaptcha = installGrecaptcha()
    const { element } = await mount({ provider: 'recaptcha_v2', sitekey: 'clave-publica' })

    await vi.waitFor(() => {
      element.reset()
      expect(grecaptcha.resets).toEqual([1])
    })
  })
})

describe('reCAPTCHA v3', () => {
  it('pide el token con la acción y lo envía', async () => {
    const grecaptcha = installGrecaptcha(['token-v3'])
    const { form } = await mount({
      provider: 'recaptcha_v3',
      sitekey: 'clave-publica',
      action: 'registro',
    })

    await vi.waitFor(() => {
      expect(new FormData(form).get('g-recaptcha-response')).toBe('token-v3')
    })
    expect(grecaptcha.executions).toEqual([{ sitekey: 'clave-publica', action: 'registro' }])
  })

  it('renueva el token antes de que venza a los dos minutos', async () => {
    vi.useFakeTimers()
    const grecaptcha = installGrecaptcha(['primero', 'segundo'])
    const { form } = await mount({ provider: 'recaptcha_v3', sitekey: 'clave-publica' })
    await vi.waitFor(() => expect(grecaptcha.executions).toHaveLength(1))

    await vi.advanceTimersByTimeAsync(100_000)

    expect(grecaptcha.executions).toHaveLength(2)
    expect(new FormData(form).get('g-recaptcha-response')).toBe('segundo')
  })
})

describe('AntiBotError', () => {
  it('lleva un código estable', () => {
    const error = new AntiBotError('script-failed', 'No se pudo cargar el script.')

    expect(error.code).toBe('script-failed')
    expect(error).toBeInstanceOf(Error)
  })
})
