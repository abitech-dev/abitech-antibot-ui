# Referencia

Atributos, propiedades y eventos de `<abitech-antibot>`.

## Atributos

| Atributo   | Por defecto        | Qué hace                                                               |
| ---------- | ------------------ | ---------------------------------------------------------------------- |
| `sitekey`  | —                  | Clave pública del proveedor. Obligatorio                               |
| `provider` | `turnstile`        | `turnstile`, `recaptcha_v2` o `recaptcha_v3`                           |
| `action`   | —                  | Acción que el servidor exige (en v3, `submit` si falta)                |
| `name`     | según el proveedor | Campo del formulario: `cf-turnstile-response` o `g-recaptcha-response` |
| `required` | —                  | El formulario no es válido hasta tener token                           |
| `theme`    | del proveedor      | `auto`, `light` o `dark`                                               |
| `size`     | del proveedor      | `normal`, `compact` o `flexible` (Turnstile)                           |
| `language` | del navegador      | Idioma del widget de Turnstile, como `es`                              |

Cambiar `provider`, `sitekey`, `action`, `theme`, `size` o `language` vuelve
a pintar el widget.

## Propiedades y métodos

| Miembro                               | Qué devuelve o hace                                          |
| ------------------------------------- | ------------------------------------------------------------ |
| `token`                               | El token vigente, o `null`                                   |
| `reset()`                             | Pide otro desafío y borra el token. Cada token sirve una vez |
| `form`, `validity`, `checkValidity()` | Como cualquier campo de formulario                           |

Reiniciar el formulario (`form.reset()`) también reinicia el widget.

## Eventos

Todos burbujean, así que se pueden escuchar en el formulario.

| Evento            | `detail`    | Cuándo                                   |
| ----------------- | ----------- | ---------------------------------------- |
| `antibot-token`   | `{ token }` | Se resolvió el desafío                   |
| `antibot-expired` | `null`      | El token venció                          |
| `antibot-error`   | `{ code }`  | El proveedor falló o falta configuración |

Códigos propios de `antibot-error`:

| Código             | Causa                                        |
| ------------------ | -------------------------------------------- |
| `missing-sitekey`  | Falta `sitekey`                              |
| `unknown-provider` | `provider` no es uno de los tres             |
| `script-failed`    | No cargó el script del proveedor (red o CSP) |
| `recaptcha-error`  | reCAPTCHA avisó un error                     |

Los demás son los de Turnstile, como `110200` (dominio no autorizado).

## Content Security Policy

| Proveedor | `script-src` y `frame-src`                           |
| --------- | ---------------------------------------------------- |
| Turnstile | `https://challenges.cloudflare.com`                  |
| reCAPTCHA | `https://www.google.com` y `https://www.gstatic.com` |
