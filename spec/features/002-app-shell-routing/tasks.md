# 002 · app-shell-routing — Tareas

_Checklist derivada de `plan.md`. En cada pieza: test primero (rojo), implementación (verde) y, al cerrar el bloque, `lint`, `typecheck` y `test` en verde. Un commit Conventional por bloque._

## A. Dependencia y utilidades de test

- [x] Instalar `react-router@8.5.x` y confirmar que `npm ci` sigue sin conflictos de peer dependencies.
- [x] Crear `tests/utils/renderWithRouter.tsx`: monta un componente dentro de un data router en memoria, con `basename` y entradas iniciales opcionales.
- [x] Verificar: `lint`, `typecheck` y `test` pasan.

## B. Hook `useIsNavigating`

- [x] Test con `renderHook` y un loader controlado: `false` en reposo, `true` mientras el loader está pendiente y `false` al resolver.
- [x] Implementar `src/shared/ui/hooks/useIsNavigating.ts`.

## C. `NavigationIndicator`

- [x] Tests: oculto cuando `isActive` es `false`, visible cuando es `true`, y región `role="status"` siempre presente con el texto «Loading» solo al estar activo.
- [x] Implementar `src/shared/ui/NavigationIndicator/` (componente, `.module.css`, `index.ts`): círculo azul con pulso, texto solo para lectores de pantalla y `prefers-reduced-motion` respetado.

## D. `Header`

- [x] Tests: el título «Podcaster» es un enlace a `/`, respeta el `basename`, y pinta el contenido del slot de la derecha.
- [x] Implementar `src/shared/ui/Header/` según el mockup (título azul a la izquierda, separador inferior), con variables de `tokens.css`.

## E. `NotFoundPage`

- [x] Tests: muestra «404» y el mensaje, y el enlace «GO HOME» apunta a `/`.
- [x] Implementar `src/shared/ui/NotFoundPage/`: «404», «This episode wandered off the playlist.» y «GO HOME».

## F. Páginas placeholder

- [x] Tests de `PodcastListPage`, `PodcastDetailPage` y `EpisodeDetailPage`: encabezado, parámetros leídos con `useParams` y enlace de ejemplo hacia la siguiente vista.
- [x] Implementar las tres en `src/modules/podcasts/ui/pages/`, con los enlaces marcados como provisionales en el código.

## G. `AppLayout`, rutas y router

- [x] Test de `AppLayout`: pinta el `Header`, el contenido del `Outlet` y alimenta el indicador con `useIsNavigating`.
- [x] Implementar `src/app/AppLayout/` con contenedor centrado y ancho máximo.
- [x] Crear `src/app/routes.tsx` (layout como ruta padre y `*` para «Not found»), sin exportar componentes.
- [x] Tests de `createAppRouter`: usa el `basename` recibido y lanza un error claro si no empieza por `/`.
- [x] Implementar `src/app/router.tsx` con `createAppRouter(basename)`.

## H. Base y arranque

- [x] Configurar `vite.config.ts`: `base` desde `VITE_BASE_PATH` (por defecto `/`), con error claro si no empieza por `/`.
- [x] Crear `.env.example` documentando `VITE_BASE_PATH`.
- [x] Actualizar `src/app/main.tsx`: `RouterProvider` (de `react-router/dom`) con `createAppRouter(import.meta.env.BASE_URL)`.
- [x] Verificar a mano: `VITE_BASE_PATH=/BCNC-Inditex/ npm run build && npm run preview` sirve y navega bajo `/BCNC-Inditex/`.

## I. Retirar andamiaje de la 001

- [x] Eliminar `src/shared/ui/Greeting/` y `src/app/App.tsx`.
- [x] Mover los tests de ejemplo de MSW a `tests/integration/msw.test.ts` (se mantienen hasta la 003) y borrar `tests/integration/app.test.tsx`.
- [x] Verificar: `lint`, `typecheck`, `test:coverage` (umbral del 80 %) y `build` pasan.

## J. Integración y E2E

- [x] `tests/integration/navigation.test.tsx` con las rutas reales en un router en memoria:
  - [x] las tres rutas renderizan su vista dentro del layout;
  - [x] una URL inexistente muestra «Not found» y GO HOME vuelve a `/`;
  - [x] el título de la cabecera lleva a `/` desde cualquier vista;
  - [x] con `basename` `/BCNC-Inditex/` las rutas y los enlaces funcionan;
  - [x] el indicador aparece mientras un loader controlado está pendiente y desaparece al resolverse.
- [x] Actualizar `e2e/smoke.spec.ts` al nuevo shell.
- [x] `e2e/navigation.spec.ts`:
  - [x] recorrido `/` → detalle → episodio → título → `/` sin recargar el documento (marca en `window` que sobrevive);
  - [x] abrir directamente `/podcast/123`;
  - [x] una URL inexistente muestra «Not found»;
  - [x] consola limpia durante todo el recorrido.

## K. Verificación visual y documentación

- [x] Comparar cabecera, layout, indicador y página «Not found» con los mockups del enunciado en el navegador, y comprobar `prefers-reduced-motion`.
- [x] Verificar la consola limpia en `dev` y en `preview`.
- [x] Actualizar el README: rutas, variable `VITE_BASE_PATH` y por qué el indicador no se ve hasta que haya carga de datos.
- [x] Instalación limpia y todos los comandos de la CI en local: `npm ci`, `format:check`, `lint`, `typecheck`, `test:coverage`, `build` y `test:e2e`.

## L. PR y release

- [x] Abrir la PR `feature/002-app-shell-routing` → `develop` y comprobar que la CI queda en verde.
- [x] Fusionar con merge commit (`--no-ff`).
- [x] `release/0.2.0` → PR a `main`, tag `v0.2.0` y back-merge a `develop`.

## Cierre

- [x] Validar contra los criterios de aceptación de `spec.md` y marcarlos `[x]`.
- [x] Mover la feature a "Hecho" en `../../constitution/roadmap.md`.
