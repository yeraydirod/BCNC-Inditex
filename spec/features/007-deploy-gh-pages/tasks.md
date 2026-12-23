# 007 · deploy-gh-pages — Tareas

_Checklist derivada de `plan.md`. En cada pieza: test primero (rojo) cuando aplica, implementación (verde) y, al cerrar el bloque, `lint`, `typecheck` y `test` en verde. Un commit Conventional por bloque._

## A. Script y comando de build de Pages

- [x] Tests de `scripts/add-404.mjs` (con un directorio temporal): crea `404.html` idéntico a `index.html`, usa `dist` por defecto, acepta otro directorio por parámetro y falla con un mensaje claro si no hay `index.html`.
- [x] Implementar `scripts/add-404.mjs` y el script npm `build:pages` (`vite build` y después `add-404.mjs`).
- [x] Ajustar ESLint, Prettier y `.gitignore` si hace falta (`scripts/`, `dist-pages`).
- [x] Verificar: `lint`, `typecheck` y `test` pasan.

## B. E2E con prefijo

- [x] Segundo `webServer` en `playwright.config.ts`: compila con `VITE_BASE_PATH=/BCNC-Inditex/` en `dist-pages` y lo sirve en el puerto 4174.
- [x] Proyectos `chrome` (ignora `e2e/pages/`) y `chrome-pages` (solo `e2e/pages/`, con `baseURL` bajo el prefijo).
- [x] `e2e/pages/base-path.spec.ts`: portada con scripts, CSS y enlaces bajo el prefijo.
- [x] Navegación en cliente sin recargar el documento y sin `#` en las URLs.
- [x] Enlaces directos a un podcast y a un episodio, y URL desconocida bajo el prefijo → «Not found».
- [x] `404.html` idéntico a `index.html` y consola limpia en todos los casos.
- [x] Ejecutar `npm run test:e2e` (17 existentes más los nuevos), varias veces para descartar inestabilidad.

## C. Workflow de despliegue

- [x] `.github/workflows/deploy.yml`: disparadores `push` a `main` y `workflow_dispatch`, `concurrency: pages` sin cancelar y `contents: read` por defecto.
- [x] Job `build`: `npm ci`, `build:pages` con `VITE_BASE_PATH=/BCNC-Inditex/` y `upload-pages-artifact@v5` sobre `dist`.
- [x] Job `deploy`: `pages: write` e `id-token: write`, `environment: github-pages` con su URL y `deploy-pages@v5`.
- [x] Validar la sintaxis del workflow en local y que `format:check` lo acepta.

## D. Documentación

- [x] README: sección «Despliegue» (cómo se publica, configuración de Pages y del _environment_, probar el prefijo en local y limitación del `404.html`).
- [x] Actualizar `.env.example`, `AGENTS.md` y la constitución solo si algo cambia.

## E. Verificación local y PR

- [x] `npm ci` limpio y `format:check`, `lint`, `typecheck`, `test:coverage`, `build` y `test:e2e` en verde.
- [ ] PR a `develop`, CI en verde y merge con `--no-ff`.

## F. Ensayo desde `develop`

- [x] Lanzar `deploy.yml` a mano desde `develop` y comprobar que el despliegue termina bien.
- [x] Verificar la URL pública en Chrome con iTunes real: listado, filtro, podcast, episodio, recarga en una ruta interior, URL desconocida (el `404.html` real de Pages) y audio. Consola limpia salvo el 404 del documento en rutas interiores (limitación aceptada, documentada).
- [x] Corregir lo que falle (en una rama nueva, sin tocar `main`).

## G. Cierre y release

- [x] **Con tu «sí» explícito:** cambiar la regla de ramas del _environment_ `github-pages` para que solo `main` pueda desplegar (añadir `main`, quitar `develop`).
- [x] Release `release/0.7.0` → `main`, tag `v0.7.0`, back-merge a `develop` y borrar ramas.
- [x] Comprobar que el despliegue desde `main` termina bien y volver a verificar la URL pública.
- [x] Marcar los criterios de `spec.md`, pasar su estado a «implementado» y mover la feature a «Hecho» en `../../constitution/roadmap.md`.
