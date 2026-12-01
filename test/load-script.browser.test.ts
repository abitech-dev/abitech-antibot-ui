import { describe, expect, it } from 'vitest'

import { AntiBotError } from '../src/errors.js'
import { loadScript } from '../src/load-script.js'

/** Documento aparte, que no descarga sus scripts; el evento va a mano. */
function emptyDocument(): Document {
  return document.implementation.createHTMLDocument('prueba')
}

function scripts(doc: Document): HTMLScriptElement[] {
  return [...doc.head.querySelectorAll('script')]
}

describe('loadScript', () => {
  it('agrega el script una sola vez aunque lo pidan varios', async () => {
    const doc = emptyDocument()
    const url = 'https://proveedor.test/api.js?uno'

    const primero = loadScript(url, doc)
    const segundo = loadScript(url, doc)
    scripts(doc)[0]?.dispatchEvent(new Event('load'))

    await Promise.all([primero, segundo])
    expect(scripts(doc).map((script) => script.src)).toEqual([url])
    expect(scripts(doc)[0]?.async).toBe(true)
  })

  it('si falla, rechaza con script-failed y deja reintentar', async () => {
    const doc = emptyDocument()
    const url = 'https://proveedor.test/api.js?dos'

    const intento = loadScript(url, doc)
    scripts(doc)[0]?.dispatchEvent(new Event('error'))

    await expect(intento).rejects.toSatisfy(
      (error) => error instanceof AntiBotError && error.code === 'script-failed',
    )
    void loadScript(url, doc)
    expect(scripts(doc)).toHaveLength(2)
  })
})
