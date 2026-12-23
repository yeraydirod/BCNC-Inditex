# 003 · podcasts-data-layer — Plan

**Estado:** aprobado. Respeta `constitution/` y el `spec.md` aprobado.

## Enfoque

De dentro hacia fuera y con tests primero: dominio y funciones puras, después el adaptador de iTunes (cliente HTTP, mappers y repositorio), después la caché persistente y la configuración de TanStack Query, y por último el cableado y el test de integración que demuestra las 24 h. Cada pieza lleva su test unitario antes de ensamblarse.

La forma de los datos manda: **la caché de TanStack Query se guarda por operación del repositorio** (el top 100 por un lado, los episodios de cada podcast por otro), y **cada consulta se persiste en su propia clave de `localStorage`**. El detalle de un podcast se obtiene combinando ambas consultas con una función pura, así que una sola descarga del top 100 sirve al listado y a todos los detalles.

## Dependencias

| Paquete                               | Versión | Uso                                                                              |
| ------------------------------------- | ------- | -------------------------------------------------------------------------------- |
| `@tanstack/react-query`               | 5.108.x | `QueryClient`, `QueryCache`, hooks y `query`                                     |
| `@tanstack/query-persist-client-core` | 5.108.x | `experimental_createQueryPersister`: persistencia por consulta en `localStorage` |

**Cambio respecto a lo aprobado en el spec** (que citaba el plugin de persistencia de cliente completo con su persister síncrono): el persister síncrono está marcado `@deprecated` y la persistencia por consulta resuelve mejor los riesgos de cuota y rendimiento. Quedan dos paquetes en lugar de tres (decisión D1, aprobada por el autor el 2026-12-21).

## Verificaciones previas (sondas en una copia aparte, 2026-12-21)

Se instalaron los paquetes en una copia del repo (TypeScript 7, Vitest 5, React 19.3) y se probó el persister por consulta con un reloj falso. El `typecheck` queda limpio fijando el genérico de almacenamiento (`<string>`).

- **Una clave por consulta** (`tanstack-query-["a"]`, `tanstack-query-["b",7]`), solo para consultas que terminaron bien.
- **TTL exacto por consulta:** cada entrada guarda su `dataUpdatedAt`. A 23 h 59 min de la descarga se sirve de la caché tras «recargar» (sin petición); a 24 h 01 min se vuelve a pedir.
- **Una consulta fallida no se persiste.**
- **Cuota llena al escribir:** la consulta sigue funcionando y devuelve el dato, pero el persister **no registra nada**. El aviso en consola hay que añadirlo envolviendo el almacenamiento.
- **Entrada corrupta:** se descarta y se pide a la red, sin romper nada, también en silencio.
- **`persisterGc()`** elimina las entradas caducadas, corruptas o de otro `buster`, pero necesita que el almacenamiento implemente `entries()`, que `localStorage` no tiene: se aporta en el adaptador.
- **`ensureQueryData` devuelve datos caducados sin volver a pedirlos** (comprobado con 2 días de diferencia). Los loaders deben usar **`queryClient.query`**, que sí respeta `staleTime` (`fetchQuery` y `ensureQueryData` están marcados `@deprecated` en la versión instalada, y `query` los sustituye). Corrijo en esta feature lo escrito antes sobre `ensureQueryData` en `AGENTS.md` y la constitución.
- La API se llama `experimental_…` y podría cambiar. Se fija la versión y el test de integración detectaría una ruptura (riesgo abajo).

## Capas y piezas

```
src/
├── app/
│   ├── queryClient.ts            createAppQueryClient(persister): defaults + QueryCache.onError (consola)
│   ├── createAppDependencies.ts  crea repositorio, persister y cliente; purga entradas caducadas
│   ├── AppProviders.tsx          QueryClientProvider + PodcastRepositoryProvider
│   └── main.tsx                  llama a createAppDependencies y monta AppProviders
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
        ├── cacheConfig.ts        constantes: DAY_MS, CACHE_PREFIX, CACHE_BUSTER
        ├── localStorageAdapter.ts  almacenamiento seguro: acceso protegido, entries(), registro de fallos
        └── queryPersister.ts     createQueryPersister(storage): configura experimental_createQueryPersister
tests/
├── fixtures/itunes/              top-podcasts.json (100 entradas) y podcast-lookup.json (podcast + 20 episodios)
└── msw/handlers.ts               handlers por defecto con esas fixtures
```

| Pieza                      | Responsabilidad única                                                     | Por qué está separada                                                                   |
| -------------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `domain/*`                 | Tipos, puerto y error de «no encontrado»                                  | Sin imports externos; es lo que conocen las demás capas                                 |
| `filterPodcasts`           | Decidir qué podcasts coinciden con un texto                               | Función pura, la usará el filtro inmediato de la 004                                    |
| `buildPodcastDetail`       | Unir la entrada del top 100 con los episodios del lookup                  | Pura, sin I/O: la caché se queda a nivel de consulta                                    |
| `findEpisode`              | Localizar un episodio por id                                              | Pura; el detalle de episodio no tiene endpoint propio                                   |
| `guards` y `mappers`       | Validar la forma de la respuesta externa y convertirla a dominio          | Aíslan las claves con prefijo (`im:name`…) y ningún DTO llega a la UI                   |
| `ItunesPodcastRepository`  | Implementar el puerto con `httpClient` + mappers                          | La única pieza que conoce las URLs de iTunes                                            |
| `httpClient`               | `fetch` con comprobación de estado y JSON, sin conocer iTunes             | Reutilizable y testeable inyectando un `fetch` falso                                    |
| `localStorageAdapter`      | Dar acceso seguro a `localStorage`, con `entries()` y registro de errores | Aísla el almacenamiento: los tests le pasan un `Storage` falso o uno que falla          |
| `queryPersister`           | Fijar `maxAge`, `buster` y prefijo del persister por consulta             | Un único punto que conoce la API experimental de TanStack                               |
| `createAppQueryClient`     | Fijar los valores por defecto de TanStack Query y el registro de errores  | Un único punto de configuración, probado a nivel unitario                               |
| `PodcastRepositoryContext` | Inyectar el repositorio en la UI                                          | La UI no importa `infrastructure` (regla de capas); los tests sustituyen el repositorio |
| `podcastQueries`           | Construir las `queryOptions` (clave + función) de cada operación          | Compartidas por los hooks de las vistas y por los loaders de ruta                       |

## Implementación

Orden de trabajo: test primero (rojo) → implementación (verde) en cada pieza.

1. **Dependencias, fixtures y MSW** — instalar los dos paquetes; guardar fixtures reales recortadas en `tests/fixtures/itunes/` (top 100 completo, lookup con el podcast y 20 episodios, y un lookup vacío); actualizar `tests/msw/handlers.ts` y `tests/integration/msw.test.ts`.
2. **Dominio** — `podcast.ts`, `podcastRepository.ts` y `errors.ts`.
3. **Aplicación** — `filterPodcasts` (con normalización: minúsculas y `normalize('NFD')` sin marcas), `buildPodcastDetail`, `findEpisode`; tests con datos mínimos.
4. **Cliente HTTP** — `shared/infrastructure/httpClient.ts`: error de estado HTTP con mensaje descriptivo, error si el cuerpo no es JSON.
5. **Mappers y guards** — a partir de las fixtures reales y de variantes rotas (sin duración, sin `results`, primer resultado que no es un podcast, episodio sin id); lanzan `UnexpectedResponseError` con el campo que falla.
6. **Repositorio iTunes** — `createItunesPodcastRepository(http)`: pide el listado y el lookup (`limit=200`, id con `encodeURIComponent`) y mapea; un lookup sin resultados lanza `PodcastNotFoundError` desde `mapPodcastEpisodes`.
7. **Almacenamiento y persister** — `cacheConfig.ts`, `localStorageAdapter.ts` (acceso seguro, que puede lanzar `SecurityError` o ser `null`; `entries()` filtrando por prefijo; `setItem` que registra el fallo con `console.error` y no lo propaga) y `queryPersister.ts` (con `deserialize` que registra el dato corrupto y relanza, para que el persister lo descarte).
8. **`QueryClient` de la app** — `createAppQueryClient`: `staleTime` y `gcTime` de 24 h, `retry: false`, sin revalidación al enfocar ni al reconectar, `persister` por defecto y `QueryCache.onError` que escribe el mensaje y la traza con `console.error`.
9. **Contexto y consultas** — `PodcastRepositoryContext` y `podcastQueries` (claves `['podcasts', 'top']` y `['podcasts', 'episodes', id]`).
10. **Cableado** — `AppProviders` y `main.tsx`: crea el almacenamiento, el persister y el cliente, llama a `persisterGc()` una vez al arrancar (con el error capturado y registrado) y monta los proveedores.
11. **Test de integración** — flujo completo con MSW y reloj controlado (ver «Estrategia de tests»).
12. **Documentación** — sección «Estrategia de caché» en el README (qué mejora se consigue y cómo, criterio 14), correcciones de `AGENTS.md`, `tech-stack.md`, `roadmap.md` y el spec, checklists y roadmap.
13. **Verificación** — consola limpia en `dev` y `preview` (cargando los datos reales con una página de prueba temporal) y los comandos de la CI desde una instalación limpia.

## Estrategia de tests

| Nivel       | Qué se prueba                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unitario    | `filterPodcasts` (título, autor, mayúsculas, acentos, vacío) · `buildPodcastDetail` y `findEpisode` (encontrado y no encontrado) · `httpClient` (200, error HTTP, JSON inválido) · guards y mappers (fixtures reales, campos ausentes, formas inesperadas) · `ItunesPodcastRepository` (URLs pedidas, mapeo, `resultCount: 0`) · `localStorageAdapter` (lectura, escritura, `entries()` por prefijo, `localStorage` ausente, escritura fallida registrada y sin propagar) · `queryPersister` (dato corrupto registrado y descartado) · `createAppQueryClient` (valores por defecto, `onError` registra mensaje y traza) · `PodcastRepositoryContext` y `podcastQueries` |
| Integración | Con MSW, el repositorio real, el persister y el `localStorage` de jsdom, con reloj controlado: primera petición va a red · segunda dentro de 24 h sin red · tras «recargar» (nuevo `QueryClient`) sigue sin red · a las 24 h desde la descarga vuelve a pedir · el listado y cada detalle quedan en claves distintas · una consulta fallida no se persiste ni se reintenta · cuota llena y entrada corrupta no rompen la app y quedan registradas en consola · `persisterGc` borra las entradas caducadas · detalle por URL directa (pide listado y lookup) y listado ya cacheado (solo pide el lookup) · id inexistente → «no encontrado»                              |
| E2E         | Sin cambios: esta feature no añade interfaz. El E2E existente confirma que el arranque con los proveedores sigue con la consola limpia                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |

## Decisiones

- **D1 — Persistencia por consulta (`experimental_createQueryPersister`) en lugar de una sola clave con el plugin de cliente completo.** Aprobada por el autor el 2026-12-21 tras la sonda. Ventajas: solo se reescribe la consulta que cambia (no toda la caché), un fallo de cuota afecta únicamente a esa entrada, el TTL es exacto por consulta, se restaura bajo demanda y bastan dos paquetes. Alternativa descartada: el persister síncrono o asíncrono de conjunto (`PersistQueryClientProvider`), que reescribe toda la caché tras cada cambio y la guarda en una única clave. Inconveniente asumido: la API es `experimental_`.
- **D2 — Los loaders usarán `queryClient.query`, no `ensureQueryData`.** `ensureQueryData` no comprueba la caducidad (sonda) y, junto con `fetchQuery`, está marcado `@deprecated` en 5.108.9; `query` respeta `staleTime` y es el método vigente. Aquí solo se deja preparado en `podcastQueries` (`queryOptions` con clave y función; la frescura la fija el `QueryClient`); la integración con los loaders llega en las features 004-006.
- **D3 — Las consultas se guardan por operación del repositorio y el detalle se compone con una función pura.** Así el top 100 se pide una sola vez para el listado y todos los detalles, y una URL directa solo añade una petición al listado si no estaba en caché. Alternativa descartada: una consulta «detalle» que pida ambas cosas, que duplicaría el top 100 dentro de cada detalle (63 KB más por entrada).
- **D4 — La capa de aplicación son funciones puras, no casos de uso con I/O.** El spec mencionaba `getTopPodcasts` y `getPodcastDetail`; con caché por consulta serían envoltorios vacíos del repositorio. Se conservan `filterPodcasts`, `buildPodcastDetail` y `findEpisode`, que sí tienen lógica. Las consultas llaman al puerto desde `ui/queries`, que la regla de capas permite (la UI puede importar `domain`).
- **D5 — Identificadores como `string`.** Los ids salen de la URL como texto y iTunes los entrega como número: se convierten a `string` en el mapper y todo el dominio usa `string`. Alternativa descartada: tipos con marca (`PodcastId`), que añaden fricción sin evitar un error real aquí.
- **D6 — Validación a mano, sin librería.** Guards con `unknown` y `isRecord` en lugar de una dependencia de esquemas: el número de campos es pequeño. Las respuestas con forma inesperada lanzan `UnexpectedResponseError`, que el `QueryCache` registra.
- **D7 — Campos opcionales normalizados en el mapper.** `durationMs` y `audioUrl` son `number | null` y `string | null`; la descripción sin valor queda como cadena vacía. La UI no comprueba la forma del DTO.
- **D8 — Imágenes:** `Podcast.imageUrl` (170 px, la mayor del feed, elegida por su atributo `height`) y `PodcastDetail.largeImageUrl` (`artworkUrl600` del lookup, con `imageUrl` como respaldo).
- **D9 — Cada fallo de escritura se registra.** Con persistencia por consulta solo se escribe cuando una consulta termina, así que no hay riesgo de inundar la consola (en el modo de conjunto sí lo habría).
- **D10 — `buster` de la caché persistida.** Una constante (`CACHE_BUSTER`) que se incrementa cuando cambia la forma de los modelos persistidos: sin ella, una versión nueva podría leer datos antiguos de otra forma. Alternativa descartada: usar la versión del `package.json`, que invalidaría la caché en cada release sin necesidad.
- **D11 — Sin descripción por RSS ni «fuera del top 100»** (aprobado en el spec). `buildPodcastDetail` lanza `PodcastNotFoundError` si el podcast no está en el listado.
- **D12 — `maxAge` y `staleTime` iguales (24 h).** Así una entrada restaurada nunca está «caducada pero servida»: o es fresca, o se descarta y se pide. Dentro de una misma sesión larga, una consulta observada por un hook que pase de las 24 h sí se muestra y se renueva en segundo plano (comportamiento normal de TanStack Query).

## Riesgos

- **API `experimental_`.** Podría cambiar en una versión menor. Se fija la versión exacta (sin `^`) y el test de integración la ejercita de extremo a extremo, así que una ruptura se vería en la CI al actualizar.
- **No registra fallos por sí sola** (sonda): se resuelve en `localStorageAdapter` y en el `deserialize` del persister, y se prueba.
- **`persisterGc` exige `entries()`**, que `localStorage` no tiene. El adaptador lo implementa recorriendo las claves; con muchas claves ajenas al prefijo el coste es despreciable.
- **Restauración bajo demanda:** los datos se leen al ejecutar la consulta, no al arrancar. La primera pantalla con datos cacheados pasa por un estado de carga muy breve en lugar de mostrar el dato al instante. Es el coste de no parsear toda la caché al arrancar; se mide en la 004 y, si molesta, se restauran el listado y el detalle abierto con `restoreQueries`.
- **Tests con tiempo y MSW:** hay que simular `Date` sin bloquear los temporizadores que usan MSW y TanStack Query. La sonda ya lo resolvió con `vi.useFakeTimers({ shouldAdvanceTime: true })`.
- **Aviso de `npm` sobre scripts de instalación** (`allow-scripts`) visto en la sonda: se comprueba en la instalación real qué paquete lo causa y que `npm ci` sigue limpio en la CI.
- **TanStack Query es nuevo en el repo:** la regla de capas ya permite su uso en `ui` y `app`, pero se vigila que `domain` y `application` no lo importen (lo hace cumplir el lint).
- **Cobertura:** `main.tsx` queda sin tests unitarios, como en la 002; el cableado se cubre por el test de integración y el E2E de arranque.
