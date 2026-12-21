# Podcaster

SPA para escuchar los podcasts musicales más populares de Apple iTunes. Es la solución a la prueba técnica front-end de BCNC/Inditex.

> **Estado:** en desarrollo. Esta versión (`v0.1.0`) solo contiene la base del proyecto: build, calidad, tests y CI. Las vistas llegan en las siguientes features (ver [roadmap](spec/constitution/roadmap.md)).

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
├── app/                  composition root (main.tsx, providers, router)
├── modules/
│   └── podcasts/
│       ├── domain/       entidades y puertos
│       ├── application/  casos de uso
│       ├── infrastructure/ adaptadores (API de iTunes)
│       └── ui/           páginas, componentes y hooks
└── shared/               código reutilizable (cliente HTTP, caché, componentes genéricos)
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
