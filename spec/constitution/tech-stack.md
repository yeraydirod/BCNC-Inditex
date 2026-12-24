# Tech stack y convenciones

> Decisiones acordadas con el autor el 2026-12-21. Cambiar cualquiera de ellas requiere consultarlo antes (ver `AGENTS.md`).

## Tecnologías

- **Lenguaje:** TypeScript en modo `strict` (con `noUncheckedIndexedAccess` y `exactOptionalPropertyTypes`). Nada de `any`: los datos externos entran como `unknown` y se mapean a tipos de dominio.
- **UI:** React (última estable) con componentes funcionales y custom hooks.
- **Bundler:** Vite. `npm run dev` sirve los assets sin minimizar; `npm run build` genera assets concatenados y minimizados (criterio 16). `build:dev` genera un artefacto estático sin minificar en `dist-dev/` (usa el modo `development` de Vite, así que también incluye React en modo desarrollo).
- **Routing:** React Router v8 en modo data router (`createBrowserRouter`) con URLs limpias, sin `#`. El `basename` se configura por variable de entorno: `/` en local y `/BCNC-Inditex/` en GitHub Pages (`https://yeraydirod.github.io/BCNC-Inditex/`).
- **Datos y caché:** **TanStack Query** (`@tanstack/react-query`) con persistencia por consulta (`experimental_createQueryPersister` de `@tanstack/query-persist-client-core`) en localStorage, una clave por consulta: `staleTime` y `maxAge` de 24 h contados desde la última descarga, sin reintentos ni revalidación al enfocar o reconectar, y solo se persisten las consultas que terminaron bien. Si la escritura falla (cuota), la app sigue con la caché en memoria. Los loaders de las rutas precargan con `queryClient.query` (respeta la caducidad; `fetchQuery` y `ensureQueryData` están en desuso) y el indicador de navegación lee `useNavigation()`.
- **Estado global de UI:** React Context API (inyección de dependencias de repositorios y estado compartido de UI).
- **HTML de episodios:** DOMPurify antes de `dangerouslySetInnerHTML`.
- **Estilos:** CSS Modules y design tokens en variables CSS (`:root`). Prohibidas las librerías de componentes y las de utilidades.
- **API:** iTunes en llamada directa (devuelve `Access-Control-Allow-Origin: *`). Sin proxy: allorigins no responde (HTTP 522) y no hace falta.
- **Tests:**
  - Unitarios: Vitest y React Testing Library, junto al archivo (`*.test.ts(x)`).
  - Integración: Vitest, RTL y MSW con fixtures reales de iTunes, en `tests/integration/`.
  - E2E: Playwright en Chrome, en `e2e/`.
  - Cobertura: `@vitest/coverage-v8` con un umbral del 80 % que se exige en la CI.
- **Lint y formato:** ESLint (flat config, typescript-eslint con reglas type-checked, react-hooks, jsx-a11y, testing-library) y Prettier.
- **Gestor de paquetes:** npm. Node 24 LTS, fijado en `.nvmrc` y `engines`.
- **CI/CD:** GitHub Actions.
  - En cada PR: lint, typecheck, tests con cobertura, E2E y build.
  - Al publicar en `main`: despliegue en GitHub Pages con `404.html` como fallback de SPA.

## Archivos / módulos clave

_Arquitectura hexagonal por módulos. Las dependencias apuntan siempre hacia `domain`._

```
src/
├── app/                         ← composition root: main.tsx, providers, router, rutas, DI
├── modules/
│   └── podcasts/
│       ├── domain/              ← entidades (Podcast, Episode), puerto PodcastRepository, reglas puras
│       ├── application/         ← funciones puras (filterPodcasts, buildPodcastDetail, findEpisode)
│       ├── infrastructure/      ← adaptador iTunes: DTOs, mappers y repositorio HTTP
│       └── ui/                  ← páginas, componentes, hooks (TanStack Query) y loaders del módulo
└── shared/
    ├── infrastructure/          ← httpClient y caché persistente por consulta (24 h)
    └── ui/                      ← componentes genéricos (Header, NavigationIndicator, Card, Pagination…), tokens CSS
tests/
├── fixtures/                    ← respuestas reales de iTunes (JSON)
├── msw/                         ← handlers y servidor MSW
└── integration/                 ← tests de integración por vista
e2e/                             ← Playwright
spec/                            ← SDD: constitución y features
```

- `domain` no importa nada externo: ni React, ni TanStack Query, ni fetch.
- `application` solo importa de `domain`.
- `infrastructure` implementa los puertos de `domain`.
- `ui` usa las funciones de `application` y los puertos de `domain` a través de hooks y no importa `infrastructure` directamente: las implementaciones se inyectan desde `app/` mediante Context.

## Comandos

_Se materializan en la feature 001._

- `npm run dev`: servidor de desarrollo, assets sin minimizar.
- `npm run build` y `npm run preview`: build de producción minimizado y servidor para previsualizarlo.
- `npm run lint` / `npm run format` / `npm run typecheck`
- `npm test`: unitarios e integración. `npm run test:coverage` los ejecuta con cobertura.
- `npm run test:e2e`: Playwright.

## Modelo de datos / dominio

- `Podcast`: `id`, `title`, `author`, `imageUrl` (170 px) y `description`. Sale de la entrada del feed del top 100 (`im:name`, `im:artist`, `im:image`, `summary`, `id.attributes["im:id"]`).
- `PodcastEpisodes`: lo que devuelve el lookup (`episodeCount` desde `trackCount`, `largeImageUrl` de 600 px y `episodes[]`).
- `PodcastDetail`: `Podcast` más `largeImageUrl`, `episodeCount` y `episodes[]`; se compone con una función pura uniendo la entrada del top 100 (descripción) y el lookup.
- `Episode`: `id` (`trackId`), `title` (`trackName`), `description` (HTML), `publishedAt` (ISO, `releaseDate`), `durationMs` (`trackTimeMillis`, `null` si falta) y `audioUrl` (`episodeUrl`, `null` si falta).
- El lookup se pide con `limit=200` (máximo de la API; `offset` no está soportado) y se pagina en cliente a 20 por página con `?page=N`. La cabecera "Episodes: N" muestra `trackCount`.
- El detalle de episodio no tiene endpoint propio: se obtiene del detalle del podcast cacheado.
- La caché guarda **solo modelos de dominio mapeados**, nunca las respuestas en bruto, para ahorrar cuota.

## Convenciones

- **Idioma:** código, identificadores, commits y ramas en inglés. README, specs y AGENTS.md en español.
- **Nombres:** `PascalCase` para componentes y tipos, `camelCase` para funciones y variables, `useXxx` para hooks. Un componente por carpeta: `Component/Component.tsx`, `.module.css`, `.test.tsx` e `index.ts`.
- **Tests:** los unitarios van junto al archivo. Las queries de RTL se hacen por rol o texto accesible, y las interacciones con `user-event`.
- **Errores:** sin UI de error. Se registran con `console.error(error)` (mensaje y traza) en el punto de entrada, y no se silencian.
- **Commits:** Conventional Commits con el scope de la feature, por ejemplo `feat(podcast-list): add instant filter`.
- **Ramas (gitflow):**
  - `main` (producción, con tags) y `develop` (integración).
  - `feature/NNN-slug` sale de `develop`.
  - `release/x.y.z` y `hotfix/x.y.z` siguen el flujo estándar.
  - Las PR de feature a `develop` se fusionan con merge commit (`--no-ff`).

## Estilo visual

_Basado en los mockups del enunciado._

- **Tokens:**
  - Color primario azul (título "Podcaster", badge del contador, enlaces, indicador).
  - Texto gris para los autores y la tabla.
  - Fondo blanco, separadores grises finos.
  - Sombra suave en las tarjetas.
- **Tipografía:** sans-serif del sistema.
  - Títulos de las tarjetas en mayúsculas.
  - "by Autor" y la descripción en cursiva en la barra lateral.
- **Layout:**
  - Cabecera con título a la izquierda, indicador circular a la derecha y separador inferior.
  - Grid de tarjetas con imagen circular que sobresale por arriba.
  - Barra lateral fija más contenido principal en los detalles.
  - Tabla de episodios con filas alternas.
  - Responsive con `grid auto-fill`; la barra lateral pasa encima del contenido en anchos estrechos.

## Límites duros

- No se usan librerías de componentes (antd, MUI, reactstrap…) ni frameworks CSS (Tailwind, Bootstrap…).
- No se usan AngularJS ni Ember.
- No se enruta con `#`.
- No se usa `any` ni `@ts-ignore`. Un `eslint-disable` solo se permite con justificación en línea.
- No se añaden dependencias ni se cambian decisiones de esta constitución sin consultar al autor.
- No se commitean los documentos de la prueba (PDF/RTF de BCNC) ni ficheros `.env*`.
- No se toca código sin que la feature tenga `spec.md`, `plan.md` y `tasks.md` aprobados.
