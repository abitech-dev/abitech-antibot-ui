# 0001. Ramas y publicación

- Estado: aceptada
- Fecha: 2026-12-01

## Contexto

Este repositorio es un paquete público de npm. No tiene servidor ni imagen
de Docker. Lo que se entrega es una versión en npm, que los proyectos
instalan o cargan desde jsDelivr. Solo la última versión recibe arreglos, y
nadie de fuera del equipo aprueba una entrega. Es la misma situación que
los paquetes antibot de Laravel y Django.

## Decisión

- **`branching/github-flow`.** `main` es la única rama larga. El trabajo
  va en `feature/*` o `fix/*`, siempre por PR, y `ci.yml` corre en cada PR.
- **`release/merge-to-main`, con changesets.** Cada PR visible trae su
  changeset. Al llegar a `main`, `release.yml` abre el PR de versión, que
  escribe el CHANGELOG; al unirlo, publica en npm con _trusted publishing_
  y procedencia, y crea la etiqueta y el release de GitHub.
- **`environments/local-prod`.** `local` es la PC o el proyecto que prueba
  el paquete y `prod` es la versión publicada en npm.

## Consecuencias

- Las mismas prácticas que los demás paquetes de abitech; changesets en
  lugar de editar el CHANGELOG a mano, como pide `tech/npm-package`.
- Una versión publicada no se vuelve a publicar; un arreglo sale en la
  siguiente.
- Si un día hay que mantener dos versiones a la vez, se revisa esta
  decisión con la skill `choosing-delivery-strategy`.
