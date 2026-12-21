# 003 · podcasts-data-layer

**Estado:** propuesta (pendiente de aprobación)

## Qué hace

Construye la **capa de datos y de dominio** de la aplicación, sin interfaz: es lo que las vistas de las features 004-006 consumirán para obtener podcasts y episodios, con la caché en cliente de 24 horas que pide el enunciado.

- **Dominio** (`modules/podcasts/domain`): entidades `Podcast`, `PodcastDetail` y `Episode`, y el puerto `PodcastRepository` con dos operaciones: obtener el top 100 y obtener los episodios de un podcast. No importa nada externo.
- **Aplicación** (`modules/podcasts/application`): casos de uso `getTopPodcasts`, `getPodcastDetail` (combina el lookup con la entrada del top 100, de donde sale la descripción), `getEpisode` y `filterPodcasts` (función pura, por título y autor, sin distinguir mayúsculas ni acentos).
- **Infraestructura** (`modules/podcasts/infrastructure`): adaptador de iTunes que implementa el puerto, con sus DTOs y mappers que validan la respuesta externa y la convierten a dominio. Llamada directa, sin proxy.
- **Compartido** (`shared/infrastructure`): un cliente HTTP mínimo.
- **Cableado** (`app`):
  - proveedor de Context que inyecta el repositorio;
  - `QueryClient` de TanStack Query configurado para esta app;
  - persistencia en `localStorage`;
  - registro de errores en consola (mensaje y traza) desde el `QueryCache`, como pide el enunciado.
- **Fixtures reales** de iTunes (recortadas) y handlers MSW para los tests de esta y las siguientes features.

No añade pantallas ni hooks de datos por vista: `usePodcasts`, `usePodcastDetail` y `useEpisode` llegan con cada vista.

## Por qué

El enunciado exige que el listado y cada detalle se guarden en cliente y no se vuelvan a pedir hasta pasado un día. Resolverlo una vez, bien aislado y probado, evita que cada vista lo reimplemente, y deja el dominio independiente de iTunes, de TanStack Query y de `localStorage` (arquitectura hexagonal, criterios 2, 4 y 14 de la guía).

## Decisiones tomadas (con el autor)

| Tema                      | Decisión                                                                                                                                                                                                                                                                                                                                                    |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Librería de datos         | **TanStack Query** (v5) con plugin de persistencia, en lugar de SWR: el TTL persistente es declarativo y no hay que escribir un cache provider propio. Dependencias nuevas aprobadas: `@tanstack/react-query`, `@tanstack/react-query-persist-client` y `@tanstack/query-async-storage-persister` (sustituye al `query-sync-storage-persister`, en desuso). |
| Descripción del podcast   | Sale de la entrada del top 100 (el lookup no la trae). No hay RSS ni caso «fuera del top 100». Un id que el lookup no devuelve es «no encontrado».                                                                                                                                                                                                          |
| Proxy                     | **Ninguno.** iTunes devuelve CORS `*` y allorigins no responde (HTTP 522, comprobado el 2026-12-21). Se documenta el riesgo en el README.                                                                                                                                                                                                                   |
| Qué se persiste           | Toda la caché de consultas, **solo las que terminaron bien**.                                                                                                                                                                                                                                                                                               |
| TTL                       | `staleTime` y `maxAge` de exactamente 24 h, contados **desde la última descarga**.                                                                                                                                                                                                                                                                          |
| Reintentos y revalidación | `retry: false`; sin revalidación al enfocar la ventana, al reconectar ni al montar si la entrada es fresca.                                                                                                                                                                                                                                                 |
| Cuota                     | Sin desalojo: si falla la escritura (cuota o `localStorage` no disponible), la app sigue con la caché en memoria y lo registra en consola.                                                                                                                                                                                                                  |
| Episodios                 | Se mantienen `limit=200` y paginación en cliente (decisión de la 001).                                                                                                                                                                                                                                                                                      |
| Errores                   | Registro en consola desde el `QueryCache` (`onError`), un único punto.                                                                                                                                                                                                                                                                                      |
| Imágenes                  | 170 px para el listado y 600 px para el detalle.                                                                                                                                                                                                                                                                                                            |
| Filtro                    | Ignora mayúsculas y acentos (`normalize('NFD')`).                                                                                                                                                                                                                                                                                                           |
| Fixtures                  | Listado de 100 entradas completas y lookup recortado a 20 episodios.                                                                                                                                                                                                                                                                                        |

## Hallazgos sobre los datos reales de iTunes (2026-12-21)

- **El lookup no devuelve la descripción del podcast**; solo la trae el feed del top 100 (`summary`).
- **El lookup devuelve como máximo 200 episodios** y no admite `offset`; `trackCount` indica el total real (por ejemplo, 566).
- **Tamaño:** 200 episodios mapeados pesan unos 326 KB (el 82 % son descripciones HTML) y el top 100 mapeado unos 63 KB. `localStorage` admite unos 5 MB, y TanStack Query persiste toda la caché en una sola clave.
- **El feed usa claves con prefijo** (`im:name`, `im:artist`, `im:image`) y el id está en `id.attributes["im:id"]`. Hay tres tamaños de imagen (55, 60 y 170 px); el lookup trae hasta 600 px.
- **iTunes devuelve `Access-Control-Allow-Origin: *`** en el listado y en el lookup.

## Criterios de aceptación

- [ ] El dominio solo contiene tipos, el puerto y reglas puras, sin imports externos (lo hace cumplir la regla de capas del lint), y todo está tipado sin `any`.
- [ ] El repositorio convierte el feed del top 100 en 100 `Podcast` (id, título, autor, imagen y descripción) a partir de una fixture real.
- [ ] El repositorio convierte el lookup en los episodios de un podcast (id, título, descripción HTML, fecha ISO, duración y URL del audio), tolerando que falte la duración, y expone `trackCount` como número total de episodios.
- [ ] `getPodcastDetail` devuelve imagen, título, autor, descripción y episodios; una URL directa a un podcast sin listado previo funciona, y un id inexistente produce «no encontrado».
- [ ] `filterPodcasts` filtra por título **o** autor, sin distinguir mayúsculas ni acentos, y devuelve el listado completo con una cadena vacía.
- [ ] Una respuesta de red con error HTTP o con un cuerpo con forma inesperada produce un error descriptivo (nunca datos inválidos en la app), registrado en consola con mensaje y traza, sin interfaz de error.
- [ ] **Caché:** la primera petición va a la red; las siguientes dentro de 24 h no hacen ninguna petición, ni siquiera tras recargar la página (ni al enfocar la ventana ni al reconectar); pasadas 24 h desde la última descarga se vuelve a pedir y la entrada se sustituye.
- [ ] Las consultas fallidas no se persisten, y una petición fallida no se reintenta.
- [ ] Si la escritura en `localStorage` falla, o este no está disponible, o los datos guardados están corruptos, la aplicación sigue funcionando con la caché en memoria, sin romperse, y lo registra en consola.
- [ ] La implementación del repositorio se inyecta por Context, de modo que los tests de las vistas pueden sustituirla.
- [ ] Cada pieza (mappers, casos de uso, cliente HTTP, repositorio y configuración del `QueryClient`) tiene su test unitario, y hay un test de integración del flujo completo (repositorio, TanStack Query y persistencia con MSW) que demuestra el comportamiento de 24 h con un reloj controlado.
- [ ] Cobertura por encima del 80 %, consola limpia, y `lint` (0 avisos), `typecheck`, `test:coverage`, `test:e2e` y `build` pasan, con la CI de la PR en verde.
- [ ] `AGENTS.md`, `tech-stack.md` y `roadmap.md` reflejan TanStack Query en lugar de SWR.
- [ ] Esta feature se cierra con la release `v0.3.0` (tag en `main`).

## Decisiones que se resuelven en `plan.md`

Son de implementación, no de producto: claves de consulta, forma de las funciones `queryFn`, `buster` de la caché persistida, frecuencia de escritura del persister y organización de los ficheros.

## Fuera de alcance

- Pantallas, componentes y hooks de datos por vista (`usePodcasts`, `usePodcastDetail`, `useEpisode`) → features 004-006.
- Loaders de ruta que precargan con `fetchQuery` y la integración real con el indicador de navegación → features 004-006.
- Paginación en cliente, formato de fechas y duraciones → feature 005.
- Descripciones en HTML saneadas con DOMPurify → feature 006.
- Gestión de errores de cara al usuario (el enunciado no la pide).
- Desalojo de entradas por cuota y proxy: descartados.
- Despliegue → feature 007.
