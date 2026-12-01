# Contribuir

Gracias por querer mejorar el paquete. Esta guía resume lo que revisa la
integración continua, para que tu PR pase a la primera.

## Preparar el entorno

```bash
git clone https://github.com/abitech-dev/abitech-antibot-ui.git
cd abitech-antibot-ui
npm ci
npx playwright install chromium
npm run verify
```

`verify` corre Biome, los tipos, la compilación y las pruebas, que van en
Chromium con dobles de Turnstile y reCAPTCHA, sin red.

## Antes de abrir el PR

- Cada cambio de comportamiento lleva su prueba en `test/`.
- Sin dependencias de ejecución: el paquete se carga también desde un CDN.
- Importar el paquete en Node no debe fallar, porque los frameworks con SSR
  lo hacen.
- Un cambio que nota quien usa el paquete trae su changeset:
  `npm run changeset`.

## Mensajes de commit

Se usan [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/),
como `feat(element): aceptar hCaptcha` o `fix(recaptcha): renovar el token`.

## Publicación

Las versiones siguen [SemVer](https://semver.org/lang/es/) y las maneja
changesets.

1. Al unir a `main` un PR con changesets, la Action abre el PR
   `chore(release): versionar el paquete` con la versión y el CHANGELOG.
2. Al unir ese PR, la Action publica en npm con _trusted publishing_ y
   procedencia, y crea la etiqueta y el release de GitHub.
