# Podcaster

SPA para escuchar los podcasts musicales más populares de Apple iTunes. Es la solución a la prueba técnica front-end de BCNC/Inditex.

- **Aplicación desplegada:** <https://yeraydirod.github.io/BCNC-Inditex/>
- **Repositorio:** <https://github.com/yeraydirod/BCNC-Inditex>
- **Versión:** `v1.0.0`

> Los datos que cito (tamaños, número de tests, peticiones) los he medido con los comandos que se indican, el 2026-12-24, sobre la versión que se entrega. Si cambian, hay que volver a medirlos.

## Índice

1. [Qué hace](#1-qué-hace)
2. [Cómo ejecutarlo](#2-cómo-ejecutarlo)
3. [Funcionalidad y rutas](#3-funcionalidad-y-rutas)
4. [Tecnologías](#4-tecnologías)
5. [Arquitectura](#5-arquitectura)
6. [Patrones y principios SOLID](#6-patrones-y-principios-solid)
7. [División en componentes](#7-división-en-componentes)
8. [Estado, datos y hooks](#8-estado-datos-y-hooks)
9. [Estrategia de caché](#9-estrategia-de-caché)
10. [Estilos, responsive y accesibilidad](#10-estilos-responsive-y-accesibilidad)
11. [Seguridad: HTML de las descripciones](#11-seguridad-html-de-las-descripciones)
12. [Tests](#12-tests)
13. [Calidad y flujo de trabajo](#13-calidad-y-flujo-de-trabajo)
14. [Despliegue](#14-despliegue)
15. [Decisiones de diseño y alternativas descartadas](#15-decisiones-de-diseño-y-alternativas-descartadas)
16. [Limitaciones conocidas y mejoras futuras](#16-limitaciones-conocidas-y-mejoras-futuras)
17. [Los 20 criterios de evaluación](#17-los-20-criterios-de-evaluación)

## 1. Qué hace

Tres vistas y una cabecera común:

- **Listado** de los 100 podcasts musicales más populares, con filtro inmediato por título y autor.
- **Detalle de un podcast**, con su barra lateral y la tabla de episodios paginada.
- **Detalle de un episodio**, con su descripción en HTML y un reproductor de audio nativo.

La navegación ocurre siempre en el cliente (sin recargar el documento) y las URLs son limpias, sin `#`. Los datos se guardan en el navegador y no se vuelven a pedir hasta pasadas 24 horas.

## 2. Cómo ejecutarlo

Requisitos: **Node.js 24** (ver `.nvmrc`) y **npm 11**.

```bash
npm ci
```

La aplicación tiene los dos modos que pide el enunciado.

| Modo                        | Comandos                                                   | Resultado                                                                          |
| --------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **Development**             | `npm run dev`                                              | Servidor en <http://localhost:5173>, assets sin minimizar y recarga en caliente.   |
| **Production**              | `npm run build` y `npm run preview`                        | `dist/` con assets concatenados y minimizados, servido en <http://localhost:4173>. |
| **Artefacto sin minimizar** | `npm run build:dev` y `npx vite preview --outDir dist-dev` | `dist-dev/` estático, un solo JavaScript legible, sin minimizar.                   |

Sobre `build:dev`: usa el modo `development` de Vite, así que además de no minimizar el código usa **la versión de desarrollo de React**. Pesa bastante más (1 148 kB frente a 405 kB de JavaScript, medido) y es solo para inspeccionar el código; no es un artefacto para publicar.

Otros comandos:

| Comando                 | Qué hace                                              |
| ----------------------- | ----------------------------------------------------- |
| `npm run build:pages`   | Build para GitHub Pages (con `404.html`)              |
| `npm run typecheck`     | Comprueba tipos con TypeScript 7                      |
| `npm run lint`          | ESLint (0 errores y 0 avisos)                         |
| `npm run format`        | Formatea con Prettier (`format:check` solo comprueba) |
| `npm test`              | Tests unitarios y de integración (Vitest)             |
| `npm run test:coverage` | Tests con cobertura (umbral del 80 %)                 |
| `npm run test:e2e`      | Tests E2E (Playwright) contra el build de producción  |

Los tests E2E necesitan Chromium una sola vez: `npx playwright install chromium`.

**Servir la app desde otra ruta.** Por defecto se sirve desde `/`. Para servirla desde otra (GitHub Pages usa `/BCNC-Inditex/`) se usa **una única variable**, `VITE_BASE_PATH` (ver `.env.example`): `vite.config.ts` la usa como `base` de Vite (URLs de los assets) y el router lee el mismo valor, `import.meta.env.BASE_URL`, como `basename`. Debe empezar por `/`; una base relativa falla con un error claro. `vite preview` también la lee, así que hay que pasarla a `build` **y** a `preview`:

```bash
VITE_BASE_PATH=/BCNC-Inditex/ npm run build
VITE_BASE_PATH=/BCNC-Inditex/ npm run preview
```

## 3. Funcionalidad y rutas

| Ruta                                     | Vista                                     |
| ---------------------------------------- | ----------------------------------------- |
| `/`                                      | Listado de podcasts (top 100)             |
| `/podcast/:podcastId`                    | Detalle de un podcast (episodios)         |
| `/podcast/:podcastId/episode/:episodeId` | Detalle de un episodio                    |
| cualquier otra                           | Página «Not found» con un botón `GO HOME` |

**Cabecera.** El título «Podcaster» enlaza siempre a `/`. Arriba a la derecha, un indicador aparece mientras una navegación espera datos y desaparece al terminar. La cabecera es **fija** (`position: sticky`), así que el indicador se ve aunque la página esté desplazada. En la primera carga, mientras se descargan los datos, se muestra con el indicador activo (`HydrateFallback`).

**Listado (`/`).**

- Los datos salen del feed del top 100. El _loader_ de la ruta garantiza que están en la caché (`queryClient.query`, que respeta las 24 h) y la página los lee con `useSuspenseQuery`, sin estado de carga propio.
- El filtro busca por título y autor, sin distinguir mayúsculas ni acentos (`tiesto` encuentra «Tiësto»), mientras se escribe, y un contador muestra los resultados. Su texto vive en un **Context** (`PodcastFilterProvider`), así que se conserva al ir a un detalle y volver con «atrás», y se vacía al volver por un enlace (título de la cabecera o `GO HOME`). Se descartó guardarlo en la URL (`?q=`) porque cada pulsación sería una navegación que revalida los _loaders_.
- Rejilla `auto-fill` con ancho mínimo de tarjeta: 4 columnas en el ancho máximo y 3, 2 y 1 al estrechar, sin desbordar.
- Estados: listado vacío → «No data»; filtro sin coincidencias → «No podcasts match your search».
- Portadas con `loading="lazy"`, `width` y `height` fijos (sin saltos de maquetación) y `alt=""`, porque el título está al lado.

**Detalle de un podcast.**

- El _loader_ pide **a la vez** el listado (de él sale la descripción) y los episodios (lookup). Con el listado ya en caché solo se pide el lookup. Un id desconocido muestra «Not found».
- Barra lateral con imagen, título, autor y descripción; sección principal con «Episodes: N» y la tabla (título, fecha `d/M/aaaa` y duración `m:ss` o `h:mm:ss`). Los formateadores son funciones puras en UTC, sin `Intl`, para que el resultado no dependa del idioma ni de la zona horaria.
- **Paginación en cliente**: iTunes devuelve hasta 200 episodios y no admite `offset`, así que se paginan de 20 en 20. La página vive en `?page=N` (se conserva al recargar y con «atrás»); un valor inválido o fuera de rango se corrige al mostrarlo sin reescribir la URL. Al cambiar de página se sube al principio de la tabla.
- Si hay menos episodios descargados que el total (`Episodes: N` usa `trackCount`), una nota lo indica.
- Por debajo de 48 rem, la barra lateral y la tabla se apilan.

**Detalle de un episodio.**

- La misma barra lateral, aquí con la portada, el título y el autor enlazando al podcast.
- La descripción se interpreta como HTML y se sanea antes (ver [sección 11](#11-seguridad-html-de-las-descripciones)).
- `<audio controls preload="none">` nativo: no descarga el audio hasta que se pulsa reproducir. Sin URL de audio se muestra «No audio available for this episode».
- Si el episodio no está entre los 200 descargados, se trata como «Not found».

**Errores.** Si falla la carga de una vista (por ejemplo, iTunes no responde) se muestra una página de error («Oops», con `GO HOME`) dentro del layout, con la cabecera visible, y el error se escribe en la consola con su mensaje y su traza. `RouteErrorBoundary` elige la página según el error: un 404, `PodcastNotFoundError` o `EpisodeNotFoundError` → «Not found»; cualquier otro → «Oops».

## 4. Tecnologías

| Tecnología                         | Versión       | Para qué se usa y por qué esa                                                                                                                     |
| ---------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Vite** (Rolldown)                | 8             | Bundler y servidor de desarrollo. Arranque instantáneo y, en producción, concatena y minimiza (criterio 10 y 16).                                 |
| **React**                          | 19            | Biblioteca de UI. Componentes funcionales y hooks.                                                                                                |
| **TypeScript**                     | 7 (y 6 alias) | Tipado estricto en todo el código. Ver [la nota sobre TypeScript 7 y 6](#nota-sobre-typescript-7-y-6).                                            |
| **React Router**                   | 8             | Enrutado con URLs limpias y _data router_: los _loaders_ cargan los datos antes de pintar y `useNavigation` alimenta el indicador.                |
| **TanStack Query**                 | 5.108.9       | Caché de datos con caducidad de 24 h y persistencia en `localStorage` por consulta. Versión exacta porque la API de persistencia es experimental. |
| **DOMPurify**                      | 3.5.2         | Saneado del HTML de las descripciones. Versión exacta.                                                                                            |
| **CSS Modules + variables CSS**    | —             | Estilos escritos desde cero, con ámbito por componente y tokens en `:root`. Sin librerías de componentes ni frameworks de CSS.                    |
| **Vitest + Testing Library + MSW** | 5 / 16 / 3    | Tests unitarios y de integración. MSW simula la API de iTunes a nivel de red.                                                                     |
| **Playwright**                     | 1.66          | Tests E2E en Chrome sobre el build de producción.                                                                                                 |
| **ESLint + Prettier**              | 9 / 3         | Lint con reglas con tipos, accesibilidad y capas; formato único.                                                                                  |
| **GitHub Actions / Pages**         | —             | CI en cada PR y despliegue desde `main`.                                                                                                          |

No hay librerías de componentes (antd, MUI…): todos los componentes y todo el CSS están escritos desde cero. El estado compartido se gestiona con **Context API**.

### Nota sobre TypeScript 7 y 6

El proyecto se compila y se comprueba con **TypeScript 7**, instalado como `typescript7`. Además, `typescript` es un alias de `@typescript/typescript6`: `typescript-eslint` todavía no soporta TypeScript 7 y necesita la API de compilador de la 6. Es la convivencia que propone el propio equipo de TypeScript.

- `node_modules/.bin/tsc` es el de TypeScript 6. Por eso `npm run typecheck` llama al compilador de la 7 por su ruta (`node_modules/typescript7/bin/tsc`).
- El editor usará el `typescript` de `node_modules` (la 6).

Cuando `typescript-eslint` soporte TypeScript 7 se elimina el alias.

## 5. Arquitectura

**Hexagonal (puertos y adaptadores) por módulos**, con la regla de que las dependencias apuntan siempre hacia el dominio.

```
src/
├── app/                      composition root: main.tsx, routes, router, providers y dependencias
├── modules/
│   └── podcasts/
│       ├── domain/           entidades (Podcast, Episode…), errores y el puerto PodcastRepository
│       ├── application/      funciones puras: filtrar, componer el detalle, buscar un episodio
│       ├── infrastructure/   adaptador de iTunes: HTTP, validación y mapeo a dominio
│       └── ui/               páginas, componentes, hooks, loaders, contextos y formateadores
└── shared/
    ├── infrastructure/       cliente HTTP y caché persistente
    └── ui/                   componentes genéricos (cabecera, errores, reproductor…) y estilos
tests/                        integración, arquitectura, accesibilidad, MSW y fixtures
e2e/                          Playwright
scripts/                      utilidades del build (add404)
spec/                         Spec Driven Development: constitución y features
```

```
                 ┌────────────────────────────────────────┐
                 │  app  (composition root)               │  puede importar de todas las capas
                 └───────────────┬────────────────────────┘
        ┌────────────────────────┼─────────────────────────┐
        ▼                        ▼                         ▼
   ┌─────────┐   ┌───────────────────────┐   ┌──────────────────────┐
   │   ui    │──►│     application       │   │    infrastructure    │
   │         │   │  (funciones puras)    │   │  (adaptador iTunes)  │
   └────┬────┘   └───────────┬───────────┘   └──────────┬───────────┘
        │                    ▼                          │
        └──────────────►┌──────────┐◄───────────────────┘
                        │  domain  │   entidades, errores y puertos
                        └──────────┘
```

**La regla de dependencias** no es una convención: la hace cumplir ESLint (`eslint-plugin-boundaries`, regla `boundaries/dependencies`, en `eslint.config.js`) y un test (`tests/architecture/layers.test.ts`) comprueba que la regla salta cuando se rompe.

| Capa             | Puede importar de                          | No puede importar de   |
| ---------------- | ------------------------------------------ | ---------------------- |
| `domain`         | solo `domain`                              | todo lo demás          |
| `application`    | `application`, `domain`                    | `ui`, `infrastructure` |
| `infrastructure` | `domain`, `shared/infrastructure`          | `ui`, `application`    |
| `ui`             | `ui`, `application`, `domain`, `shared/ui` | `infrastructure`       |
| `shared/*`       | su propia capa                             | los módulos            |
| `app`            | todas                                      | —                      |

Además, `domain` y `application` **no pueden importar paquetes externos** (otra regla de ESLint): en el interior no hay React, ni TanStack, ni nada del navegador.

**Por qué hexagonal y no una carpeta por tipo (`components/`, `hooks/`…).**

- **Escala**: añadir otro módulo (por ejemplo, favoritos) es una carpeta nueva con las mismas cuatro capas, sin tocar las existentes.
- **Cambiar la fuente de datos no toca la UI**: la UI depende del puerto `PodcastRepository`, no de iTunes. Cambiar de API es escribir otro adaptador.
- **Lo importante se prueba sin navegador**: el filtro, la composición del detalle o la búsqueda de un episodio son funciones puras con tests directos.
- **El coste**: más ficheros y más disciplina que en una app de tres pantallas. Se acepta porque el criterio 4 pide justo separación en capas, escalabilidad y modularidad, y porque el lint lo hace barato de mantener.

**Composition root.** Todo se cablea en `src/app`: `createAppDependencies` crea el repositorio de iTunes, la caché persistente y el cliente de consultas; `AppProviders` los reparte por Context; `routes.tsx` y `router.ts` montan las rutas con sus _loaders_.

## 6. Patrones y principios SOLID

Cada letra, con un ejemplo real:

- **S · Responsabilidad única.** `filterPodcasts` (`application/`) solo filtra y no sabe nada de React; `FilterInput` solo pinta un campo de texto; `usePodcastFilter` los une. Cada pieza se prueba sola y se entiende en menos de un minuto.
- **O · Abierto/cerrado.** El puerto `PodcastRepository` es el punto de extensión: una fuente nueva es un adaptador nuevo que lo implemente, sin modificar ningún componente, hook ni _loader_.
- **L · Sustitución de Liskov.** Cualquier implementación del puerto es intercambiable porque el contrato está escrito en el propio puerto, incluidos sus errores (`@throws PodcastNotFoundError`). El adaptador de iTunes lo cumple y los tests de la capa de datos (`tests/integration/data-layer.test.ts`) lo ejercitan de extremo a extremo.
- **I · Segregación de interfaces.** El puerto tiene solo dos métodos (`getTopPodcasts` y `getPodcastEpisodes`), y los componentes reciben únicamente las props que usan: `PodcastCard` recibe un `Podcast`, no un repositorio ni un router.
- **D · Inversión de dependencias.** La UI depende de la abstracción: `usePodcastRepository` lee el puerto de un Context y `PodcastRepositoryProvider` lo inyecta. Quien conoce la implementación concreta (iTunes) es el _composition root_ (`createAppDependencies`).

Patrones usados:

- **Puertos y adaptadores**, descrito arriba.
- **Inyección de dependencias con Context** (`PodcastRepositoryProvider`).
- **Mapeadores en la frontera** (`infrastructure/itunes/mappers.ts`): el feed de iTunes usa claves con prefijo (`im:name`, `im:artist`) y el id está en `id.attributes["im:id"]`; todo eso se traduce a entidades de dominio en la infraestructura y no llega a la UI. Las respuestas se validan (`guards.ts`) antes de mapearlas.
- **_Loaders_ de ruta**: los datos se cargan antes de renderizar, y las páginas los leen de la caché con `useSuspenseQuery`.
- **Custom hooks** para toda la lógica (ver [sección 8](#8-estado-datos-y-hooks)) y **funciones puras** para lo demás.
- **Componentes de presentación puros**: reciben props y no conocen TanStack Query, repositorios ni el router; las páginas son las que montan hooks y componentes.

## 7. División en componentes

Criterio: **un componente hace una cosa y se entiende en menos de un minuto**; si mezcla dos responsabilidades o crece demasiado, se divide. Los de presentación son puros y la lógica vive en hooks o funciones puras.

| Componente                   | Responsabilidad                                                    | Por qué es un componente aparte                                                          |
| ---------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| `Header` (shared)            | Título enlace y hueco para el indicador                            | Es de toda la app y no depende de ninguna vista                                          |
| `NavigationIndicator`        | Pinta el punto de «cargando» y su texto para lectores de pantalla  | Solo recibe `isActive`; el estado del router lo lee `useIsNavigating`                    |
| `ErrorPage`, `NotFoundPage`  | Páginas de error y de «Not found», ambas con `GO HOME`             | Las comparten todas las rutas                                                            |
| `EmptyState` (shared)        | Mensaje cuando no hay nada que mostrar                             | Lo usan «No data» y «sin coincidencias»                                                  |
| `PodcastGrid`                | La rejilla de tarjetas                                             | Aísla el CSS de la rejilla del de la tarjeta                                             |
| `PodcastCard`                | Una tarjeta del listado, enlazada al detalle                       | Una sola cosa: pintar un `Podcast`                                                       |
| `FilterInput`                | Campo de texto del filtro                                          | Controlado desde fuera: no sabe de qué filtra                                            |
| `ResultsBadge`               | El contador de resultados                                          | Número y estilo, nada más                                                                |
| `SidebarLayout`              | Dos columnas: barra lateral y contenido                            | Lo usan el detalle del podcast y el del episodio                                         |
| `PodcastSidebar`             | Imagen, título, autor y descripción; enlaces opcionales (`linkTo`) | Una sola barra para las dos vistas de detalle                                            |
| `EpisodeCount`               | «Episodes: N»                                                      | Separa el dato (`trackCount`) de la tabla                                                |
| `EpisodeTable`, `EpisodeRow` | La tabla y cada fila de episodio                                   | La fila es la unidad que se formatea y enlaza                                            |
| `Pagination`                 | Controles de página como enlaces (`‹ 1 2 … 10 ›`)                  | La lógica de páginas está en `usePagination` y `getPageItems`                            |
| `EpisodeDetails`             | Título, descripción, reproductor y mensaje si no hay audio         | Junta `SafeHtml` y `AudioPlayer`                                                         |
| `SafeHtml` (shared)          | **Único** sitio con `dangerouslySetInnerHTML`, siempre tras sanear | Concentra el riesgo en un punto, y un test de arquitectura lo garantiza                  |
| `AudioPlayer` (shared)       | `<audio>` nativo con `preload="none"`                              | Reutilizable y sin lógica de dominio (el mensaje «sin audio» lo decide `EpisodeDetails`) |

Las páginas (`PodcastListPage`, `PodcastDetailPage`, `EpisodeDetailPage`) solo ensamblan: llaman a sus hooks y colocan componentes.

## 8. Estado, datos y hooks

**Estado global con Context API** (lo que pide el enunciado). Hay dos contextos, cada uno con una sola razón de ser:

- `PodcastRepositoryContext`: inyecta el repositorio (el puerto) a la UI.
- `PodcastFilterContext`: el texto del filtro, que debe sobrevivir a la navegación.

El resto no es estado global: los datos del servidor viven en la caché de TanStack Query, la página actual en la URL (`?page=N`) y el estado de la navegación en el router.

**Custom hooks** (`ui/hooks` y `shared/ui/hooks`), cada uno con su test:

| Hook                        | Qué hace                                                                      |
| --------------------------- | ----------------------------------------------------------------------------- |
| `usePodcasts`               | El top 100, leído de la caché que llenó el _loader_                           |
| `usePodcastDetail`          | Un podcast con sus episodios (une listado y lookup)                           |
| `useEpisode`                | Un episodio, con `PodcastNotFoundError` o `EpisodeNotFoundError` si no existe |
| `usePodcastFilter`          | El texto compartido del filtro aplicado a una lista                           |
| `usePagination`             | Divide en páginas de 20, con la página en `?page=`                            |
| `useResetFilterOnArrival`   | Vacía el filtro al llegar al listado por un enlace, y lo conserva con «atrás» |
| `useScrollIntoViewOnChange` | Sube al principio de la tabla al cambiar de página                            |
| `useIsNavigating`           | Si hay una navegación en curso; aísla la dependencia del router               |

## 9. Estrategia de caché

El enunciado pide que el listado y cada detalle se guarden en cliente y no se vuelvan a pedir hasta pasado un día. Se resuelve con **TanStack Query** y su persistencia por consulta en `localStorage`.

**Qué se guarda y cómo**

- Cada operación del repositorio es una consulta distinta: el top 100 (`['podcasts','top']`) y los episodios de cada podcast (`['podcasts','episodes', id]`). El top 100 se descarga una sola vez y sirve al listado y a todos los detalles (de él sale la descripción del podcast, que el lookup no trae).
- Se guardan **modelos de dominio ya mapeados**, no las respuestas en bruto de iTunes: pesan mucho menos.
- **Una clave de `localStorage` por consulta** (`podcaster-query-<consulta>`). Solo se reescribe la que cambia, y si una no cabe en la cuota las demás no se ven afectadas.
- Solo se persisten las consultas que terminaron bien.

**Cuándo caduca**

- Una entrada es válida **24 h contadas desde su última descarga** (`staleTime` y `maxAge`). Durante ese tiempo no se hace ninguna petición, ni siquiera tras recargar la página.
- Pasadas las 24 h se vuelve a pedir y la entrada se sustituye. Al arrancar la app se borran en segundo plano las entradas caducadas, corruptas o de otra versión de los datos (`CACHE_BUSTER`).
- No hay reintentos automáticos ni revalidación al enfocar la ventana o reconectar: no cumplirían el «no se vuelve a pedir» y, sin interfaz de error, solo generarían tráfico.

**Qué mejora se consigue** (medido en Chrome con el build de producción y datos reales de iTunes)

| Caso                                           | Peticiones a iTunes | Datos                                                             |
| ---------------------------------------------- | ------------------- | ----------------------------------------------------------------- |
| Primera visita (listado y un detalle)          | 2                   | 193 KB + 626 KB en bruto (34 KB + 150 KB por la red, comprimidos) |
| Reabrir el mismo podcast en la misma sesión    | 0                   | 0                                                                 |
| Recargar la página o volver dentro de las 24 h | 0                   | 0                                                                 |
| Abrir otro podcast con el listado ya cacheado  | 1 (solo el lookup)  | solo el lookup, no el listado                                     |

Lo que se guarda pesa menos que lo que se descarga: el top 100 ocupa unos 62 000 caracteres en `localStorage` frente a los 193 KB de la respuesta, y los episodios de un podcast de ejemplo unos 256 000 frente a 626 KB.

**Cuando algo falla**

- Una petición fallida **no se reintenta ni se persiste**, se escribe en consola con su mensaje y su traza y la vista muestra la página de error.
- Si `localStorage` no está disponible, está lleno o un dato está corrupto, la app **sigue funcionando con la caché en memoria** y lo registra en consola. No hay desalojo de entradas por cuota: cada detalle ocupa unos 250 KB y el límite de `localStorage` ronda los 5 MB, así que caben unas dos decenas; no es un flujo habitual y no justifica la complejidad.

**Limitaciones**

- Una consulta que ya está en memoria y supera las 24 h dentro de una misma sesión larga se muestra y se renueva en segundo plano (comportamiento normal de TanStack Query).
- La API de persistencia por consulta se llama `experimental_createQueryPersister`. Se fija la versión exacta del paquete y el test de integración la ejercita de extremo a extremo.
- No se usa proxy: iTunes responde con CORS abierto y `allorigins.win`, que sugiere el enunciado, devolvía un error 522 al probarlo. Si iTunes dejara de permitir CORS, habría que poner un proxy propio delante.

## 10. Estilos, responsive y accesibilidad

**CSS desde cero.** CSS Modules (un `.module.css` por componente, con ámbito propio) y **variables CSS** en `src/shared/ui/styles/tokens.css`: colores, espaciados, tipografía, radios, sombras y anchos. Los estilos globales se limitan a un _reset_ pequeño. No hay frameworks ni preprocesadores.

**Responsive** (revisado en 320, 375, 768, 1024, 1280 y 1920 px con datos reales y las tres vistas: sin desbordamiento horizontal en ninguna combinación).

- La rejilla del listado se adapta sola (`auto-fill` con ancho mínimo de tarjeta).
- Barra lateral y tabla se apilan por debajo de 48 rem; la tabla tiene su propio `overflow-x` por si un título largo no cabe.
- El contenido tiene un ancho máximo (`--layout-max-width`) y se centra en pantallas anchas.
- La cabecera mide 44 px a todos los anchos y se mantiene fija; lo que se desplaza hasta la vista (al paginar) deja sitio debajo de ella, y el foco del teclado tampoco queda tapado (`scroll-margin-top` y `scroll-padding-top`).

**Accesibilidad: contraste y foco.** Los colores cumplen **WCAG 2.2 AA**. Un test (`tests/a11y/tokens-contrast.test.ts`) lee `tokens.css`, calcula las razones de contraste y falla si alguna baja del mínimo; también falla si un CSS usa como color de texto un token no comprobado.

| Par                                                       | Contraste       | Mínimo |
| --------------------------------------------------------- | --------------- | ------ |
| Texto atenuado (`#6e6e6e`) sobre blanco / fila rayada     | 5,10:1 / 4,84:1 | 4,5    |
| Enlace azul (`#2e72ab`) sobre blanco / fila rayada        | 5,11:1 / 4,85:1 | 4,5    |
| Blanco sobre el azul (insignia, página actual, `GO HOME`) | 5,11:1          | 4,5    |
| Borde del campo de filtro (`#8a8a8a`) sobre blanco        | 3,45:1          | 3      |
| Anillo de foco (`#286090`) sobre blanco / fila rayada     | 6,63:1 / 6,30:1 | 3      |

El anillo de foco es un único estilo global (`:focus-visible`) y no el del navegador, cuyo color depende del color de acento del sistema (en una prueba salió naranja, a 2,4:1 sobre blanco). Se comprobó con Tab en las tres vistas que todos los elementos enfocables, incluido el reproductor, lo muestran. Los azules y grises son ligeramente más oscuros que los del mockup (`#337ab7` y `#777777`) para llegar al mínimo; el cambio no se aprecia como un rediseño. El resto: HTML semántico (`header`, `main`, `table` con `scope`, listas), nombres accesibles, `role="status"` para el indicador de navegación, `prefers-reduced-motion` respetado y reglas `jsx-a11y` en el lint.

Esto es una revisión manual y automática de contraste, no una auditoría completa: **no se ha pasado Lighthouse** (ver [sección 16](#16-limitaciones-conocidas-y-mejoras-futuras)) y no se ha probado con lectores de pantalla.

## 11. Seguridad: HTML de las descripciones

La descripción de un episodio viene de un servicio externo y se inserta como HTML interpretado, así que antes pasa por **DOMPurify** (`sanitizeHtml`, con una instancia propia y versión exacta). `SafeHtml` es el único sitio del código que usa `dangerouslySetInnerHTML` y un test de arquitectura lo garantiza. La política es una lista cerrada:

- **Etiquetas:** `a`, `b`, `strong`, `i`, `em`, `u`, `p`, `br`, `ul`, `ol`, `li`, `blockquote`, `code`, `pre` y `h3`–`h6`. Del resto se conserva el texto.
- **Atributos:** solo `href`, y solo con `http:`, `https:` o `mailto:` (sin `javascript:`, `data:` ni URL relativas al protocolo). No se permiten `style`, `class`, `data-*` ni manejadores `on*`.
- **Enlaces:** se abren en una pestaña nueva con `rel="noopener noreferrer"`.
- **Sin imágenes ni `iframe`:** evita píxeles de rastreo y que se rompa el diseño. Se prefiere perder formato a ejecutar código.

Con datos reales de iTunes (3 821 episodios de 40 podcasts, comprobados el 2026-12-23) ninguna descripción traía etiquetas HTML, solo texto con saltos de línea; por eso la descripción usa `white-space: pre-line`. El saneado se prueba con ataques (script, `onerror`, `javascript:`, `data:`, `iframe`, `style`, SVG, formularios…) en tests unitarios, de integración y E2E. Coste: unos 35 kB más de JavaScript (unos 13 kB comprimido).

## 12. Tests

Tres niveles, más pruebas de arquitectura y accesibilidad. **328 tests en Vitest y 26 E2E en Playwright** (medido con `npm run test:coverage` y `npm run test:e2e`).

| Nivel                | Dónde                                 | Qué prueba                                                                                          | Nº  |
| -------------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------- | --- |
| **Unitarios**        | junto a cada fichero (`*.test.ts(x)`) | Cada componente, hook, función pura, mapeador y formateador, con React Testing Library              | 244 |
| **Integración**      | `tests/integration/`                  | Cada vista real con su router, providers y la API simulada con MSW: carga, caché y navegación       | 54  |
| **Arquitectura**     | `tests/architecture/`                 | Que el lint de capas salta cuando se rompe, y que `dangerouslySetInnerHTML` solo está en `SafeHtml` | 10  |
| **Accesibilidad**    | `tests/a11y/`                         | Contrastes WCAG de los tokens de color                                                              | 9   |
| Utilidades y scripts | `tests/utils/`, `scripts/`            | Cálculo de contraste y `add404`                                                                     | 11  |
| **E2E**              | `e2e/`                                | El producto real en Chrome: flujos, URLs, consola limpia, prefijo de Pages, maquetación             | 26  |

**Cobertura** (`npm run test:coverage`, umbral del 80 % exigido en la CI): 100 % de líneas y de funciones y 99,33 % de ramas.

Las fixtures de MSW y de los E2E son **respuestas reales de iTunes** grabadas, para que los tests no dependan de la red ni del top que cambia cada día.

Ejemplos reales, recortados:

**Unitario** (`src/modules/podcasts/application/filterPodcasts.test.ts`): una función pura, probada con datos directos.

```ts
const podcasts = [
  buildPodcast({ id: '1', title: 'The Daily', author: 'The New York Times' }),
  buildPodcast({ id: '2', title: 'Club Life', author: 'Tiësto' }),
];

it('matches the title', () => {
  expect(ids(filterPodcasts(podcasts, 'daily'))).toEqual(['1']);
});
```

**Hook** (`src/modules/podcasts/ui/hooks/usePagination.test.tsx`): con `renderHook` y un router en memoria.

```ts
it.each(['?page=abc', '?page=0', '?page=-1', '?page=1.5', '?page='])(
  'falls back to the first page for %s',
  (search) => {
    expect(setup(search).page).toBe(1);
  },
);
```

**Integración** (`tests/integration/podcast-list.test.tsx`): la vista real, con el router y la API simulada, y comprobando las peticiones.

```ts
it('renders the 100 podcasts as cards that link to their detail', async () => {
  renderApp();
  await filterBox();

  expect(cards()).toHaveLength(100);
  expect(screen.getByRole('link', { name: /The Joe Budden Podcast/ })).toHaveAttribute(
    'href',
    '/podcast/1535809341',
  );
  expect(requests).toEqual([TOP_URL]);
});
```

**E2E** (`e2e/navigation.spec.ts`): navegar por las tres vistas sin recargar el documento y con la consola limpia.

```ts
await page.evaluate(() => {
  Object.assign(window, { navigationMarker: 'alive' });
});
await page.getByRole('link', { name: PODCAST.title }).click();
// … episodio, y de vuelta por la cabecera …
expect(await page.evaluate((): unknown => Reflect.get(window, 'navigationMarker'))).toBe('alive');
expect(problems).toEqual([]);
```

`e2e/journey.spec.ts` recorre todo el flujo (filtro, podcast, página 2, episodio, vuelta por la barra lateral, «atrás» y vuelta por la cabecera); `e2e/layout.spec.ts` protege la alineación de la tabla y la cabecera fija; `e2e/pages/` comprueba el despliegue bajo `/BCNC-Inditex/`.

## 13. Calidad y flujo de trabajo

- **TypeScript estricto**: `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` y `verbatimModuleSyntax`; sin `any` ni `@ts-ignore`.
- **ESLint + Prettier**: reglas con tipos (`typescript-eslint`), `jsx-a11y`, hooks de React, `testing-library` y la regla de capas. `npm run lint` termina con **0 errores y 0 avisos** (`--max-warnings 0`).
- **CI** (`.github/workflows/ci.yml`) en cada PR, con cinco comprobaciones obligatorias: `quality` (formato, lint y tipos), `test` (con cobertura), `e2e`, `build` y `commitlint` (Conventional Commits).
- **Gitflow**: `main` (solo releases con tag) y `develop` (integración) están **protegidas**: solo se entra por PR con las cinco comprobaciones en verde. Cada funcionalidad vive en `feature/NNN-slug`, se integra en `develop` con merge commit y se publica en una `release/x.y.z` → `main` con tag `vX.Y.Z` y vuelta a `develop`. Hay un tag por entrega (`v0.1.0` a `v0.8.0`) y `v1.0.0` cierra la entrega.
- **Conventional Commits** (`feat`, `fix`, `test`, `docs`, `chore`…) con alcance, y plantilla de PR con checklist.
- **Sin hooks locales** (Husky): la CI es la puerta de calidad, así no hay formas de saltársela.

**Spec Driven Development.** Cada funcionalidad se escribió primero como especificación y solo se programó después de aprobarla. Por eso el repositorio incluye, además del código:

- [`spec/constitution/`](spec/constitution): misión, stack y arquitectura, y roadmap (lo que está hecho y lo que se valoró y se descartó).
- [`spec/features/NNN-slug/`](spec/features): `spec.md` (qué y criterios de aceptación), `plan.md` (cómo y por qué) y `tasks.md` (pasos) de cada una de las nueve features. Son el registro de las decisiones y quedan como documentación.
- [`AGENTS.md`](AGENTS.md) y `CLAUDE.md`: el contexto y las reglas de colaboración para quien (persona o IA) toque el repositorio. Esta prueba se desarrolló con un asistente de IA bajo esas reglas y con el autor aprobando cada especificación, plan y decisión.

## 14. Despliegue

La app se publica en **GitHub Pages**: <https://yeraydirod.github.io/BCNC-Inditex/>.

- **Cuándo:** el workflow `.github/workflows/deploy.yml` se ejecuta con cada push a `main` (que solo recibe releases con la CI en verde) y a mano con _Run workflow_.
- **Cómo:** el job `build` hace `npm ci` y `npm run build:pages` con `VITE_BASE_PATH=/BCNC-Inditex/`, y sube `dist`; el job `deploy`, el único con permisos de escritura en Pages, lo publica. No repite lint ni tests porque ya pasaron en la PR.
- **`404.html`:** GitHub Pages no puede reescribir rutas de una SPA y, para una URL sin fichero (una recarga en `/BCNC-Inditex/podcast/123`, un enlace compartido), sirve `404.html`. `build:pages` lo crea como copia de `index.html` (`scripts/add404.ts`), así que la app arranca en esa URL y el router la resuelve.
- **Configuración del repositorio:** _Settings → Pages → Source: GitHub Actions_. El _environment_ `github-pages` solo permite desplegar desde `main`.
- **Probar el prefijo en local:** `npm run test:e2e` compila una segunda vez con `/BCNC-Inditex/`, la sirve en el puerto 4174 y ejecuta `e2e/pages/`.

**Limitación conocida (decisión aceptada):** Pages responde con código HTTP 404 a esas URLs aunque la página se vea bien, y Chrome registra en la consola `Failed to load resource: the server responded with a status of 404` **solo** al recargar o abrir un enlace directo en una ruta interior (o una URL desconocida). No es un error de JavaScript ni de la app, y la portada y la navegación en cliente no lo producen. Se descartó la redirección desde `404.html` (técnica `spa-github-pages`) por la complejidad y el parpadeo que añade; si hiciera falta evitarlo, esa es la alternativa.

## 15. Decisiones de diseño y alternativas descartadas

| Decisión                                                  | Alternativas                                                        | Por qué esta                                                                                                                                                    |
| --------------------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Vite** como bundler                                     | Webpack                                                             | El enunciado admite «Webpack o similar»; Vite arranca al instante, minimiza en producción y necesita menos configuración.                                       |
| **TanStack Query** con persistencia por consulta          | Caché a mano en un Context, `localStorage` directo                  | Resuelve caducidad, duplicados y estado de carga ya probados. El Context se reserva para lo que es estado de la aplicación.                                     |
| **Una clave de `localStorage` por consulta**              | Persistir toda la caché en una sola clave                           | Se reescribe solo lo que cambia y un dato que no cabe no estropea los demás.                                                                                    |
| **Guardar modelos de dominio**, no la respuesta de iTunes | Guardar la respuesta en bruto                                       | Pesa de dos a tres veces menos y la caché no depende del formato de iTunes.                                                                                     |
| **Loaders de React Router** + `useSuspenseQuery`          | `useEffect` + estado de carga en cada página                        | Los datos están antes de pintar, no hay estados de carga en las páginas y el indicador sale del estado real del router.                                         |
| **Llamada directa a iTunes**, sin proxy                   | `allorigins.win` (lo sugiere el enunciado)                          | iTunes tiene CORS abierto, y `allorigins.win` devolvía un 522 al probarlo. Menos piezas y menos puntos de fallo.                                                |
| **Paginación en cliente** de 20 en 20 con `?page=N`       | Mostrar los 200 episodios; paginar en el servidor                   | La API no admite `offset`. La URL conserva la página al recargar y con «atrás».                                                                                 |
| **Filtro en un Context**, no en la URL                    | `?q=` en la URL                                                     | Cada pulsación sería una navegación que revalida los _loaders_.                                                                                                 |
| **CSS Modules + variables CSS**                           | Tailwind, styled-components, CSS global                             | El enunciado pide CSS desde cero y valora las variables. Los módulos dan ámbito sin dependencias ni _runtime_.                                                  |
| **DOMPurify** con lista cerrada                           | Sanear a mano con expresiones regulares; no sanear                  | Sanear HTML a mano es una fuente clásica de fallos de seguridad. Se prefiere perder formato a ejecutar código.                                                  |
| **Hexagonal por módulos**                                 | Carpetas por tipo (`components/`, `hooks/`…)                        | Responde al criterio de capas y escalabilidad, y el lint lo hace cumplir. Cuesta más ficheros.                                                                  |
| **Formateadores propios en UTC**                          | `Intl.DateTimeFormat`                                               | Resultado idéntico en cualquier idioma y zona horaria, y se prueba sin depender del entorno. Contra: un episodio cercano a medianoche puede mostrar el día UTC. |
| **Cabecera fija** para que el indicador se vea siempre    | Spinner a pantalla completa, barra de progreso, esqueletos de carga | Mantiene el diseño y el indicador que pide el enunciado y lo hace visible desde cualquier posición; lo demás cambia el alcance.                                 |
| **Colores algo más oscuros que el mockup**                | Respetar los del mockup                                             | Con los originales, el texto atenuado y los enlaces no llegan a 4,5:1 (WCAG AA). El cambio no se aprecia como un rediseño.                                      |
| **Sin Husky ni hooks locales**                            | Hooks de pre-commit                                                 | La CI con ramas protegidas es la puerta de calidad y no se puede saltar con `--no-verify`.                                                                      |
| **Sin SSR**                                               | Next.js                                                             | Es una mejora opcional del enunciado; una SPA estática encaja con GitHub Pages y con la caché en cliente.                                                       |

## 16. Limitaciones conocidas y mejoras futuras

**Limitaciones**

- **Hasta 200 episodios por podcast**: es el máximo de la API de iTunes y no admite `offset`. Un episodio más antiguo no se puede abrir y se trata como «Not found»; una nota lo avisa en la tabla.
- **La consola en Pages** al recargar en una ruta interior (ver [sección 14](#14-despliegue)).
- **Sin SSR**: la primera carga pinta el contenido cuando JavaScript lo descarga y lo ejecuta.
- **`localStorage` ronda los 5 MB** y no hay desalojo; cada detalle ocupa unos 250 KB.
- **Probado solo en Chrome de escritorio** (lo que indica el enunciado) y sin lectores de pantalla.
- **Lighthouse no se ha ejecutado.** Decidí no hacerlo: las puntuaciones de rendimiento dependen de la máquina y de la red, y no quería citar números que no pudiera defender. La accesibilidad se apoya en el test de contraste y en la revisión manual con teclado.
- **`build:dev` incluye React en modo desarrollo**, así que pesa mucho más que `dist/`; es para inspeccionar el código.

**Mejoras valoradas y descartadas por ahora** (también en [`spec/constitution/roadmap.md`](spec/constitution/roadmap.md))

- **Migas de pan** para volver al listado: el título de la cabecera ya enlaza a `/`.
- **Modo oscuro** opt-in: los mockups son claros y el indicador ocupa la esquina superior derecha.
- **_Prefetch_ al pasar el ratón** sobre una tarjeta (precargar el detalle).
- **Proxy propio** delante de iTunes, si dejara de permitir CORS.
- **Esqueletos de carga** en la página de destino, en lugar de esperar a los datos antes de navegar.

## 17. Los 20 criterios de evaluación

| #   | Criterio                                                                       | Cumple                | Evidencia                                                                                                                                                                                                  |
| --- | ------------------------------------------------------------------------------ | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | README con tecnologías, arquitectura, patrones, ejemplos de tests y decisiones | Sí                    | Este documento: secciones [4](#4-tecnologías), [5](#5-arquitectura), [6](#6-patrones-y-principios-solid), [12](#12-tests) y [15](#15-decisiones-de-diseño-y-alternativas-descartadas).                     |
| 2   | Claridad del código y SOLID                                                    | Sí                    | [Sección 6](#6-patrones-y-principios-solid), con un ejemplo real de cada letra. Funciones y componentes pequeños, comentados donde hay una razón no evidente.                                              |
| 3   | Linter sin alertas y formatter                                                 | Sí                    | `npm run lint` con `--max-warnings 0` (0 errores y 0 avisos) y Prettier con `format:check`, ambos en la CI (`quality`).                                                                                    |
| 4   | Capas y escalabilidad                                                          | Sí                    | Hexagonal por módulos, con la regla de dependencias en ESLint (`eslint.config.js`) y probada en `tests/architecture/`. [Sección 5](#5-arquitectura).                                                       |
| 5   | Consola limpia                                                                 | Sí, con una excepción | Los tests E2E comprueban que no hay errores ni avisos en los flujos. **Excepción:** el 404 de Pages al recargar en una ruta interior ([sección 14](#14-despliegue)).                                       |
| 6   | Responsive y CSS desde cero                                                    | Sí                    | CSS Modules y variables propias, sin frameworks; revisado en seis anchos (320–1920 px) sin desbordes. [Sección 10](#10-estilos-responsive-y-accesibilidad).                                                |
| 7   | Herramientas de GitHub y nomenclatura estándar                                 | Sí                    | Gitflow con ramas `feature/`, `release/` y tags `v0.1.0`–`v1.0.0`; Conventional Commits validados en la CI; PR con plantilla; `main` y `develop` protegidas. [Sección 13](#13-calidad-y-flujo-de-trabajo). |
| 8   | Los tests pasan                                                                | Sí                    | 328 tests de Vitest y 26 E2E de Playwright en verde en la CI, con cobertura del 100 % de líneas. [Sección 12](#12-tests).                                                                                  |
| 9   | Modular, por componentes, y por qué esa división                               | Sí                    | Tabla de componentes y responsabilidades en la [sección 7](#7-división-en-componentes).                                                                                                                    |
| 10  | Bundler (Webpack o similar)                                                    | Sí                    | Vite 8 (Rolldown) para desarrollo y producción.                                                                                                                                                            |
| 11  | Custom hooks                                                                   | Sí                    | Ocho hooks propios (más los de lectura de los contextos), todos con test ([sección 8](#8-estado-datos-y-hooks)).                                                                                           |
| 12  | TypeScript con tipado completo                                                 | Sí                    | `strict` y opciones adicionales, sin `any` ni `@ts-ignore`; `npm run typecheck` en la CI.                                                                                                                  |
| 13  | Componentes desde cero                                                         | Sí                    | Todos los componentes de `src/` están escritos a mano; la única dependencia visual es React.                                                                                                               |
| 14  | Caché, con mejoras y estrategia                                                | Sí                    | [Sección 9](#9-estrategia-de-caché): 24 h por consulta, persistida; 2 peticiones la primera vez y 0 al recargar.                                                                                           |
| 15  | Diseño fiel al propuesto                                                       | Sí, con matices       | Misma estructura y estilo que los mockups. Cambios deliberados: colores algo más oscuros por contraste, cabecera fija y foco de teclado visible.                                                           |
| 16  | Modo desarrollo sin minimizar y producción minimizado                          | Sí                    | `npm run dev` y `npm run build` (más `build:dev`, un artefacto sin minimizar). [Sección 2](#2-cómo-ejecutarlo).                                                                                            |
| 17  | Requisitos funcionales de cada apartado                                        | Sí                    | Cabecera, listado, detalle de podcast y de episodio, según las secciones del enunciado. [Sección 3](#3-funcionalidad-y-rutas). Salvedad: máximo de 200 episodios (API).                                    |
| 18  | Sin librerías de componentes; estado con Context API                           | Sí                    | Sin antd, MUI ni similares; Context para el repositorio y el filtro ([sección 8](#8-estado-datos-y-hooks)).                                                                                                |
| 19  | Mejoras: despliegue, SSR, variables CSS                                        | Parcial               | **Desplegada** en GitHub Pages y con **variables CSS**. **No hay SSR** (decisión razonada en la [sección 15](#15-decisiones-de-diseño-y-alternativas-descartadas)).                                        |
| 20  | Se puede probar y cumple lo pedido                                             | Sí                    | `npm ci` y `npm run dev`, o la URL desplegada. Se han añadido el saneado, la paginación y el modo `build:dev` sin cambiar el comportamiento pedido.                                                        |
