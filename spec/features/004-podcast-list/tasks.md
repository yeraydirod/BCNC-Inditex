# 004 · podcast-list — Tareas

_Checklist derivada de `plan.md`. En cada pieza: test primero (rojo), implementación (verde) y, al cerrar el bloque, `lint`, `typecheck` y `test` en verde. Un commit Conventional por bloque._

## A. Páginas genéricas (`shared/ui`)

- [x] Tests de `EmptyState` (muestra el mensaje recibido) y de `ErrorPage` (titular, mensaje y enlace `GO HOME` a `/`).
- [x] Implementar `EmptyState` y `ErrorPage` con CSS Modules y variables de `tokens.css`.
- [x] Verificar: `lint`, `typecheck` y `test` pasan.

## B. Estado del filtro (Context)

- [x] Tests del proveedor y del hook de estado: valor inicial vacío, actualización, y error claro fuera del proveedor.
- [x] Implementar `podcastFilterContext.ts`, `PodcastFilterProvider.tsx` y `usePodcastFilterState.ts`.
- [x] Añadir el proveedor a `AppProviders` y adaptar su test.
- [x] Verificar: `lint`, `typecheck` y `test` pasan.

## C. Hooks

- [x] Tests de `usePodcasts` (devuelve el listado desde la caché sin estado de carga).
- [x] Tests de `usePodcastFilter`: título, autor, mayúsculas, acentos, texto vacío, y el texto se conserva al remontar el consumidor.
- [x] Tests de `useResetFilterOnArrival`: vacía con PUSH/REPLACE y conserva con POP.
- [x] Implementar `usePodcasts`, `usePodcastFilter` y `useResetFilterOnArrival` (resolver la regla `react-hooks/set-state-in-effect` si salta, según el plan).
- [x] Verificar: `lint`, `typecheck` y `test` pasan.

## D. Componentes de presentación

- [x] Tests de `PodcastCard`: título, «Author: …», enlace a `/podcast/:id`, `alt` vacío, `loading="lazy"` y dimensiones de la portada.
- [x] Implementar `PodcastCard` (portada redonda de 96 px que sobresale, título en mayúsculas centrado).
- [x] Tests e implementación de `PodcastGrid`: una `li` por podcast dentro de una lista, y `auto-fill` con ancho mínimo de 13 rem.
- [x] Tests e implementación de `FilterInput`: etiqueta accesible, placeholder «Filter podcasts…», valor controlado y evento de escritura.
- [x] Tests e implementación de `ResultsBadge`: muestra el número y lo anuncia con `aria-live="polite"`.
- [x] Añadir a `tokens.css` los tokens que falten.
- [x] Verificar: `lint`, `typecheck` y `test` pasan.

## E. Loader y página

- [x] Tests de `createPodcastListLoader`: llena la caché, devuelve `null`, respeta las 24 h y propaga el fallo.
- [x] Implementar `createPodcastListLoader`.
- [x] Tests de `PodcastListPage`: ensambla filtro, contador y rejilla; «No data» con listado vacío; mensaje de sin coincidencias con contador 0.
- [x] Implementar `PodcastListPage` (solo ensambla) y exportarla.
- [x] Verificar: `lint`, `typecheck` y `test` pasan.

## F. Rutas, router y arranque

- [x] Tests de `createRoutes(deps)` y de `AppLayoutFallback` (cabecera con el indicador activo).
- [x] Implementar `createRoutes`, `AppLayoutFallback`, `HydrateFallback`, `errorElement` en ruta pathless bajo el layout, `createAppRouter(basename, deps)` y el cableado en `main.tsx`.
- [x] Adaptar los tests de la 002 (`router.test.ts`, `AppLayout`, `navigation.test.tsx`) a `createRoutes` con dependencias reales sobre MSW; probar el indicador reteniendo la respuesta de iTunes.
- [x] Eliminar el enlace provisional del placeholder.
- [x] Verificar: `lint`, `typecheck` y `test:coverage` pasan (≥ 80 %).

## G. Integración

- [x] Crear `tests/utils/renderApp.tsx` (rutas reales y proveedores con `createAppDependencies(null)`).
- [x] `tests/integration/podcast-list.test.tsx`: 100 tarjetas con enlaces correctos; filtro inmediato por título y autor con contador; «tiesto» encuentra «Tiësto»; listado vacío → «No data»; sin coincidencias → mensaje y contador 0.
- [x] Integración de errores: un 500 muestra `ErrorPage` con cabecera, registra el error una sola vez y `GO HOME` reintenta.
- [x] Integración de navegación: el filtro se conserva con «atrás» y se vacía al volver por el título; el indicador está activo mientras se retiene la respuesta; la segunda visita no hace peticiones.
- [x] Verificar: `lint`, `typecheck` y `test:coverage` pasan.

## H. E2E (Playwright)

- [ ] Crear `e2e/fixtures.ts` con `mockItunes(page)` que intercepta iTunes con las fixtures.
- [ ] Actualizar `smoke` y `navigation` y añadir `podcast-list.spec.ts`: 100 tarjetas, filtro y contador reactivos, navegación al detalle sin recargar, menos columnas al estrechar, y página de error ante un fallo de red con consola solo con el error esperado.
- [ ] Verificar: `test:e2e` pasa.

## I. Verificación visual y de rendimiento

- [ ] Comparar con el mockup en Chrome (ancho máximo, 3, 2 y 1 columnas) y ajustar el ancho mínimo de tarjeta si hace falta.
- [ ] Medir el repintado del filtro y documentar el resultado; añadir `useDeferredValue` solo si supera ~16 ms.
- [ ] Comprobar la consola limpia en `dev` y `preview`, y el flujo real contra iTunes.

## J. Documentación y cierre

- [ ] Actualizar README (rutas, estado del filtro, medida del filtro) y `AGENTS.md` si cambia alguna decisión.
- [ ] Validar contra los criterios de aceptación de `spec.md` y marcarlos.
- [ ] `npm ci` limpio y `format:check`, `lint`, `typecheck`, `test:coverage`, `build` y `test:e2e` en verde.
- [ ] PR a `develop`, CI en verde y merge con `--no-ff`.
- [ ] Release `release/0.4.0` → `main`, tag `v0.4.0`, back-merge a `develop` y borrar ramas.
- [ ] Mover la feature a "Hecho" en `../../constitution/roadmap.md`.
