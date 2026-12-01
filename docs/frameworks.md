# Uso en cada framework

Cómo poner `<abitech-antibot>` en React, Vue, Angular, Astro o HTML. El
servidor valida el token con el paquete de su framework.

## HTML, Blade o cualquier página

Sin npm, desde jsDelivr:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@abitechdev/antibot@0/dist/index.js"></script>

<form method="post" action="/registro">
  <input name="email" type="email" required>
  <abitech-antibot sitekey="TU_CLAVE_PUBLICA" required></abitech-antibot>
  <button>Crear cuenta</button>
</form>
```

El token viaja con el formulario en `cf-turnstile-response`, el campo que
lee `abitechdev/antibot-laravel`.

## React

React 19 pasa atributos y eventos a los Web Components. Si el formulario se
envía por JSON, el token llega por el evento:

```tsx
import '@abitechdev/antibot'

function Registro() {
  const [token, setToken] = useState<string | null>(null)
  return (
    <abitech-antibot
      sitekey={import.meta.env.VITE_TURNSTILE_SITEKEY}
      action="registro"
      onantibot-token={(evento) => setToken(evento.detail.token)}
      onantibot-expired={() => setToken(null)}
    />
  )
}
```

Para TypeScript, una vez en el proyecto:

```ts
import type { AntiBotElement } from '@abitechdev/antibot'

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'abitech-antibot': React.DetailedHTMLProps<
        React.HTMLAttributes<AntiBotElement>,
        AntiBotElement
      > & {
        sitekey: string
        provider?: string
        action?: string
        required?: boolean
        'onantibot-token'?: (evento: CustomEvent<{ token: string }>) => void
        'onantibot-expired'?: () => void
        'onantibot-error'?: (evento: CustomEvent<{ code: string }>) => void
      }
    }
  }
}
```

## Vue

Se le dice a Vue que la etiqueta no es un componente suyo:

```ts
// vite.config.ts
vue({ template: { compilerOptions: { isCustomElement: (tag) => tag === 'abitech-antibot' } } })
```

```vue
<script setup lang="ts">
import '@abitechdev/antibot'
const token = ref<string | null>(null)
</script>

<template>
  <abitech-antibot :sitekey="clave" @antibot-token="token = $event.detail.token" />
</template>
```

Con Inertia y Laravel, el token puede ir en el `useForm` o viajar solo si el
formulario se envía de forma nativa.

## Angular

```ts
import '@abitechdev/antibot'

@Component({
  selector: 'app-registro',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<abitech-antibot [attr.sitekey]="clave" (antibot-token)="token = $any($event).detail.token" />`,
})
export class RegistroComponent {}
```

## Astro

```astro
<abitech-antibot sitekey={import.meta.env.PUBLIC_TURNSTILE_SITEKEY} required></abitech-antibot>
<script>
  import '@abitechdev/antibot'
</script>
```

Importarlo en el servidor no falla: sin DOM el paquete no define nada.
