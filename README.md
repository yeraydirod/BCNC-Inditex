# Podcaster

SPA para escuchar los podcasts musicales más populares de Apple iTunes. Es la solución a la prueba técnica front-end de BCNC/Inditex.

> **Estado:** en desarrollo. Esta versión (`v0.2.0`) contiene la base del proyecto y el esqueleto navegable: router con URLs limpias, cabecera, indicador de navegación y página «Not found». Las vistas aún son placeholders; el contenido llega en las siguientes features (ver [roadmap](spec/constitution/roadmap.md)).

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
│       ├── application/  casos de uso
│       ├── infrastructure/ adaptadores (API de iTunes)
│       └── ui/           páginas, componentes y hooks
└── shared/               código reutilizable (componentes genéricos, hooks, estilos; luego cliente HTTP y caché)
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
