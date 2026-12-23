# 005 · podcast-detail — Plan

**Estado:** propuesta (pendiente de aprobación). La D1 pasó a carga en paralelo por decisión del autor. Respeta `constitution/` y el `spec.md` aprobado.

## Enfoque

Con el test primero y de dentro hacia fuera: funciones puras (formateadores y cálculo de páginas), después los hooks, los componentes de presentación, y por último el loader, la página que solo ensambla y el cableado de rutas. La vista completa se prueba con un test de integración con MSW y el flujo con E2E.

Los componentes son de presentación pura. La lógica vive en `usePodcastDetail` y `usePagination` (hooks), en `buildPodcastDetail` (003) y en las funciones puras nuevas.

## Dependencias

Ninguna nueva.

## Piezas

```
src/
├── app/
│   ├── routes.tsx                       + loader de /podcast/:podcastId y RouteErrorBoundary como errorElement
│   ├── queryClient.ts                   no registra en consola PodcastNotFoundError (caso esperado)
│   └── RouteErrorBoundary/              404 → NotFoundPage; cualquier otro error → ErrorPage
├── modules/podcasts/
│   ├── application/                     (sin cambios: buildPodcastDetail ya existe)
│   └── ui/
│       ├── format/                      formatDate · formatDuration · (puras)
│       ├── pagination/                  clampPage · getPageItems · (puras)
│       ├── components/
│       │   ├── PodcastSidebar/          portada, título, autor y descripción; enlaces opcionales
│       │   ├── EpisodeCount/            «Episodes: N»
│       │   ├── EpisodeRow/              fila: título (enlace), fecha y duración
│       │   ├── EpisodeTable/            tabla con cabeceras y filas
│       │   └── Pagination/              navegación de páginas con números
│       ├── hooks/                       usePodcastDetail · usePagination
│       ├── loaders/createPodcastDetailLoader.ts
│       └── pages/PodcastDetailPage/     solo ensambla
└── shared/ui/
    └── (sin cambios)
tests/
├── integration/podcast-detail.test.tsx
└── msw/handlers.ts                      sin cambios; los tests con muchos episodios usan server.use
e2e/podcast-detail.spec.ts · navigation.spec.ts (pasa por el detalle real) · fixtures.ts (+ lookup)
```

| Pieza                       | Responsabilidad única                                                     |
| --------------------------- | ------------------------------------------------------------------------- |
| `formatDate`                | `ISO 8601` → `d/M/aaaa` en UTC                                            |
| `formatDuration`            | milisegundos → `mm:ss` o `h:mm:ss`, o «—» si no hay                       |
| `clampPage`                 | texto de `?page=` → página válida entre 1 y el total                      |
| `getPageItems`              | página actual y total → lista de números y puntos suspensivos a pintar    |
| `PodcastSidebar`            | Pintar un podcast en la tarjeta lateral; enlaza si recibe un destino      |
| `EpisodeCount`              | Mostrar el total de episodios                                             |
| `EpisodeRow`                | Una fila de la tabla y el enlace al episodio                              |
| `EpisodeTable`              | Tabla accesible con las filas que recibe                                  |
| `Pagination`                | Enlaces a las páginas y estado de los extremos                            |
| `usePodcastDetail`          | Leer de la caché el listado y los episodios y componer el `PodcastDetail` |
| `usePagination`             | Página actual (desde la URL), total y elementos de la página              |
| `createPodcastDetailLoader` | Pedir en paralelo listado y episodios y distinguir «no existe» de «falló» |
| `RouteErrorBoundary`        | Elegir qué página de error mostrar según el error de la ruta              |
| `PodcastDetailPage`         | Ensamblar barra lateral, contador, tabla, paginación y nota               |

## Implementación

Cada pieza: test (rojo) → implementación (verde).

1. **Formateadores y cálculo de páginas** (funciones puras con tests de límites: medianoche UTC, 1 s, 59:59, 1 h exacta, duración ausente, página 0, negativa, no numérica, fuera de rango, pocos y muchos totales).
2. **Hooks:** `usePagination` (con router en memoria: `?page=` ausente, inválido, fuera de rango y válido) y `usePodcastDetail`.
3. **Componentes:** `PodcastSidebar`, `EpisodeCount`, `EpisodeRow`, `EpisodeTable`, `Pagination`, cada uno con su CSS Module y solo variables de `tokens.css`.
4. **Loader:** `createPodcastDetailLoader(queryClient, repository)` y ajuste de `createAppQueryClient` para no registrar `PodcastNotFoundError` (con su test).
5. **Página y error:** `PodcastDetailPage` (ensambla) y `RouteErrorBoundary`; cableado en `createRoutes`.
6. **Tests de las features anteriores:** `navigation.test.tsx`, E2E de navegación y los placeholders se adaptan al detalle real.
7. **Integración** (`tests/integration/podcast-detail.test.tsx`) y **E2E**.
8. **Verificación visual** contra el mockup (ancho máximo y estrecho) con datos reales de iTunes, y consola limpia en `dev` y `preview`.
9. **Documentación:** README (vista de detalle y paginación), checklists y roadmap.

## Estrategia de tests

| Nivel       | Qué se prueba                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unitario    | `formatDate`, `formatDuration`, `clampPage`, `getPageItems` · `PodcastSidebar` (datos, `alt` vacío, con y sin enlaces) · `EpisodeCount` · `EpisodeRow` (celdas y enlace al episodio) · `EpisodeTable` (cabeceras, filas) · `Pagination` (página actual marcada, extremos deshabilitados, enlaces con `?page=`) · `usePagination` · `usePodcastDetail` · `createPodcastDetailLoader` (llena la caché con las dos consultas en paralelo, 404 si el id no está en el listado o el lookup no lo conoce, propagación de otros fallos) · `createAppQueryClient` (no registra `PodcastNotFoundError` y sigue registrando el resto) · `RouteErrorBoundary` |
| Integración | Rutas reales + MSW: barra lateral, «Episodes: N» y tabla con formatos · 45 episodios (con `server.use`) → 3 páginas, `?page=2` en la URL, anterior y siguiente, recarga y «atrás» conservan la página · `?page=99` y `?page=abc` · nota de episodios descargados · id desconocido → «Not found» con cabecera y sin ruido en consola · un 500 → `ErrorPage` con una sola entrada en consola · con el listado cacheado solo se pide el lookup · el título de un episodio navega a su vista · el indicador está activo mientras se retiene la respuesta                                                                                               |
| E2E         | Con iTunes interceptado: listado → detalle (barra lateral, contador, tabla) → episodio sin recargar el documento, paginación por la URL con las fixtures ampliadas, id desconocido → «Not found», dos columnas que se apilan al estrechar y consola limpia                                                                                                                                                                                                                                                                                                                                                                                         |

## Decisiones

- **D1 — Carga en paralelo.** El loader pide a la vez el listado y los episodios con `Promise.all` de dos `queryClient.query`. En el uso normal el listado ya está en caché y solo se pide el lookup; en un enlace directo en frío no se suman dos viajes de red. El coste aparece solo con un id inventado: se hace una petición de lookup inútil. Para que eso no ensucie la consola, `createAppQueryClient` deja de registrar `PodcastNotFoundError` (es un resultado esperado, no un fallo); el resto de errores se siguen registrando como hasta ahora. Alternativa descartada: encadenar el listado y después los episodios (evita esa petición pero suma un viaje en el caso más probable, el enlace compartido).
- **D2 — «No existe» frente a «falló».** El loader lanza una respuesta 404 (`Response` con `status: 404`) cuando el id no está en el listado o el lookup no devuelve el podcast (`PodcastNotFoundError`). Si las dos consultas fallan a la vez, prevalece el 404. `RouteErrorBoundary` usa `isRouteErrorResponse` para mostrar `NotFoundPage` en ese caso y `ErrorPage` en los demás, y sustituye al `ErrorPage` fijo de la 004 como `errorElement`. Nada de esto se escribe en consola porque no es un fallo.
- **D3 — `usePodcastDetail` con `useSuspenseQueries`** sobre las dos consultas ya cacheadas por el loader, y `buildPodcastDetail` de la 003 para componer. Si aun así el podcast no estuviera en el listado, esa función lanza `PodcastNotFoundError` y el límite de errores de la ruta lo trata como 404 (no debería pasar tras el loader).
- **D4 — La página activa vive en la URL y la paginación son enlaces.** `Pagination` recibe una función `buildHref(page)` y pinta `Link` (anterior, números, siguiente), de modo que funciona con clic central, es accesible como navegación y no necesita estado. Es una `nav` etiquetada, con `aria-current="page"` en la actual y los extremos como elementos con `aria-disabled`. El componente no conoce el router: el `Link` lo pone la página que le pasa los destinos.
- **D5 — `usePagination` no reescribe la URL.** Un `page` inválido o fuera de rango se corrige solo al mostrar (`clampPage`), sin redirigir, para no añadir entradas de historial ni parpadeos. El tamaño de página (20) es una constante del módulo.
- **D6 — Números de página.** `getPageItems` muestra siempre la primera, la última, la actual y sus vecinas, con puntos suspensivos en los huecos (`1 … 4 5 6 … 10`). Con 7 páginas o menos se muestran todas.
- **D7 — Subir al principio de la tabla.** Un efecto del hook de la página (`useScrollIntoViewOnChange`, con la página como dependencia y sin ejecutarse en el primer montaje) llama a `scrollIntoView` sobre el recuadro del contador. jsdom no implementa `scrollIntoView`, así que `tests/setup.ts` lo sustituye por un `vi.fn()`.
- **D8 — Formateadores en UTC y sin `Intl`.** `formatDate` lee año, mes y día en UTC de la fecha ISO y no rellena con ceros (`1/3/2016`), igual que el mockup. `formatDuration` redondea hacia abajo a segundos y usa `m:ss` con minutos sin relleno por debajo de la hora (`4:05`, como en un reproductor) y `h:mm:ss` desde la hora; el mockup muestra `14:00` y `20:27`, compatibles con esa regla.
- **D9 — `PodcastSidebar` con `linkTo` opcional.** Si se pasa, la portada, el título y el autor son enlaces a ese destino; si no, texto plano. Con `exactOptionalPropertyTypes` la propiedad se declara `linkTo?: string` y se omite cuando no aplica. La descripción del feed es texto plano, no HTML, así que se pinta como texto (React la escapa).
- **D10 — Tabla semántica.** `table` con `thead` y `th scope="col"` (Title, Date, Duration), `tbody` con una fila por episodio, filas alternas por CSS (`nth-child`) y fecha y duración alineadas a la derecha. En pantallas estrechas la tabla se mantiene tabla y la columna del título se ajusta con `overflow-wrap`; no se transforma en tarjetas porque tres columnas caben.
- **D11 — Maquetación.** Dos columnas con una rejilla (`minmax(14rem, 1fr) 3fr`, la barra lateral a un cuarto) que pasa a una columna por debajo de un ancho mínimo (se afina contra el mockup). La portada es un cuadrado de ancho completo de la tarjeta (600 px de origen), con `width`/`height` para reservar el hueco.
- **D12 — Datos de prueba.** Las fixtures de la 003 tienen 20 episodios, una sola página. Para paginar, los tests de integración y E2E amplían la fixture en memoria (clonando episodios con ids nuevos) y la sirven con `server.use` o `page.route`. No se añaden fixtures de 200 episodios al repositorio.
- **D13 — Los tests de navegación pasan por «Switched on Pop»,** el único podcast del top 100 de la fixture que tiene lookup (`934552872`). Los placeholders del detalle y el enlace de muestra desaparecen; el placeholder del episodio se mantiene hasta la 006.

## Riesgos

- **Respuesta 404 lanzada desde el loader.** Hay que comprobar con un test que `isRouteErrorResponse` la reconoce en el `errorElement` de la ruta pathless y que la cabecera sigue visible (como en la 004).
- **`useSuspenseQueries` y la caché persistida.** Si el loader llena la caché de memoria no hay suspensión; se cubre con un test que cuenta peticiones.
- **Tests de la 002 y de la 004 que usan el enlace de muestra o el id 1535809341** se adaptan en el mismo bloque y se comprueba con la suite completa.
- **`scrollIntoView` en jsdom** (D7): sin el stub el test falla; se añade en `tests/setup.ts` y se documenta.
- **Descripción larga o con saltos de línea** en la barra lateral: se conserva con `white-space: pre-line` y se comprueba con datos reales.
- **Fechas en UTC** pueden mostrar el día anterior o posterior al local para episodios publicados cerca de la medianoche; es deliberado, para un resultado idéntico en todas partes.
