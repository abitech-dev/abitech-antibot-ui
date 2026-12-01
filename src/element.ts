import { AntiBotError } from './errors.js'
import { isProviderName, PROVIDERS, type Provider, type Widget } from './providers.js'

const MISSING_MESSAGE = 'Confirme que no es un robot.'
const RENDER_ATTRIBUTES = ['provider', 'sitekey', 'action', 'theme', 'size', 'language']

export interface AntiBotEventMap {
  'antibot-token': CustomEvent<{ readonly token: string }>
  'antibot-expired': CustomEvent<null>
  'antibot-error': CustomEvent<{ readonly code: string }>
}

/** Pinta el desafío del proveedor y deja el token como valor del formulario. */
export class AntiBotElement extends HTMLElement {
  static readonly formAssociated = true
  static readonly observedAttributes = [...RENDER_ATTRIBUTES, 'required']

  readonly #internals: ElementInternals
  #widget: Widget | null = null
  #token: string | null = null
  #connected = false
  #renders = 0

  constructor() {
    super()
    this.#internals = this.attachInternals()
  }

  /** El token vigente, o `null` mientras no se resuelva el desafío. */
  get token(): string | null {
    return this.#token
  }

  get form(): HTMLFormElement | null {
    return this.#internals.form
  }

  get validity(): ValidityState {
    return this.#internals.validity
  }

  get validationMessage(): string {
    return this.#internals.validationMessage
  }

  checkValidity(): boolean {
    return this.#internals.checkValidity()
  }

  reportValidity(): boolean {
    return this.#internals.reportValidity()
  }

  /** Pide otro desafío; útil tras enviar, porque cada token sirve una vez. */
  reset(): void {
    this.#widget?.reset()
    this.#setToken(null)
  }

  connectedCallback(): void {
    this.#connected = true
    this.#setToken(null)
    void this.#render()
  }

  disconnectedCallback(): void {
    this.#connected = false
    this.#removeWidget()
  }

  attributeChangedCallback(name: string, previous: string | null, next: string | null): void {
    if (!this.#connected || previous === next) return
    if (name === 'required') {
      this.#setToken(this.#token)
      return
    }
    this.#removeWidget()
    void this.#render()
  }

  formResetCallback(): void {
    this.reset()
  }

  async #render(): Promise<void> {
    const render = ++this.#renders
    const providerName = this.getAttribute('provider') ?? 'turnstile'
    if (!isProviderName(providerName)) {
      this.#fail(new AntiBotError('unknown-provider', `Proveedor desconocido: ${providerName}.`))
      return
    }
    const sitekey = this.getAttribute('sitekey')
    if (sitekey === null || sitekey.trim() === '') {
      this.#fail(new AntiBotError('missing-sitekey', 'Falta el atributo sitekey.'))
      return
    }

    const provider: Provider = PROVIDERS[providerName]
    if (!this.hasAttribute('name')) this.setAttribute('name', provider.fieldName)

    const container = document.createElement('div')
    container.dataset.antibotWidget = providerName
    this.replaceChildren(container)

    try {
      const widget = await provider.render(container, {
        sitekey,
        action: this.getAttribute('action'),
        theme: this.getAttribute('theme'),
        size: this.getAttribute('size'),
        language: this.getAttribute('language'),
        onToken: (token) => {
          this.#setToken(token)
          this.#emit('antibot-token', { token })
        },
        onExpired: () => {
          this.#setToken(null)
          this.#emit('antibot-expired', null)
        },
        onError: (code) => {
          this.#setToken(null)
          this.#emit('antibot-error', { code })
        },
      })
      // Otro render empezó mientras cargaba el script; este queda descartado.
      if (render !== this.#renders || !this.#connected) {
        widget.remove()
        return
      }
      this.#widget = widget
    } catch (error) {
      this.#fail(
        error instanceof AntiBotError
          ? error
          : new AntiBotError('script-failed', 'No se pudo mostrar la comprobación.'),
      )
    }
  }

  #removeWidget(): void {
    this.#widget?.remove()
    this.#widget = null
  }

  #setToken(token: string | null): void {
    this.#token = token
    this.#internals.setFormValue(token)
    if (this.hasAttribute('required') && token === null) {
      this.#internals.setValidity({ valueMissing: true }, MISSING_MESSAGE)
    } else {
      this.#internals.setValidity({})
    }
  }

  #fail(error: AntiBotError): void {
    this.#setToken(null)
    this.#emit('antibot-error', { code: error.code })
  }

  #emit<K extends keyof AntiBotEventMap>(type: K, detail: AntiBotEventMap[K]['detail']): void {
    this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }))
  }
}
