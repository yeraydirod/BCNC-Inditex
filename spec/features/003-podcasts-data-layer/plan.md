# 003 · podcasts-data-layer — Plan

**Estado:** propuesta (pendiente de aprobación). Respeta `constitution/` y el `spec.md` aprobado.

## Enfoque

De dentro hacia fuera y con tests primero: dominio y funciones puras, después el adaptador de iTunes (cliente HTTP, mappers y repositorio), después la caché persistente y la configuración de TanStack Query, y por último el cableado y el test de integración que demuestra las 24 h. Cada pieza lleva su test unitario antes de ensamblarse.

La forma de los datos manda: **la caché de TanStack Query se guarda por operación del repositorio** (el top 100 por un lado, los episodios de cada podcast por otro), no por pantalla. El detalle de un podcast se obtiene combinando ambas consultas con una función pura, así que una sola descarga del top 100 sirve al listado y a todos los detalles.

## Dependencias

| Paquete                                   | Versión | Uso                                                               |
| ----------------------------------------- | ------- | ----------------------------------------------------------------- |
| `@tanstack/react-query`                   | 5.108.x | `QueryClient`, `QueryCache`, hooks y `fetchQuery`                 |
| `@tanstack/react-query-persist-client`    | 5.108.x | `PersistQueryClientProvider` (restaura y guarda la caché)         |
| `@tanstack/query-async-storage-persister` | 5.108.x | persister sobre `localStorage`, con `retry` para registrar fallos |

**Cambio respecto a lo aprobado en el spec:** allí se citaba `@tanstack/query-sync-storage-persister`. En la sonda comprobé que está marcado `@deprecated` y que el paquete oficial que lo sustituye es `query-async-storage-persister`, que funciona igual con `localStorage` (se envuelve en promesas). Pido aprobar este cambio con el plan (decisión D1).

## Verificaciones previas (sonda en una copia aparte, 2026-12-21)

Se instalaron los paquetes en una copia del repo (TypeScript 7, Vitest 5, React 19.3): `typecheck` limpio y 3 de 5 comprobaciones pasaron a la primera. Las otras dos dieron información útil que condiciona el diseño:

- **El TTL real es por consulta.** Cada consulta persiste su `dataUpdatedAt`, y con `staleTime` de 24 h una consulta descargada hace 23 h 59 min se sirve de la caché tras «recargar» y una de hace 24 h 01 min se vuelve a pedir. Se comprobó con un reloj falso.
- **`maxAge` descarta la caché entera, no cada consulta.** Se compara con la marca de tiempo del último guardado del conjunto. Por eso se deja igual a `staleTime` (24 h) y la frescura exacta la decide `staleTime`.
- **`gcTime` debe ser ≥ `maxAge`.** El valor por defecto (5 min) borraría de la caché las consultas sin observadores y desaparecerían también del almacenamiento.
- **`ensureQueryData` devuelve datos caducados sin volver a pedirlos** (comprobado con 2 días de diferencia). Los loaders deben usar **`fetchQuery`**, que sí respeta `staleTime`. Corrijo en esta feature lo que escribí antes sobre `ensureQueryData` en `AGENTS.md` y la constitución.
- **Las consultas fallidas no se persisten** (comportamiento por defecto: solo `status === 'success'`).
- **Un error de escritura (cuota) se traga en silencio**: sin `retry`, el persister no avisa. Hay que pasarle un `retry` que registre el error. Cada cambio de la caché intenta guardar, así que una cuota llena produce varios intentos: se registra **solo el primero** de la sesión.
- **Datos corruptos:** la restauración los descarta y relanza el error. `PersistQueryClientProvider` lo recoge en `onError` y sigue guardando después, así que la app no se rompe; el aviso se registra desde ese `onError`.

## Capas y piezas

```
src/
├── app/
│   ├── queryClient.ts            createAppQueryClient(): defaults + QueryCache.onError (consola)
│   ├── AppProviders.tsx          PersistQueryClientProvider + PodcastRepositoryProvider
│   └── main.tsx                  monta AppProviders alrededor del RouterProvider
├── modules/podcasts/
│   ├── domain/
│   │   ├── podcast.ts            Podcast, Episode, PodcastEpisodes, PodcastDetail
│   │   ├── podcastRepository.ts  puerto PodcastRepository
│   │   └── errors.ts             PodcastNotFoundError
│   ├── application/
│   │   ├── filterPodcasts.ts     filtro por título o autor (sin mayúsculas ni acentos)
│   │   ├── buildPodcastDetail.ts combina entrada del top 100 + episodios del lookup
│   │   └── findEpisode.ts        busca un episodio dentro de los de un podcast
│   ├── infrastructure/itunes/
│   │   ├── urls.ts               URLs de iTunes (listado y lookup)
│   │   ├── dto.ts                tipos de las respuestas externas
│   │   ├── guards.ts             comprobaciones de forma (`isRecord`, `readString`…)
│   │   ├── mappers.ts            mapTopPodcasts, mapPodcastEpisodes → dominio
│   │   ├── UnexpectedResponseError.ts
│   │   └── ItunesPodcastRepository.ts  createItunesPodcastRepository(http)
│   └── ui/
│       ├── context/PodcastRepositoryContext.tsx  Provider + usePodcastRepository
│       └── queries/podcastQueries.ts             topPodcastsQuery, podcastEpisodesQuery (queryOptions)
└── shared/infrastructure/
    ├── httpClient.ts             createHttpClient(fetchFn): getJson(url) → unknown; HttpError
    └── persistedCache/
        ├── localStoragePersister.ts  createLocalStoragePersister(): async sobre localStorage, logging de fallos
        └── cacheConfig.ts            constantes: DAY_MS, CACHE_KEY, CACHE_BUSTER
tests/
├── fixtures/itunes/              top-podcasts.json (100 entradas) y podcast-lookup.json (podcast + 20 episodios)
└── msw/handlers.ts               handlers por defecto con esas fixtures
```

| Pieza                      | Responsabilidad única                                                             | Por qué está separada                                                                   |
| -------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `domain/*`                 | Tipos, puerto y error de «no encontrado»                                          | Sin imports externos; es lo que conocen las demás capas                                 |
| `filterPodcasts`           | Decidir qué podcasts coinciden con un texto                                       | Función pura, la usará el filtro inmediato de la 004                                    |
| `buildPodcastDetail`       | Unir la entrada del top 100 con los episodios del lookup                          | Pura, sin I/O: la caché se queda a nivel de consulta                                    |
| `findEpisode`              | Localizar un episodio por id                                                      | Pura; el detalle de episodio no tiene endpoint propio                                   |
| `guards` y `mappers`       | Validar la forma de la respuesta externa y convertirla a dominio                  | Aíslan las claves con prefijo (`im:name`…) y ningún DTO llega a la UI                   |
| `ItunesPodcastRepository`  | Implementar el puerto con `httpClient` + mappers                                  | La única pieza que conoce las URLs de iTunes                                            |
| `httpClient`               | `fetch` con comprobación de estado y JSON, sin conocer iTunes                     | Reutilizable y testeable inyectando un `fetch` falso                                    |
| `localStoragePersister`    | Persistir la caché en `localStorage`, tolerante a fallos, con registro en consola | Aísla el almacenamiento: los tests le pasan un `Storage` falso                          |
| `createAppQueryClient`     | Fijar los valores por defecto de TanStack Query y el registro de errores          | Un único punto de configuración, probado a nivel unitario                               |
| `PodcastRepositoryContext` | Inyectar el repositorio en la UI                                                  | La UI no importa `infrastructure` (regla de capas); los tests sustituyen el repositorio |
| `podcastQueries`           | Construir las `queryOptions` (clave + función) de cada operación                  | Compartidas por los hooks de las vistas y por los loaders de ruta                       |

## Implementación

Orden de trabajo: test primero (rojo) → implementación (verde) en cada pieza.

1. **Dependencias, fixtures y MSW** — instalar los tres paquetes; guardar fixtures reales recortadas en `tests/fixtures/itunes/` (top 100 completo, lookup con el podcast y 20 episodios, y un lookup vacío); actualizar `tests/msw/handlers.ts` y `tests/integration/msw.test.ts`.
2. **Dominio** — `podcast.ts`, `podcastRepository.ts` y `errors.ts`.
3. **Aplicación** — `filterPodcasts` (con una función de normalización: minúsculas y `normalize('NFD')` sin marcas), `buildPodcastDetail`, `findEpisode`; tests con datos mínimos.
4. **Cliente HTTP** — `shared/infrastructure/httpClient.ts`: error de estado HTTP con mensaje descriptivo, error si el cuerpo no es JSON.
5. **Mappers y guards** — a partir de las fixtures reales y de variantes rotas (sin duración, sin `results`, primer resultado que no es un podcast, episodio sin id); lanzan `UnexpectedResponseError` con el campo que falla.
6. **Repositorio iTunes** — `createItunesPodcastRepository(http)`: pide el listado y el lookup (`limit=200`, id con `encodeURIComponent`) y mapea; `resultCount: 0` lanza `PodcastNotFoundError`.
7. **Caché persistente** — `cacheConfig.ts` y `localStoragePersister.ts`: acceso seguro a `localStorage` (que puede lanzar `SecurityError` o ser `null`), adaptación a promesas, `retry` que registra el primer fallo de escritura.
8. **`QueryClient` de la app** — `createAppQueryClient`: `staleTime` y `gcTime` de 24 h, `retry: false`, sin revalidación al enfocar ni al reconectar, y `QueryCache.onError` que escribe el mensaje y la traza con `console.error`.
9. **Contexto y consultas** — `PodcastRepositoryContext` y `podcastQueries` (claves `['podcasts', 'top']` y `['podcasts', 'episodes', id]`).
10. **Cableado** — `AppProviders` (con `PersistQueryClientProvider`, `maxAge` de 24 h, `buster` y `onError` que registra el fallo de restauración) y `main.tsx`.
11. **Test de integración** — flujo completo con MSW y reloj controlado (ver «Estrategia de tests»).
12. **Documentación** — sección «Estrategia de caché» en el README (qué mejora se consigue y cómo, criterio 14), correcciones de `AGENTS.md`, `tech-stack.md`, `roadmap.md` y el spec (loaders con `fetchQuery`, persister asíncrono), checklists y roadmap.
13. **Verificación** — consola limpia en `dev` y `preview` (cargando los datos reales con una página de prueba temporal) y los comandos de la CI desde una instalación limpia.

## Estrategia de tests

| Nivel       | Qué se prueba                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unitario    | `filterPodcasts` (título, autor, mayúsculas, acentos, vacío) · `buildPodcastDetail` y `findEpisode` (encontrado y no encontrado) · `httpClient` (200, error HTTP, JSON inválido) · guards y mappers (fixtures reales, campos ausentes, formas inesperadas) · `ItunesPodcastRepository` (URLs pedidas, mapeo, `resultCount: 0`) · `localStoragePersister` (guardar, restaurar, escritura fallida, `localStorage` ausente, un solo registro por fallo) · `createAppQueryClient` (valores por defecto, `onError` registra mensaje y traza) · `PodcastRepositoryContext` y `podcastQueries` |
| Integración | Con MSW, el repositorio real, `PersistQueryClientProvider` y `localStorage` de jsdom, con reloj controlado: primera petición va a red · segunda dentro de 24 h sin red · tras «recargar» (nuevo `QueryClient`) sigue sin red · a las 24 h desde la descarga vuelve a pedir · una consulta fallida no se persiste ni se reintenta · cuota llena y datos corruptos no rompen la app y quedan registrados en consola · detalle por URL directa (pide listado y lookup) y listado ya cacheado (solo pide el lookup) · id inexistente → «no encontrado»                                      |
| E2E         | Sin cambios: esta feature no añade interfaz. El E2E existente confirma que el arranque con los proveedores sigue con la consola limpia                                                                                                                                                                                                                                                                                                                                                                                                                                                  |

## Decisiones

- **D1 — Persister asíncrono en lugar del síncrono.** El síncrono está marcado `@deprecated` en la versión instalada y su sustituto oficial es el asíncrono, que acepta `localStorage` envuelto en promesas. Mismo comportamiento, sin depender de un paquete en desuso. Cambia el tercer paquete aprobado en el spec; se aprueba con este plan.
- **D2 — Los loaders usarán `fetchQuery`, no `ensureQueryData`.** `ensureQueryData` no comprueba la caducidad (sonda). Aquí solo se deja preparado en `podcastQueries` (`queryOptions` con su `staleTime`); la integración con los loaders llega en las features 004-006.
- **D3 — Las consultas se guardan por operación del repositorio y el detalle se compone con una función pura.** Así el top 100 se pide una sola vez para el listado y todos los detalles, y una URL directa solo añade una petición al listado si no estaba en caché. Alternativa descartada: una consulta «detalle» que pida ambas cosas, que duplicaría el top 100 dentro de cada detalle (63 KB más por entrada).
- **D4 — La capa de aplicación son funciones puras, no casos de uso con I/O.** El spec mencionaba `getTopPodcasts` y `getPodcastDetail`; con caché por consulta serían envoltorios vacíos del repositorio. Se conservan `filterPodcasts`, `buildPodcastDetail` y `findEpisode`, que sí tienen lógica. Las consultas llaman al puerto desde `ui/queries`, que la regla de capas permite (la UI puede importar `domain`).
- **D5 — Identificadores como `string`.** Los ids salen de la URL como texto y iTunes los entrega como número: se convierten a `string` en el mapper y todo el dominio usa `string`. Alternativa descartada: tipos con marca (`PodcastId`), que añaden fricción sin evitar un error real aquí.
- **D6 — Validación a mano, sin librería.** Guards con `unknown` y `isRecord` en lugar de una dependencia de esquemas: el número de campos es pequeño y evita una dependencia más. Las respuestas con forma inesperada lanzan `UnexpectedResponseError`, que el `QueryCache` registra.
- **D7 — Campos opcionales normalizados en el mapper.** `durationMs` y `audioUrl` son `number | null` y `string | null`; la descripción sin valor queda como cadena vacía. La UI no comprueba la forma del DTO.
- **D8 — Imágenes:** `Podcast.imageUrl` (170 px, la mayor del feed, elegida por su atributo `height`) y `PodcastDetail.largeImageUrl` (`artworkUrl600` del lookup, con `imageUrl` como respaldo).
- **D9 — Cuota: un solo aviso por sesión.** Cada cambio de la caché intenta guardar, y con el almacenamiento lleno todos fallan; registrar cada uno inundaría la consola. Se registra el primero.
- **D10 — `buster` de la caché persistida.** Una constante (`CACHE_BUSTER`) que se incrementa cuando cambia la forma de los modelos persistidos: sin ella, una versión nueva podría leer datos antiguos de otra forma. Alternativa descartada: usar la versión del `package.json`, que invalidaría la caché en cada release sin necesidad.
- **D11 — Sin descripción por RSS ni «fuera del top 100»** (aprobado en el spec). `buildPodcastDetail` lanza `PodcastNotFoundError` si el podcast no está en el listado.

## Riesgos

- **La caché persiste entera en una sola clave** y se reescribe completa tras cada cambio (con un `throttle` de 1 s). Con varios detalles de 330 KB, la serialización puede ser notable. Se mide durante la implementación y, si fuera un problema, se sube `throttleTime`. Si se agotara la cuota, la app sigue en memoria (decisión del spec).
- **Una consulta caducada se sirve primero y se renueva después** cuando se observa con `useQuery` (comportamiento normal de TanStack Query): el usuario puede ver unos instantes datos de más de 24 h antes de que lleguen los nuevos. Los loaders con `fetchQuery` esperan a los datos frescos. Se documenta en el README.
- **`console.error` propio de la librería** al restaurar datos corruptos (solo fuera de producción) además del nuestro. Es un caso raro; se prueba y se acepta.
- **Tests con tiempo y MSW:** hay que simular `Date` sin bloquear los temporizadores que usan MSW y TanStack Query. La sonda ya lo resolvió con `vi.useFakeTimers({ shouldAdvanceTime: true })`.
- **Aviso de `npm` sobre scripts de instalación** (`allow-scripts`) visto en la sonda: se comprueba en la instalación real qué paquete lo causa y que `npm ci` sigue limpio en la CI.
- **TanStack Query es nuevo en el repo:** la regla de capas ya permite su uso en `ui` y `app`, pero se vigila que `domain` y `application` no lo importen (lo hace cumplir el lint).
- **Cobertura:** `main.tsx` queda sin tests unitarios, como en la 002; el cableado se cubre por el test de integración (con `AppProviders`) y el E2E de arranque.
