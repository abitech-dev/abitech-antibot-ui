import type { AntiBotElement, AntiBotEventMap } from './element.js'

export type { AntiBotElement, AntiBotEventMap } from './element.js'
export { AntiBotError, type AntiBotErrorCode } from './errors.js'
export type { ProviderName } from './providers.js'

export const TAG_NAME = 'abitech-antibot'

declare global {
  interface HTMLElementTagNameMap {
    'abitech-antibot': AntiBotElement
  }
  interface HTMLElementEventMap extends AntiBotEventMap {}
}

// Sin DOM (SSR) no se define nada; el import no debe fallar en el servidor.
if (typeof customElements !== 'undefined' && customElements.get(TAG_NAME) === undefined) {
  void import('./element.js').then(({ AntiBotElement: Element }) => {
    if (customElements.get(TAG_NAME) === undefined) customElements.define(TAG_NAME, Element)
  })
}
