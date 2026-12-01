<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/abitech-dev/abitech-antibot-ui/main/docs/imagenes/logo-oscuro.svg">
    <img alt="AntiBot para cualquier frontend" src="https://raw.githubusercontent.com/abitech-dev/abitech-antibot-ui/main/docs/imagenes/logo-claro.svg" height="80">
  </picture>
</p>

<h1 align="center">AntiBot UI</h1>

<p align="center">Web Component que muestra Turnstile o reCAPTCHA en cualquier frontend y envía el token con el formulario</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@abitechdev/antibot"><img alt="Versión en npm" src="https://img.shields.io/npm/v/@abitechdev/antibot?style=flat&color=1c6ccc&label=npm"></a>
  <a href="https://github.com/abitech-dev/abitech-antibot-ui/actions/workflows/ci.yml"><img alt="Integración continua" src="https://img.shields.io/github/actions/workflow/status/abitech-dev/abitech-antibot-ui/ci.yml?branch=main&style=flat&label=integraci%C3%B3n%20continua"></a>
  <img alt="Web Component para cualquier frontend" src="https://img.shields.io/badge/web_component-cualquier%20frontend-29abe0?style=flat&logo=webcomponentsdotorg&logoColor=white">
  <a href="https://github.com/abitech-dev/abitech-antibot-ui/blob/main/LICENSE"><img alt="Licencia MIT" src="https://img.shields.io/badge/licencia-MIT-2ea043?style=flat"></a>
</p>

<p align="center">
  <a href="#inicio-rápido">Inicio rápido</a> &nbsp;|&nbsp;
  <a href="#uso">Uso</a> &nbsp;|&nbsp;
  <a href="#documentación">Documentación</a> &nbsp;|&nbsp;
  <a href="https://github.com/abitech-dev/abitech-antibot-ui/blob/main/README.en.md">English</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/abitech-dev/abitech-antibot-ui/main/docs/diagramas/flujo-dark.svg">
  <img alt="El elemento muestra el desafío del proveedor, recibe el token y lo envía con el formulario al servidor, que lo valida con el paquete de su framework" src="https://raw.githubusercontent.com/abitech-dev/abitech-antibot-ui/main/docs/diagramas/flujo.svg">
</picture>

Pone Cloudflare Turnstile o Google reCAPTCHA en un formulario con una sola
etiqueta, en React, Vue, Angular, Astro o HTML. El token viaja con el
formulario y el servidor lo valida con `abitechdev/antibot-laravel` o
`abitechdev-antibot-django`.

## Qué resuelve

<table>
  <tr>
    <td width="50%" valign="top">
      <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/abitech-dev/abitech-antibot-ui/main/docs/iconos/proveedores-dark.svg"><img alt="Proveedores" src="https://raw.githubusercontent.com/abitech-dev/abitech-antibot-ui/main/docs/iconos/proveedores.svg" width="28"></picture><br><strong>Una etiqueta, tres proveedores</strong><br>Turnstile, reCAPTCHA v2 y v3 con el mismo elemento; cambia el atributo <code>provider</code>.
    </td>
    <td width="50%" valign="top">
      <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/abitech-dev/abitech-antibot-ui/main/docs/iconos/frameworks-dark.svg"><img alt="Frameworks" src="https://raw.githubusercontent.com/abitech-dev/abitech-antibot-ui/main/docs/iconos/frameworks.svg" width="28"></picture><br><strong>Cualquier frontend</strong><br>Es un Web Component: funciona igual en React, Vue, Angular, Astro y HTML.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/abitech-dev/abitech-antibot-ui/main/docs/iconos/formulario-dark.svg"><img alt="Formulario" src="https://raw.githubusercontent.com/abitech-dev/abitech-antibot-ui/main/docs/iconos/formulario.svg" width="28"></picture><br><strong>Viaja con el formulario</strong><br>El token se envía en <code>cf-turnstile-response</code>, una sola vez, sin código extra.
    </td>
    <td width="50%" valign="top">
      <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/abitech-dev/abitech-antibot-ui/main/docs/iconos/eventos-dark.svg"><img alt="Eventos" src="https://raw.githubusercontent.com/abitech-dev/abitech-antibot-ui/main/docs/iconos/eventos.svg" width="28"></picture><br><strong>Eventos y reset</strong><br><code>antibot-token</code>, <code>antibot-expired</code> y <code>reset()</code> para formularios por JSON.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/abitech-dev/abitech-antibot-ui/main/docs/iconos/ligero-dark.svg"><img alt="Ligero" src="https://raw.githubusercontent.com/abitech-dev/abitech-antibot-ui/main/docs/iconos/ligero.svg" width="28"></picture><br><strong>Sin dependencias</strong><br>Carga el script del proveedor una sola vez y no falla al importarse en SSR.
    </td>
    <td width="50%" valign="top">
      <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/abitech-dev/abitech-antibot-ui/main/docs/iconos/pruebas-dark.svg"><img alt="Pruebas" src="https://raw.githubusercontent.com/abitech-dev/abitech-antibot-ui/main/docs/iconos/pruebas.svg" width="28"></picture><br><strong>Probado en Chromium</strong><br>Las pruebas corren en un navegador real, con dobles de cada proveedor.
    </td>
  </tr>
</table>

## Inicio rápido

```bash
npm install @abitechdev/antibot
```

```js
import '@abitechdev/antibot'
```

O sin npm, desde jsDelivr:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@abitechdev/antibot@0/dist/index.js"></script>

<form method="post" action="/registro">
  <input name="email" type="email" required>
  <abitech-antibot sitekey="TU_CLAVE_PUBLICA" required></abitech-antibot>
  <button>Crear cuenta</button>
</form>
```

Con `required`, el navegador no envía el formulario hasta tener el token.

## Uso

| Proveedor            | `provider`     | Campo del formulario    |
| -------------------- | -------------- | ----------------------- |
| Cloudflare Turnstile | `turnstile`    | `cf-turnstile-response` |
| reCAPTCHA v2         | `recaptcha_v2` | `g-recaptcha-response`  |
| reCAPTCHA v3         | `recaptcha_v3` | `g-recaptcha-response`  |

Si el formulario se envía por JSON, el token llega por el evento:

```js
elemento.addEventListener('antibot-token', (evento) => enviar(evento.detail.token))
```

Cada token sirve una vez: tras enviarlo, `elemento.reset()` pide otro.

## Compatibilidad

| Frontend          | Cómo se usa                                  |
| ----------------- | -------------------------------------------- |
| HTML, Blade, Twig | `<script type="module">` desde jsDelivr      |
| React 19          | la etiqueta y `onantibot-token`              |
| Vue 3             | `isCustomElement` y `@antibot-token`         |
| Angular           | `CUSTOM_ELEMENTS_SCHEMA` y `(antibot-token)` |
| Astro             | la etiqueta y un `<script>` que lo importa   |

## Documentación

| Quiero…                                     | Documento                                                                                                           |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Usarlo en React, Vue, Angular, Astro o HTML | [frameworks.md](https://github.com/abitech-dev/abitech-antibot-ui/blob/main/docs/frameworks.md)                     |
| Ver atributos, eventos y la CSP             | [referencia.md](https://github.com/abitech-dev/abitech-antibot-ui/blob/main/docs/referencia.md)                     |
| Saber por qué se publica así                | [ADR 0001](https://github.com/abitech-dev/abitech-antibot-ui/blob/main/docs/decisiones/0001-ramas-y-publicacion.md) |
| Ver los cambios por versión                 | [CHANGELOG.md](https://github.com/abitech-dev/abitech-antibot-ui/blob/main/CHANGELOG.md)                            |

## Contribuir

Los pasos y lo que revisa la integración continua están en
[CONTRIBUTING.md](https://github.com/abitech-dev/abitech-antibot-ui/blob/main/CONTRIBUTING.md). Para reportar una vulnerabilidad, sigue
[SECURITY.md](https://github.com/abitech-dev/abitech-antibot-ui/blob/main/SECURITY.md).

## Licencia

Copyright © 2026 ABItech Perú. Licencia MIT, cuyo texto figura en
[LICENSE](https://github.com/abitech-dev/abitech-antibot-ui/blob/main/LICENSE).
