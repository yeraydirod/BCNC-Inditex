# Podcaster

SPA para escuchar los podcasts musicales más populares de Apple iTunes. Es la solución a la prueba técnica front-end de BCNC/Inditex.

> **Estado:** en desarrollo. Esta versión (`v0.3.0`) contiene la base del proyecto, el esqueleto navegable (router con URLs limpias, cabecera, indicador de navegación y página «Not found») y la capa de datos con su caché de 24 h. Las vistas aún son placeholders; el contenido llega en las siguientes features (ver [roadmap](spec/constitution/roadmap.md)).

## Requisitos

- Node.js 24 (ver `.nvmrc`)
- npm 11

## Instalación

```bash
npm ci
```

Para los tests E2E hace falta descargar Chromium una sola vez:

```bash
npx playwright install chromium
```

## Cómo ejecutar la aplicación

La aplicación tiene dos modos, como pide el enunciado.

### Modo development

Assets **sin minimizar**, con recarga en caliente.

```bash
npm run dev
```

Se sirve en http://localhost:5173.

### Modo production

Assets **concatenados y minimizados**.

```bash
npm run build
npm run preview
```

`build` genera la carpeta `dist/` y `preview` la sirve en http://localhost:4173.

## Rutas

La navegación es siempre en cliente (SPA, React Router) y las URLs son limpias, sin `#`.

| Ruta                                     | Vista                                     |
| ---------------------------------------- | ----------------------------------------- |
| `/`                                      | Listado de podcasts (top 100)             |
| `/podcast/:podcastId`                    | Detalle de un podcast (episodios)         |
| `/podcast/:podcastId/episode/:episodeId` | Detalle de un episodio                    |
| cualquier otra                           | Página «Not found» con un botón `GO HOME` |

Un podcast que no está en el top 100 (id desconocido) también muestra «Not found»: el _loader_ lanza una respuesta 404 y `RouteErrorBoundary` elige la página según el error (404 → «Not found», cualquier otro → «Oops»).

Si falla la carga de una vista (por ejemplo, iTunes no responde) se muestra una página de error («Oops», con `GO HOME`) dentro del layout, con la cabecera visible, y el error se escribe en la consola con su mensaje y su traza. `GO HOME` vuelve a `/` y, como una consulta fallida no queda en caché, reintenta la descarga.

El título «Podcaster» de la cabecera enlaza siempre a `/`. Arriba a la derecha, un indicador aparece mientras una navegación espera datos y desaparece al terminar la transición.

> El indicador refleja el estado real del router. En la primera carga, mientras se descargan los datos, la cabecera se muestra con el indicador activo (`HydrateFallback`).

## Vista principal

- **Datos:** el _loader_ de `/` garantiza que el top 100 está en la caché (`queryClient.query`, que respeta las 24 h) y la página lo lee con `useSuspenseQuery`, sin estado de carga propio.
- **Filtro:** busca por título y autor, sin distinguir mayúsculas ni acentos (`tiesto` encuentra «Tiësto»), mientras se escribe. El texto vive en un **Context** (`PodcastFilterProvider`), así que se conserva al ir a un detalle y volver con el botón de atrás, y se vacía al volver por un enlace (título de la cabecera o `GO HOME`). Se descartó la URL (`?q=`) porque cada pulsación sería una navegación que revalida los _loaders_.
- **Rejilla:** `auto-fill` con un ancho mínimo de tarjeta (`--card-min-width`, 13 rem): 4 columnas en el ancho máximo y 3, 2 y 1 al estrechar, sin desbordar.
- **Estados:** listado vacío → «No data»; filtro sin coincidencias → «No podcasts match your search»; el contador marca 0 en ambos.
- **Portadas:** `loading="lazy"`, `width`/`height` fijos (sin saltos de maquetación) y `alt=""` porque el título está al lado.
- **Rendimiento del filtro:** medido en Chrome con el servidor de desarrollo (el caso más lento, con `StrictMode` y sin minimizar), cada pulsación se pinta en uno o dos fotogramas (14–35 ms contando dos `requestAnimationFrame`). No hace falta `useDeferredValue`; añadirlo solo complicaría el código.

## Detalle de un podcast

- **Datos:** el _loader_ pide **a la vez** el listado (de él sale la descripción) y los episodios, con `queryClient.query`. Con el listado ya cacheado solo se pide el lookup. `usePodcastDetail` lee ambos de la caché y los une con `buildPodcastDetail`. Un id desconocido no se registra en consola: `PodcastNotFoundError` es un resultado esperado y `createAppQueryClient` lo excluye del registro.
- **Barra lateral:** `PodcastSidebar` es reutilizable; si recibe `linkTo`, la portada, el título y el autor enlazan al detalle del podcast (lo usará la feature 006).
- **Tabla:** título (enlace al episodio), fecha `d/M/aaaa` y duración `m:ss` o `h:mm:ss`, o «—» si falta. Los formateadores son funciones puras que usan UTC y no `Intl`, así que el resultado no depende del idioma ni de la zona horaria; un episodio publicado cerca de la medianoche puede mostrar el día UTC.
- **Paginación en cliente:** iTunes devuelve hasta 200 episodios y no admite `offset`, así que se paginan de 20 en 20. La página vive en `?page=N` (se conserva al recargar y con «atrás»); un valor inválido o fuera de rango se corrige al mostrarlo, sin reescribir la URL. Los controles son enlaces (`‹ 1 2 … 10 ›`). Si hay menos episodios descargados que el total (`Episodes: N` usa `trackCount`), una nota lo indica. Al cambiar de página se sube al principio de la tabla.
- **Mockup:** dos columnas (barra lateral y tabla) que se apilan por debajo de 48 rem.

## Detalle de un episodio

- **Datos:** el _loader_ reutiliza el del podcast (listado y episodios en paralelo, con la caché de 24 h) y después comprueba que el episodio está entre los descargados; si no, responde 404. `useEpisode` lee podcast y episodio de la caché. Como la API no admite `offset`, un episodio fuera de los 200 más recientes no se puede abrir y se trata como «Not found».
- **Barra lateral:** la misma `PodcastSidebar`, aquí con `linkTo`: la portada, el título y el autor enlazan al podcast.
- **Reproductor:** `<audio controls preload="none">` nativo; no descarga el audio hasta que se pulsa reproducir. Sin URL de audio se muestra «No audio available for this episode».
- **Descripción y seguridad (XSS):** la descripción viene de un servicio externo y se inserta como HTML interpretado, así que antes pasa por **DOMPurify** (`sanitizeHtml`, con una instancia propia y versión exacta). `SafeHtml` es el único sitio del código que usa `dangerouslySetInnerHTML` y un test de arquitectura lo garantiza. La política es una lista cerrada:
  - **Etiquetas:** `a`, `b`, `strong`, `i`, `em`, `u`, `p`, `br`, `ul`, `ol`, `li`, `blockquote`, `code`, `pre` y `h3`–`h6`. Del resto se conserva el texto.
  - **Atributos:** solo `href`, y solo con `http:`, `https:` o `mailto:` (sin `javascript:`, `data:` ni URL relativas al protocolo). No se permiten `style`, `class`, `data-*` ni manejadores `on*`.
  - **Enlaces:** se abren en una pestaña nueva con `rel="noopener noreferrer"`.
  - **Sin imágenes ni `iframe`:** evita píxeles de rastreo y que se rompa el diseño. Se prefiere perder formato a ejecutar código.
- **Texto plano:** con datos reales de iTunes (3 821 episodios de 40 podcasts, comprobados el 2026-12-23) ninguna descripción traía etiquetas HTML, solo texto con `\n`; por eso la descripción usa `white-space: pre-line`. El HTML se prueba con tests (unitarios, de integración y E2E).
- **Coste:** DOMPurify añade unos 35 kB al JavaScript del _build_ (unos 13 kB comprimido).

## Configuración de la base

Por defecto la app se sirve desde `/`. Para servirla desde otra ruta (por ejemplo, GitHub Pages en `/BCNC-Inditex/`) se usa **una única variable**, `VITE_BASE_PATH` (ver `.env.example`):

- `vite.config.ts` la usa como `base` de Vite, que decide las URLs de los assets.
- El router lee `import.meta.env.BASE_URL` (el mismo valor) como `basename`.

Debe empezar por `/`; una base relativa como `./` falla con un error claro.

`vite preview` también lee la variable al arrancar, así que hay que pasarla a `build` **y** a `preview`:

```bash
VITE_BASE_PATH=/BCNC-Inditex/ npm run build
VITE_BASE_PATH=/BCNC-Inditex/ npm run preview
```

## Despliegue

La app se publica en **GitHub Pages**: <https://yeraydirod.github.io/BCNC-Inditex/>.

- **Cuándo:** el workflow `.github/workflows/deploy.yml` se ejecuta con cada push a `main` (que solo recibe releases con la CI en verde) y a mano con _Run workflow_ (`workflow_dispatch`).
- **Cómo:** el job `build` hace `npm ci` y `npm run build:pages` con `VITE_BASE_PATH=/BCNC-Inditex/`, y sube `dist`; el job `deploy`, el único con permisos de escritura en Pages, lo publica. No repite lint ni tests porque ya pasaron en la PR.
- **`404.html`:** GitHub Pages no puede reescribir rutas de una SPA, y para una URL sin fichero (una recarga en `/BCNC-Inditex/podcast/123`, un enlace compartido) sirve `404.html`. `build:pages` lo crea como copia de `index.html` (`scripts/add404.ts`), así que la app arranca en esa URL y el router la resuelve. **Limitación conocida (decisión aceptada):** Pages responde esas URLs con código HTTP 404 aunque la página se vea bien, y Chrome registra en la consola `Failed to load resource: the server responded with a status of 404` **solo** al recargar o abrir un enlace directo en una ruta interior (o una URL desconocida). No es un error de JavaScript ni de la app, y la portada y la navegación en cliente no lo producen. Se descartó la redirección desde `404.html` (técnica `spa-github-pages`) por la complejidad y el parpadeo que añade; si hiciera falta evitarlo, esa es la alternativa.
- **Configuración del repositorio** (ya hecha): _Settings → Pages → Source: GitHub Actions_. El _environment_ `github-pages` decide qué ramas pueden desplegar; en producción, solo `main`.
- **Probar el prefijo en local:** `npm run test:e2e` compila una segunda vez con `/BCNC-Inditex/` en `dist-pages`, la sirve en el puerto 4174 y ejecuta `e2e/pages/`. A mano: `VITE_BASE_PATH=/BCNC-Inditex/ npm run build:pages` y `VITE_BASE_PATH=/BCNC-Inditex/ npm run preview`. `vite preview` sirve `index.html` para cualquier ruta, así que el fallback real de `404.html` solo se ve en Pages.

## Estrategia de caché

El enunciado pide que el listado y cada detalle se guarden en cliente y no se vuelvan a pedir hasta pasado un día. Se resuelve con **TanStack Query** y su persistencia por consulta en `localStorage`.

**Qué se guarda y cómo**

- Cada operación del repositorio es una consulta distinta: el top 100 (`['podcasts','top']`) y los episodios de cada podcast (`['podcasts','episodes', id]`). El top 100 se descarga una sola vez y sirve al listado y a todos los detalles (de él sale la descripción del podcast, que el lookup no trae).
- Se guardan **modelos de dominio ya mapeados**, no las respuestas en bruto de iTunes: pesan menos (el top 100 pasa de unos 190 KB a unos 62 KB y 200 episodios de unos 620 KB a entre 250 y 330 KB, según el podcast).
- **Una clave de `localStorage` por consulta** (`podcaster-query-<consulta>`). Solo se reescribe la que cambia, y si una no cabe en la cuota las demás no se ven afectadas.
- Solo se persisten las consultas que terminaron bien.

**Cuándo caduca**

- Una entrada es válida **24 h contadas desde su última descarga** (`staleTime` y `maxAge`). Durante ese tiempo no se hace ninguna petición, ni siquiera tras recargar la página.
- Pasadas las 24 h se vuelve a pedir y la entrada se sustituye. Al arrancar la app se borran en segundo plano las entradas caducadas, corruptas o de otra versión de los datos (`CACHE_BUSTER`).
- No hay reintentos automáticos ni revalidación al enfocar la ventana o reconectar: no cumplirían el «no se vuelve a pedir» y, sin interfaz de error, solo generarían tráfico.

**Qué mejora se consigue** (medido con datos reales en Chrome)

| Caso                                                | Peticiones a iTunes | Datos descargados                                |
| --------------------------------------------------- | ------------------- | ------------------------------------------------ |
| Primera visita (listado y un detalle)               | 2                   | unos 810 KB en bruto (con un podcast de ejemplo) |
| Recargar la página o volver dentro de las 24 h      | 0                   | 0                                                |
| Abrir un segundo podcast con el listado ya cacheado | 1 (solo el lookup)  | solo el lookup, no el listado                    |

**Cuando algo falla**

- Una petición fallida **no se reintenta ni se persiste**, se escribe en consola con su mensaje y su traza y la vista muestra la página de error.
- Si `localStorage` no está disponible, está lleno o un dato está corrupto, la app **sigue funcionando con la caché en memoria** y lo registra en consola. No hay desalojo de entradas por cuota: cada detalle de 200 episodios ocupa unos 250 KB y el límite de `localStorage` ronda los 5 MB, así que caben unas dos decenas; no es un flujo habitual y no justifica la complejidad.

**Limitaciones conocidas**

- Una consulta que ya está en memoria y supera las 24 h dentro de una misma sesión larga se muestra y se renueva en segundo plano (comportamiento normal de TanStack Query).
- La API de persistencia por consulta se llama `experimental_createQueryPersister`. Se fija la versión exacta del paquete y el test de integración (`tests/integration/data-layer.test.ts`) la ejercita de extremo a extremo.
- No se usa proxy: iTunes responde con CORS abierto y `allorigins.win`, que sugiere el enunciado, devolvía un error 522 al probarlo. Si algún día iTunes dejara de permitir CORS, habría que poner un proxy propio delante.

## Comandos

| Comando                 | Qué hace                                             |
| ----------------------- | ---------------------------------------------------- |
| `npm run dev`           | Servidor de desarrollo                               |
| `npm run build`         | Build de producción                                  |
| `npm run build:pages`   | Build para GitHub Pages (con `404.html`)             |
| `npm run preview`       | Sirve el build de producción                         |
| `npm run typecheck`     | Comprueba tipos con TypeScript 7                     |
| `npm run lint`          | ESLint (0 errores y 0 avisos)                        |
| `npm run format`        | Formatea con Prettier                                |
| `npm run format:check`  | Comprueba el formato sin modificar                   |
| `npm test`              | Tests unitarios y de integración (Vitest)            |
| `npm run test:watch`    | Tests en modo observador                             |
| `npm run test:coverage` | Tests con cobertura (umbral del 80 %)                |
| `npm run test:e2e`      | Tests E2E (Playwright) contra el build de producción |

## Estructura

Arquitectura hexagonal por módulos: las dependencias apuntan siempre hacia `domain`, y el lint lo hace cumplir.

```
src/
├── app/                  composition root (main.tsx, AppLayout, rutas y router)
├── modules/
│   └── podcasts/
│       ├── domain/       entidades y puertos
│       ├── application/  funciones puras (filtro, composición del detalle)
│       ├── infrastructure/ adaptadores (API de iTunes)
│       └── ui/           páginas, componentes y hooks
└── shared/               código reutilizable (componentes genéricos, hooks, estilos, cliente HTTP y caché persistente)
tests/                    integración, arquitectura, MSW y fixtures
e2e/                      Playwright (en `e2e/pages/`, el build con el prefijo de Pages)
scripts/                  utilidades del build (`add404.ts`)
spec/                     Spec Driven Development: constitución y features
```

## Calidad

- **TypeScript estricto** (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`).
- **ESLint + Prettier**, con reglas con tipos, accesibilidad (`jsx-a11y`) y una regla que impide romper las capas hexagonales (`eslint-plugin-boundaries`).
- **Tests**: unitarios con React Testing Library, integración con Vitest + MSW y E2E con Playwright.
- **CI** (GitHub Actions) en cada PR: formato, lint, tipos, tests con cobertura, E2E, build y validación de Conventional Commits.

### Accesibilidad: contraste y foco

Los colores viven en `src/shared/ui/styles/tokens.css` y cumplen **WCAG 2.2 AA**; un test (`tests/a11y/tokens-contrast.test.ts`) lee esos tokens, calcula las razones de contraste y falla si alguno baja del mínimo. También falla si un CSS usa como color de texto un token que no está comprobado.

| Par                                                       | Contraste       | Mínimo |
| --------------------------------------------------------- | --------------- | ------ |
| Texto atenuado (`#6e6e6e`) sobre blanco / fila rayada     | 5,10:1 / 4,84:1 | 4,5    |
| Enlace azul (`#2e72ab`) sobre blanco / fila rayada        | 5,11:1 / 4,85:1 | 4,5    |
| Blanco sobre el azul (insignia, página actual, `GO HOME`) | 5,11:1          | 4,5    |
| Borde del campo de filtro (`#8a8a8a`) sobre blanco        | 3,45:1          | 3      |
| Anillo de foco (`#286090`) sobre blanco / fila rayada     | 6,63:1 / 6,30:1 | 3      |

El anillo de foco es un único estilo global (`:focus-visible`) y no el del navegador, cuyo color depende del color de acento del sistema (en una prueba salió naranja, a 2,4:1 sobre blanco). Se comprobó con Tab en las tres vistas que todos los elementos enfocables, incluido el reproductor, lo muestran. Los azules y grises son ligeramente más oscuros que los del mockup (`#337ab7` y `#777777`) para llegar al mínimo; el cambio no se aprecia como un rediseño.

### Nota sobre TypeScript 7 y 6

El proyecto se compila y se comprueba con **TypeScript 7**, instalado como `typescript7`. Además, `typescript` es un alias de `@typescript/typescript6`: `typescript-eslint` todavía no soporta TypeScript 7 y necesita la API de compilador de la 6. Es la convivencia que propone el propio equipo de TypeScript.

Consecuencias:

- `node_modules/.bin/tsc` es el de TypeScript 6. Por eso `npm run typecheck` llama al compilador de la 7 por su ruta (`node_modules/typescript7/bin/tsc`).
- El editor usará el `typescript` de `node_modules` (la 6).

Cuando `typescript-eslint` soporte TypeScript 7 se elimina el alias.

## Flujo de trabajo

Spec Driven Development con gitflow: `main` (releases con tag), `develop` (integración) y `feature/NNN-slug`. Cada feature tiene su `spec.md`, `plan.md` y `tasks.md` en [`spec/features/`](spec/features). Contexto completo en [`AGENTS.md`](AGENTS.md).
