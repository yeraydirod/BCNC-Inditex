# 009 · docs-and-polish — Tareas

_Checklist derivada de `plan.md`. En cada bloque con código: test primero (rojo), implementación (verde) y, al cerrar, `lint`, `typecheck` y `test` en verde. Un commit Conventional por bloque._

## A. Correcciones de pulido

- [x] Test de regresión de la tabla (E2E `e2e/layout.spec.ts`, con el CSS real: un test de jsdom no ve los estilos): cabeceras y celdas de Fecha y Duración con la misma alineación (falla con el código actual).
- [x] Alinear a la izquierda cabeceras y celdas (`EpisodeTable.module.css` y `EpisodeRow.module.css`).
- [x] Test de la cabecera pegajosa (E2E: queda en `top: 0` tras hacer scroll).
- [x] Hacer la cabecera pegajosa en `Header.module.css`.
- [x] Comprobar en Chrome que no tapa contenido al hacer scroll a un elemento (`useScrollIntoViewOnChange`), que el indicador se ve desde cualquier posición y que aguanta zoom 200 % y 400 %; añadir `scroll-margin-top` si hace falta.
- [x] Verificar: `lint`, `typecheck`, `test` y `test:e2e` en verde.

## B. Herramientas y E2E

- [x] Script `build:dev` (`vite build --mode development --minify false --outDir dist-dev`); comprobado: genera `dist-dev` sin minimizar, pero con React en modo desarrollo (1148 kB frente a 405 kB) y sin avisos en consola; ignorarlo en git, Prettier y ESLint.
- [x] `repository` y `homepage` en `package.json` (sin nombre ni correo del autor).
- [x] E2E `e2e/journey.spec.ts` (primero rojo): listado → filtro → podcast → página 2 → episodio → vuelta al podcast por la barra lateral → vuelta al listado por la cabecera, sin recargar el documento y con la consola limpia.
- [x] Verificar: `lint`, `typecheck`, `test` y `test:e2e` en verde.

## C. Medidas y revisión

- [x] Medir y anotar fuera del repo: tests por nivel y cobertura, tamaño del build, peso de las respuestas de iTunes y peticiones evitadas por la caché (con fecha).
- [x] Revisión responsive de las tres vistas en 320, 375, 768, 1024, 1280 y 1920 px con datos reales sobre el build de producción: desbordes horizontales por script y revisión visual; correcciones solo pequeñas y locales (si algo cambia el diseño de una vista, parar y consultar).
- [x] Pasada manual de accesibilidad sobre el build final: teclado, orden de foco, nombres accesibles y zoom.

## D. README y ficheros

- [x] Reescribir `README.md` con las 18 secciones del plan, las medidas y ejemplos copiados de ficheros reales, incluida la tabla de los 20 criterios con evidencia y los puntos débiles, y Lighthouse como mejora futura no realizada.
- [x] Comprobar lo escrito: script puntual de rutas y enlaces (no se versiona), cotejo de ejemplos con el código y última pasada de cada cifra.
- [x] Poner al día `AGENTS.md`, la plantilla de PR, la constitución y el roadmap; revisar `git ls-files` por sobrantes y `npm audit`.
- [x] Marcar los criterios de `spec.md` y pasar su estado a «implementado».

## E. Cierre y release

- [x] `npm ci` limpio y `format:check`, `lint`, `typecheck`, `test:coverage`, `build` y `test:e2e` en verde.
- [ ] PR a `develop`, CI en verde y merge con `--merge`.
- [ ] `release/1.0.0` → `main`, tag `v1.0.0`, back-merge a `develop` y borrar ramas.
- [ ] Comprobar el despliegue desde `main` y la URL pública.
- [ ] GitHub Release `v1.0.0` solo con confirmación del autor.
- [ ] Mover la feature a «Hecho» en `../../constitution/roadmap.md`.
