# CLAUDE.md

## 1. Proyecto

**@abitechdev/antibot.** Web Component `<abitech-antibot>` que muestra
Cloudflare Turnstile o Google reCAPTCHA v2 y v3 en cualquier frontend
(React, Vue, Angular, Astro o HTML) y envía el token con el formulario.

- Genérico de Abitech y público en npm, con licencia MIT. Hermano de
  `abitechdev/antibot-laravel` (Composer) y `abitechdev-antibot-django`
  (PyPI), que validan en el servidor el campo `cf-turnstile-response` que
  este componente llena.
- Sin dependencias. Elemento asociado a formularios (`ElementInternals`):
  el token viaja con el `<form>` sin código del host.
- Idioma (excepción de `core/04` regla 3). Código en inglés; mensajes,
  docs y commits en español.

## 2. Comandos

```bash
npm ci
npm test                     # Vitest con happy-dom
npm run typecheck
npm run build                # dist/ con ESM y tipos
npm pack --dry-run           # lo que viaja al registro
npx changeset                # entrada de versión en cada PR visible
```

## 3. Puertas de calidad

La CI (`.github/workflows/ci.yml`) corre en cada PR y en cada push a
`main`: tipos, pruebas, compilación, `npm pack --dry-run`, `npm audit` y
gitleaks, en la Node mínima de `engines` y la LTS más reciente. Antes de
entregar, todas sin errores.

## 4. Lo que sorprende

1. **El componente no valida nada.** Solo obtiene el token; quien decide
   es el servidor con el paquete de su framework.
2. **El script del proveedor se carga una sola vez** por página, aunque
   haya varios componentes.
3. **Probado sin red.** Las pruebas usan un doble de `window.turnstile` y
   `window.grecaptcha`; nunca cargan el script real.

## 5. Configuración de Claude Code

Dónde va cada pieza, `core/06`; cómo se escribe, `core/08`. Proyecto en
**modo compartido**. `CLAUDE.md` y `.claude/` se versionan aquí, y su
versión vive en el repositorio privado `abitech-dev/_claude`, con el
perfil `typescript-package` en su `claude-sync.json`.

- `rules/core/`, `agents/`, `hooks/*.py` y las skills son copia de la base
  global. Se editan en `~/.claude` y llegan con `sync.py guardar global` y
  luego `sync.py restaurar abitech-antibot-ui`.
- Una buena práctica que convenga fijar se propone como cambio en su
  regla; nunca se aplica en silencio.

## 6. Despliegue

Un paquete no se despliega; se publica según `tech/npm-package.md` regla
5 y el ADR 0001. Changesets abre el PR de versión; al unirlo,
`release.yml` publica en npm con *trusted publishing* y procedencia. El
push pide confirmación (`settings.json`).
