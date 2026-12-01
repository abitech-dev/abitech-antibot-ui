import { AntiBotError } from './errors.js'

const pendingByDocument = new WeakMap<Document, Map<string, Promise<void>>>()

/** Carga un script una vez por página, aunque lo pidan varios elementos. */
export function loadScript(src: string, doc: Document = document): Promise<void> {
  let pending = pendingByDocument.get(doc)
  if (pending === undefined) {
    pending = new Map()
    pendingByDocument.set(doc, pending)
  }
  const existing = pending.get(src)
  if (existing !== undefined) return existing

  const scripts = pending
  const loading = new Promise<void>((resolve, reject) => {
    const script = doc.createElement('script')
    script.src = src
    script.async = true
    script.addEventListener('load', () => resolve(), { once: true })
    script.addEventListener(
      'error',
      () => {
        scripts.delete(src)
        reject(new AntiBotError('script-failed', `No se pudo cargar ${src}.`))
      },
      { once: true },
    )
    doc.head.append(script)
  })
  pending.set(src, loading)
  return loading
}
