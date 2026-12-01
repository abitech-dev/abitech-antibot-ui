import { describe, expect, it } from 'vitest'

describe('en el servidor', () => {
  it('importar el paquete sin DOM no falla', async () => {
    const paquete = await import('../src/index.js')

    expect(paquete.TAG_NAME).toBe('abitech-antibot')
  })
})
