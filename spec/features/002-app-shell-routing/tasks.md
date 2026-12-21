# 002 · app-shell-routing — Tareas

_Checklist derivada de `plan.md`. En cada pieza: test primero (rojo), implementación (verde) y, al cerrar el bloque, `lint`, `typecheck` y `test` en verde. Un commit Conventional por bloque._

## A. Dependencia y utilidades de test

- [ ] Instalar `react-router@8.5.x` y confirmar que `npm ci` sigue sin conflictos de peer dependencies.
- [ ] Crear `tests/utils/renderWithRouter.tsx`: monta un componente dentro de un data router en memoria, con `basename` y entradas iniciales opcionales.
- [ ] Verificar: `lint`, `typecheck` y `test` pasan.

## B. Hook `useIsNavigating`

- [ ] Test con `renderHook` y un loader controlado: `false` en reposo, `true` mientras el loader está pendiente y `false` al resolver.
- [ ] Implementar `src/shared/ui/hooks/useIsNavigating.ts`.

## C. `NavigationIndicator`

- [ ] Tests: oculto cuando `isActive` es `false`, visible cuando es `true`, y región `role="status"` siempre presente con el texto «Loading» solo al estar activo.
- [ ] Implementar `src/shared/ui/NavigationIndicator/` (componente, `.module.css`, `index.ts`): círculo azul con pulso, texto solo para lectores de pantalla y `prefers-reduced-motion` respetado.

## D. `Header`

- [ ] Tests: el título «Podcaster» es un enlace a `/`, respeta el `basename`, y pinta el contenido del slot de la derecha.
- [ ] Implementar `src/shared/ui/Header/` según el mockup (título azul a la izquierda, separador inferior), con variables de `tokens.css`.

## E. `NotFoundPage`

- [ ] Tests: muestra «404» y el mensaje, y el enlace «GO HOME» apunta a `/`.
- [ ] Implementar `src/shared/ui/NotFoundPage/`: «404», «This episode wandered off the playlist.» y «GO HOME».

## F. Páginas placeholder

- [ ] Tests de `PodcastListPage`, `PodcastDetailPage` y `EpisodeDetailPage`: encabezado, parámetros leídos con `useParams` y enlace de ejemplo hacia la siguiente vista.
- [ ] Implementar las tres en `src/modules/podcasts/ui/pages/`, con los enlaces marcados como provisionales en el código.

## G. `AppLayout`, rutas y router

- [ ] Test de `AppLayout`: pinta el `Header`, el contenido del `Outlet` y alimenta el indicador con `useIsNavigating`.
- [ ] Implementar `src/app/AppLayout/` con contenedor centrado y ancho máximo.
- [ ] Crear `src/app/routes.tsx` (layout como ruta padre y `*` para «Not found»), sin exportar componentes.
- [ ] Tests de `createAppRouter`: usa el `basename` recibido y lanza un error claro si no empieza por `/`.
- [ ] Implementar `src/app/router.tsx` con `createAppRouter(basename)`.

## H. Base y arranque

- [ ] Configurar `vite.config.ts`: `base` desde `VITE_BASE_PATH` (por defecto `/`), con error claro si no empieza por `/`.
- [ ] Crear `.env.example` documentando `VITE_BASE_PATH`.
- [ ] Actualizar `src/app/main.tsx`: `RouterProvider` (de `react-router/dom`) con `createAppRouter(import.meta.env.BASE_URL)`.
- [ ] Verificar a mano: `VITE_BASE_PATH=/BCNC-Inditex/ npm run build && npm run preview` sirve y navega bajo `/BCNC-Inditex/`.

## I. Retirar andamiaje de la 001

- [ ] Eliminar `src/shared/ui/Greeting/` y `src/app/App.tsx`.
- [ ] Mover los tests de ejemplo de MSW a `tests/integration/msw.test.ts` (se mantienen hasta la 003) y borrar `tests/integration/app.test.tsx`.
- [ ] Verificar: `lint`, `typecheck`, `test:coverage` (umbral del 80 %) y `build` pasan.

## J. Integración y E2E

- [ ] `tests/integration/navigation.test.tsx` con las rutas reales en un router en memoria:
  - [ ] las tres rutas renderizan su vista dentro del layout;
  - [ ] una URL inexistente muestra «Not found» y GO HOME vuelve a `/`;
  - [ ] el título de la cabecera lleva a `/` desde cualquier vista;
  - [ ] con `basename` `/BCNC-Inditex/` las rutas y los enlaces funcionan;
  - [ ] el indicador aparece mientras un loader controlado está pendiente y desaparece al resolverse.
- [ ] Actualizar `e2e/smoke.spec.ts` al nuevo shell.
- [ ] `e2e/navigation.spec.ts`:
  - [ ] recorrido `/` → detalle → episodio → título → `/` sin recargar el documento (marca en `window` que sobrevive);
  - [ ] abrir directamente `/podcast/123`;
  - [ ] una URL inexistente muestra «Not found»;
  - [ ] consola limpia durante todo el recorrido.

## K. Verificación visual y documentación

- [ ] Comparar cabecera, layout, indicador y página «Not found» con los mockups del enunciado en el navegador, y comprobar `prefers-reduced-motion`.
- [ ] Verificar la consola limpia en `dev` y en `preview`.
- [ ] Actualizar el README: rutas, variable `VITE_BASE_PATH` y por qué el indicador no se ve hasta que haya carga de datos.
- [ ] Instalación limpia y todos los comandos de la CI en local: `npm ci`, `format:check`, `lint`, `typecheck`, `test:coverage`, `build` y `test:e2e`.

## L. PR y release

- [ ] Abrir la PR `feature/002-app-shell-routing` → `develop` y comprobar que la CI queda en verde.
- [ ] Fusionar con merge commit (`--no-ff`).
- [ ] `release/0.2.0` → PR a `main`, tag `v0.2.0` y back-merge a `develop`.

## Cierre

- [ ] Validar contra los criterios de aceptación de `spec.md` y marcarlos `[x]`.
- [ ] Mover la feature a "Hecho" en `../../constitution/roadmap.md`.
