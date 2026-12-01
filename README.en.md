<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/imagenes/logo-oscuro.svg">
    <img alt="AntiBot for any frontend" src="docs/imagenes/logo-claro.svg" height="80">
  </picture>
</p>

<h1 align="center">AntiBot UI</h1>

<p align="center">Web Component that shows Turnstile or reCAPTCHA in any frontend and sends the token with the form</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@abitechdev/antibot"><img alt="npm version" src="https://img.shields.io/npm/v/@abitechdev/antibot?style=flat&color=1c6ccc&label=npm"></a>
  <a href="https://github.com/abitech-dev/abitech-antibot-ui/actions/workflows/ci.yml"><img alt="Continuous integration" src="https://img.shields.io/github/actions/workflow/status/abitech-dev/abitech-antibot-ui/ci.yml?branch=main&style=flat&label=continuous%20integration"></a>
  <img alt="Web Component for any frontend" src="https://img.shields.io/badge/web_component-any%20frontend-29abe0?style=flat&logo=webcomponentsdotorg&logoColor=white">
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-2ea043?style=flat"></a>
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> &nbsp;|&nbsp;
  <a href="#usage">Usage</a> &nbsp;|&nbsp;
  <a href="#documentation">Documentation</a> &nbsp;|&nbsp;
  <a href="README.md">Español</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagramas/flujo-dark.svg">
  <img alt="The element shows the provider challenge, receives the token and sends it with the form to the server, which validates it with the package for its framework" src="docs/diagramas/flujo.svg">
</picture>

Adds Cloudflare Turnstile or Google reCAPTCHA to a form with a single tag,
in React, Vue, Angular, Astro or HTML. The token travels with the form and
the server validates it with `abitechdev/antibot-laravel` or
`abitechdev-antibot-django`.

## What it does

<table>
  <tr>
    <td width="50%" valign="top">
      <picture><source media="(prefers-color-scheme: dark)" srcset="docs/iconos/proveedores-dark.svg"><img alt="Providers" src="docs/iconos/proveedores.svg" width="28"></picture><br><strong>One tag, three providers</strong><br>Turnstile, reCAPTCHA v2 and v3 with the same element; change the <code>provider</code> attribute.
    </td>
    <td width="50%" valign="top">
      <picture><source media="(prefers-color-scheme: dark)" srcset="docs/iconos/frameworks-dark.svg"><img alt="Frameworks" src="docs/iconos/frameworks.svg" width="28"></picture><br><strong>Any frontend</strong><br>It is a Web Component: it works the same in React, Vue, Angular, Astro and HTML.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <picture><source media="(prefers-color-scheme: dark)" srcset="docs/iconos/formulario-dark.svg"><img alt="Form" src="docs/iconos/formulario.svg" width="28"></picture><br><strong>Travels with the form</strong><br>The token is sent as <code>cf-turnstile-response</code>, once, with no extra code.
    </td>
    <td width="50%" valign="top">
      <picture><source media="(prefers-color-scheme: dark)" srcset="docs/iconos/eventos-dark.svg"><img alt="Events" src="docs/iconos/eventos.svg" width="28"></picture><br><strong>Events and reset</strong><br><code>antibot-token</code>, <code>antibot-expired</code> and <code>reset()</code> for JSON forms.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <picture><source media="(prefers-color-scheme: dark)" srcset="docs/iconos/ligero-dark.svg"><img alt="Lightweight" src="docs/iconos/ligero.svg" width="28"></picture><br><strong>No dependencies</strong><br>Loads the provider script once and does not fail when imported during SSR.
    </td>
    <td width="50%" valign="top">
      <picture><source media="(prefers-color-scheme: dark)" srcset="docs/iconos/pruebas-dark.svg"><img alt="Tests" src="docs/iconos/pruebas.svg" width="28"></picture><br><strong>Tested in Chromium</strong><br>Tests run in a real browser, with doubles for every provider.
    </td>
  </tr>
</table>

## Quick start

```bash
npm install @abitechdev/antibot
```

```js
import '@abitechdev/antibot'
```

Or without npm, from jsDelivr:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@abitechdev/antibot@0/dist/index.js"></script>

<form method="post" action="/registro">
  <input name="email" type="email" required>
  <abitech-antibot sitekey="TU_CLAVE_PUBLICA" required></abitech-antibot>
  <button>Crear cuenta</button>
</form>
```

With `required`, the browser does not submit the form until there is a token.

## Usage

| Provider             | `provider`     | Form field              |
| -------------------- | -------------- | ----------------------- |
| Cloudflare Turnstile | `turnstile`    | `cf-turnstile-response` |
| reCAPTCHA v2         | `recaptcha_v2` | `g-recaptcha-response`  |
| reCAPTCHA v3         | `recaptcha_v3` | `g-recaptcha-response`  |

If the form is sent as JSON, the token arrives through the event:

```js
element.addEventListener('antibot-token', (event) => send(event.detail.token))
```

Each token works once: after sending it, `element.reset()` asks for another.

## Compatibility

| Frontend          | How to use it                                  |
| ----------------- | ---------------------------------------------- |
| HTML, Blade, Twig | `<script type="module">` from jsDelivr         |
| React 19          | the tag and `onantibot-token`                  |
| Vue 3             | `isCustomElement` and `@antibot-token`         |
| Angular           | `CUSTOM_ELEMENTS_SCHEMA` and `(antibot-token)` |
| Astro             | the tag and a `<script>` that imports it       |

## Documentation

| I want to…                                   | Document (Spanish)                                      |
| -------------------------------------------- | ------------------------------------------------------- |
| Use it in React, Vue, Angular, Astro or HTML | [frameworks.md](docs/frameworks.md)                     |
| See attributes, events and the CSP           | [referencia.md](docs/referencia.md)                     |
| Know why it is released this way             | [ADR 0001](docs/decisiones/0001-ramas-y-publicacion.md) |
| See changes by version                       | [CHANGELOG.md](CHANGELOG.md)                            |

## Contributing

The steps and what continuous integration checks are in
[CONTRIBUTING.md](CONTRIBUTING.md). To report a vulnerability, follow
[SECURITY.md](SECURITY.md).

## License

Copyright © 2026 ABItech Perú. MIT license, see [LICENSE](LICENSE).
