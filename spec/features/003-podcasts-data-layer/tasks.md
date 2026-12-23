# 003 · podcasts-data-layer — Tareas

_Checklist derivada de `plan.md`. En cada pieza: test primero (rojo), implementación (verde) y, al cerrar el bloque, `lint`, `typecheck` y `test` en verde. Un commit Conventional por bloque._

## A. Dependencias, fixtures y MSW

- [x] Instalar `@tanstack/react-query` y `@tanstack/query-persist-client-core` con versión exacta (5.108.x, sin `^`), confirmar que `npm ci` sigue limpio e identificar qué paquete causa el aviso `allow-scripts`.
- [x] Guardar fixtures reales de iTunes en `tests/fixtures/itunes/`: `top-podcasts.json` (100 entradas), `podcast-lookup.json` (el podcast más 20 episodios) y `podcast-lookup-empty.json` (`resultCount: 0`).
- [x] Sustituir los handlers de ejemplo de `tests/msw/handlers.ts` por los de iTunes (listado y lookup) con esas fixtures.
- [x] Adaptar `tests/integration/msw.test.ts` a los handlers nuevos (interceptar, sobrescribir con `server.use` y fallar sin handler).
- [x] Verificar: `lint`, `typecheck` y `test` pasan.

## B. Dominio

- [x] Implementar `podcast.ts` (`Podcast`, `Episode`, `PodcastEpisodes`, `PodcastDetail`), `podcastRepository.ts` (puerto) y `errors.ts` (`PodcastNotFoundError`).
- [x] Test de `PodcastNotFoundError` (mensaje con el id y `instanceof`).
- [x] Verificar que la regla de capas impide que `domain` importe cualquier cosa externa.

## C. Aplicación (funciones puras)

- [x] Tests de `filterPodcasts`: título, autor, mayúsculas, acentos («tiesto» encuentra «Tiësto»), cadena vacía y sin coincidencias.
- [x] Implementar `filterPodcasts` con su normalización de texto.
- [x] Tests de `buildPodcastDetail`: combina la entrada del listado con los episodios (descripción, `largeImageUrl` con respaldo, `episodeCount`) y lanza `PodcastNotFoundError` si el podcast no está en el listado.
- [x] Implementar `buildPodcastDetail`.
- [x] Tests e implementación de `findEpisode` (encontrado y no encontrado).

## D. Cliente HTTP

- [x] Tests de `httpClient`: devuelve el JSON, lanza `HttpError` con el estado y la URL ante un error HTTP, y un error descriptivo si el cuerpo no es JSON.
- [x] Implementar `src/shared/infrastructure/httpClient.ts` con el `fetch` inyectable.

## E. Mappers y guards de iTunes

- [x] Crear `urls.ts`. Se descarta `dto.ts`: los guards leen cada campo y devuelven ya el tipo validado, así que una interfaz de DTO duplicaría la forma sin validar nada.
- [x] Tests de `guards` y `mapTopPodcasts`: 100 podcasts desde la fixture real (id, título, autor, imagen de 170 px elegida por `height`, descripción) y errores descriptivos ante formas inesperadas (sin `feed.entry`, entrada sin id, etc.).
- [x] Implementar `guards.ts`, `UnexpectedResponseError.ts` y `mapTopPodcasts` en `mappers.ts`.
- [x] Tests de `mapPodcastEpisodes`: episodios desde la fixture real, `episodeCount` desde `trackCount`, y tolerancia a la ausencia de duración, de audio y de descripción; error si `results` no es una lista o el primer resultado no es un podcast.
- [x] Implementar `mapPodcastEpisodes`.

## F. Repositorio iTunes

- [x] Tests con un `httpClient` falso: pide el listado y el lookup (`limit=200`) y mapea el resultado; con un lookup vacío propaga `PodcastNotFoundError` (que lanza `mapPodcastEpisodes`). La codificación del id se prueba en `urls.test.ts`.
- [x] Implementar `createItunesPodcastRepository(http)`.

## G. Almacenamiento y persister

- [x] Crear `cacheConfig.ts` (`DAY_MS`, `CACHE_PREFIX`, `CACHE_BUSTER`).
- [x] Tests de `localStorageAdapter`: lee, escribe y borra; `entries()` devuelve solo las claves con el prefijo; funciona sin `localStorage` (ausente o con `SecurityError`); una escritura fallida se registra con `console.error` y no se propaga.
- [x] Implementar `localStorageAdapter.ts`.
- [x] Tests de `queryPersister`: una entrada corrupta se registra y se descarta, y una caducada o con otro `buster` se elimina con `persisterGc`.
- [x] Implementar `queryPersister.ts` sobre `experimental_createQueryPersister` (tipado con `<string>`).

## H. `QueryClient` de la app

- [x] Tests de `createAppQueryClient`: `staleTime` y `gcTime` de 24 h, `retry: false`, sin revalidación al enfocar ni al reconectar, y `QueryCache.onError` escribe mensaje y traza con `console.error`.
- [x] Implementar `src/app/queryClient.ts`.

## I. Contexto y consultas

- [x] Tests de `PodcastRepositoryContext`: el hook devuelve el repositorio inyectado y lanza un error claro fuera del proveedor.
- [x] Implementar `PodcastRepositoryContext.tsx`.
- [x] Tests de `podcastQueries`: claves `['podcasts','top']` y `['podcasts','episodes', id]`, y la función de cada consulta llama a la operación correcta del repositorio.
- [x] Implementar `podcastQueries.ts` (`queryOptions`).

## J. Cableado

- [x] Test de `AppProviders`: entrega el cliente y el repositorio a sus hijos.
- [x] Implementar `AppProviders.tsx` y actualizar `src/app/main.tsx`: crea almacenamiento, persister y cliente, llama a `persisterGc()` una vez (con el error capturado y registrado) y monta los proveedores alrededor del router.
- [x] Verificar: `lint`, `typecheck`, `test:coverage` (umbral del 80 %), `build` y `test:e2e` pasan.

## K. Test de integración

- [ ] `tests/integration/data-layer.test.tsx` con MSW, repositorio real, persister y `localStorage` de jsdom, con reloj controlado:
  - [ ] la primera petición va a la red y la segunda, dentro de 24 h, no;
  - [ ] tras «recargar» (nuevo `QueryClient`) sigue sin ir a la red;
  - [ ] a las 24 h desde la descarga vuelve a pedirse;
  - [ ] el listado y cada detalle quedan en claves distintas;
  - [ ] una consulta fallida no se persiste ni se reintenta;
  - [ ] cuota llena y entrada corrupta no rompen la app y quedan registradas en consola;
  - [ ] `persisterGc` borra las entradas caducadas;
  - [ ] detalle por URL directa (pide listado y lookup) y con el listado ya cacheado (solo el lookup);
  - [ ] un id inexistente produce «no encontrado».
- [ ] Verificar que ningún test deja ruido en consola sin comprobarlo.

## L. Documentación y verificación

- [ ] README: sección «Estrategia de caché» (qué mejora se consigue y cómo, criterio 14 de la guía), con la nota sobre la renovación en segundo plano y la ausencia de proxy.
- [ ] Revisar `AGENTS.md`, `tech-stack.md`, `roadmap.md` y `spec.md` por si queda algo desactualizado.
- [ ] Comprobar en Chrome, con una página de prueba temporal (borrada después), que los datos reales de iTunes se descargan, se mapean y se persisten con la consola limpia en `dev` y `preview`.
- [ ] Instalación limpia y los seis comandos de la CI (`format:check`, `lint`, `typecheck`, `test:coverage`, `build`, `test:e2e`) con salida 0.

## M. PR, release y cierre

- [ ] Abrir la PR `feature/003-podcasts-data-layer` → `develop` con el template (en español, terminando con la línea de Claude Code) y esperar a la CI.
- [ ] Fusionar con merge commit (`--no-ff`).
- [ ] `release/0.3.0` desde `develop`, subir la versión a 0.3.0, PR a `main`, fusionar, etiquetar `v0.3.0` (anotada) y hacer back-merge a `develop`; borrar las ramas fusionadas.
- [ ] Marcar `[x]` los criterios de `spec.md` y esta lista.
- [ ] Validar contra los criterios de aceptación de `spec.md`.
- [ ] Mover la feature a "Hecho" en `../../constitution/roadmap.md` y dejar la 004 como «Siguiente».
