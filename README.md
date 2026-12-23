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
| `/`                                      | Listado de podcasts                       |
| `/podcast/:podcastId`                    | Detalle de un podcast                     |
| `/podcast/:podcastId/episode/:episodeId` | Detalle de un episodio                    |
| cualquier otra                           | Página «Not found» con un botón `GO HOME` |

El título «Podcaster» de la cabecera enlaza siempre a `/`. Arriba a la derecha, un indicador aparece mientras una navegación espera datos y desaparece al terminar la transición.

> El indicador refleja el estado real del router, así que no se ve en navegaciones que no esperan datos (las de esta versión, con placeholders). Será visible en cuanto las vistas carguen datos (feature 003 en adelante).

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

- Una petición fallida **no se reintenta ni se persiste**, y se escribe en consola con su mensaje y su traza (el enunciado no pide interfaz de error).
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
e2e/                      Playwright
spec/                     Spec Driven Development: constitución y features
```

## Calidad

- **TypeScript estricto** (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`).
- **ESLint + Prettier**, con reglas con tipos, accesibilidad (`jsx-a11y`) y una regla que impide romper las capas hexagonales (`eslint-plugin-boundaries`).
- **Tests**: unitarios con React Testing Library, integración con Vitest + MSW y E2E con Playwright.
- **CI** (GitHub Actions) en cada PR: formato, lint, tipos, tests con cobertura, E2E, build y validación de Conventional Commits.

### Nota sobre TypeScript 7 y 6

El proyecto se compila y se comprueba con **TypeScript 7**, instalado como `typescript7`. Además, `typescript` es un alias de `@typescript/typescript6`: `typescript-eslint` todavía no soporta TypeScript 7 y necesita la API de compilador de la 6. Es la convivencia que propone el propio equipo de TypeScript.

Consecuencias:

- `node_modules/.bin/tsc` es el de TypeScript 6. Por eso `npm run typecheck` llama al compilador de la 7 por su ruta (`node_modules/typescript7/bin/tsc`).
- El editor usará el `typescript` de `node_modules` (la 6).

Cuando `typescript-eslint` soporte TypeScript 7 se elimina el alias.

## Flujo de trabajo

Spec Driven Development con gitflow: `main` (releases con tag), `develop` (integración) y `feature/NNN-slug`. Cada feature tiene su `spec.md`, `plan.md` y `tasks.md` en [`spec/features/`](spec/features). Contexto completo en [`AGENTS.md`](AGENTS.md).
