# 005 · podcast-detail — Tareas

_Checklist derivada de `plan.md`. En cada pieza: test primero (rojo), implementación (verde) y, al cerrar el bloque, `lint`, `typecheck` y `test` en verde. Un commit Conventional por bloque._

## A. Funciones puras (formato y páginas)

- [x] Tests de `formatDate`: `d/M/aaaa` sin ceros de relleno, en UTC (medianoche, fin de año, fecha inválida).
- [x] Tests de `formatDuration`: `m:ss` bajo la hora, `h:mm:ss` desde la hora, redondeo hacia abajo, 0 y `null` → «—».
- [x] Tests de `clampPage`: ausente, vacía, no numérica, 0, negativa, decimal, fuera de rango y válida.
- [x] Tests de `getPageItems`: 7 páginas o menos (todas), muchas páginas (primera, última, actual y vecinas con puntos suspensivos) y extremos.
- [x] Implementar las cuatro funciones en `ui/format/` y `ui/pagination/`.
- [x] Verificar: `lint`, `typecheck` y `test` pasan.

## B. Hooks

- [x] Tests de `usePagination` (router en memoria): página desde `?page=`, corrección de valores inválidos, total de páginas, elementos de la página y sin reescribir la URL.
- [x] Tests de `usePodcastDetail`: compone el detalle desde la caché sin peticiones.
- [x] Implementar `usePagination` (constante de 20 por página) y `usePodcastDetail` (`useSuspenseQueries` y `buildPodcastDetail`).
- [x] Test e implementación de `useScrollIntoViewOnChange` (no actúa en el primer montaje; añade el stub de `scrollIntoView` a `tests/setup.ts`).
- [x] Verificar: `lint`, `typecheck` y `test` pasan.

## C. Componentes de presentación

- [x] Tests e implementación de `EpisodeCount` («Episodes: N»).
- [x] Tests e implementación de `PodcastSidebar`: portada con `alt` vacío, título, «by autor» y descripción, y enlaces solo si recibe `linkTo`.
- [x] Tests e implementación de `EpisodeRow` (título enlazado al episodio, fecha y duración formateadas) y `EpisodeTable` (cabeceras `th scope="col"` y filas).
- [x] Tests e implementación de `Pagination`: `nav` etiquetada, página actual con `aria-current`, extremos deshabilitados con `aria-disabled`, enlaces con `?page=` y sin render con una sola página.
- [x] CSS Modules con variables de `tokens.css` (añadir las que falten) y maquetación a dos columnas que se apilan.
- [x] Verificar: `lint`, `typecheck` y `test` pasan.

## D. Caché, loader y errores

- [x] Test de `createAppQueryClient`: no registra `PodcastNotFoundError` y sigue registrando el resto; implementar el ajuste.
- [x] Tests de `createPodcastDetailLoader`: llena la caché con las dos consultas en paralelo, 404 si el id no está en el listado o el lookup no lo conoce, y propaga otros fallos.
- [x] Implementar `createPodcastDetailLoader`.
- [x] Tests e implementación de `RouteErrorBoundary` (404 → `NotFoundPage`, cualquier otro error → `ErrorPage`).
- [x] Verificar: `lint`, `typecheck` y `test` pasan.

## E. Página y rutas

- [ ] Tests de `PodcastDetailPage`: barra lateral, contador, tabla paginada, nota de episodios descargados y subida a la tabla al cambiar de página.
- [ ] Implementar `PodcastDetailPage` (solo ensambla) y sustituir el placeholder.
- [ ] Cablear el loader en `createRoutes` y usar `RouteErrorBoundary` como `errorElement`; adaptar `routes.test.tsx`.
- [ ] Adaptar `navigation.test.tsx` y los tests de la 004 que usaban el placeholder o el id sin lookup (pasar por «Switched on Pop»).
- [ ] Verificar: `lint`, `typecheck` y `test:coverage` pasan (≥ 80 %).

## F. Integración

- [ ] `tests/integration/podcast-detail.test.tsx`: barra lateral, «Episodes: N» y tabla con formatos; navegación al episodio.
- [ ] Paginación con una fixture ampliada en memoria (45 episodios): 3 páginas, `?page=2` en la URL, anterior y siguiente, «atrás», `?page=99` y `?page=abc`, y la nota de episodios descargados.
- [ ] Errores: id desconocido → «Not found» con cabecera y consola limpia; un 500 → `ErrorPage` con una sola entrada en consola.
- [ ] Caché: con el listado ya cacheado solo se pide el lookup; el indicador está activo mientras se retiene la respuesta.
- [ ] Verificar: `lint`, `typecheck` y `test:coverage` pasan.

## G. E2E (Playwright)

- [ ] Ampliar `e2e/fixtures.ts` con el lookup (y una versión con más episodios para paginar).
- [ ] `e2e/podcast-detail.spec.ts`: listado → detalle → episodio sin recargar, paginación por la URL, id desconocido → «Not found», columnas que se apilan al estrechar y consola limpia.
- [ ] Actualizar `navigation.spec.ts` al detalle real.
- [ ] Verificar: `test:e2e` pasa.

## H. Verificación visual y documentación

- [ ] Comparar con el mockup en Chrome con datos reales (ancho máximo y estrecho), incluidas descripciones largas, y ajustar el punto de apilado.
- [ ] Comprobar la consola limpia en `dev` y `preview` y el flujo real contra iTunes.
- [ ] Actualizar README (vista de detalle y paginación), `AGENTS.md` si cambia algo y marcar los criterios de `spec.md`.

## I. Cierre

- [ ] `npm ci` limpio y `format:check`, `lint`, `typecheck`, `test:coverage`, `build` y `test:e2e` en verde.
- [ ] PR a `develop`, CI en verde y merge con `--no-ff`.
- [ ] Release `release/0.5.0` → `main`, tag `v0.5.0`, back-merge a `develop` y borrar ramas.
- [ ] Mover la feature a "Hecho" en `../../constitution/roadmap.md`.
