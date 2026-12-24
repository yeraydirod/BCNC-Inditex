# AGENTS.md: Podcaster (prueba técnica front-end BCNC/Inditex)

Contexto para cualquier agente (humano o IA) que trabaje en este repo. Léelo entero antes de tocar nada.

## 1. Qué es

SPA de podcasts musicales (top 100 de iTunes) con tres vistas y una cabecera común. La evalúan con los **20 criterios** de la guía de BCNC: README, SOLID, lint y formatter, capas, consola limpia, CSS desde cero y responsive, Git y GitHub, tests, componentes, bundler, custom hooks, TS completo, caché, fidelidad al diseño, modos dev/prod, requisitos funcionales, Context API, despliegue y variables CSS.

- Misión y alcance: [`spec/constitution/mission.md`](spec/constitution/mission.md)
- Stack, arquitectura, convenciones y límites duros: [`spec/constitution/tech-stack.md`](spec/constitution/tech-stack.md)
- Orden de las features: [`spec/constitution/roadmap.md`](spec/constitution/roadmap.md)

## 2. Reglas de colaboración (obligatorias)

1. **No se toman decisiones sin consultar al autor**: arquitectura, dependencias nuevas, cambios de alcance, naming público, estructura de carpetas o cualquier cosa que contradiga la constitución. Ante la duda, se pregunta.
2. **SDD estricto:** ningún código sin `spec.md` → `plan.md` → `tasks.md` aprobados por el autor, en `spec/features/NNN-slug/` (plantilla en `spec/features/_template/`).
3. **Una feature cada vez**, en su rama `feature/NNN-slug` creada desde `develop`.
4. **La constitución manda:** si una feature choca con ella, se replantea la feature, no la constitución.
5. **Componentes pequeños y testeables:** cada componente tiene una sola responsabilidad y es de presentación pura; la lógica va en custom hooks o funciones puras. Cada pieza lleva su test unitario (Vitest y RTL) y cada vista su test de integración (Vitest, RTL y MSW). Detalle en los principios transversales del roadmap.
6. Una feature solo se da por terminada cuando sus criterios de aceptación están marcados `[x]`, `lint`, `typecheck`, los tests y el `build` pasan, la consola está limpia y el roadmap está actualizado.

## 3. Requisitos funcionales (fuente: enunciado)

### Global

- Es una SPA: la navegación siempre ocurre en cliente, sin recargar el documento.
- Las URLs son limpias, sin `#`.
- Hay un modo **development** con assets sin minimizar y un modo **production** con assets concatenados y minimizados.
- Los errores se escriben en la consola con su mensaje y su traza. El enunciado no exige interfaz de error; además se muestra una página de error genérica (`ErrorPage`, con `GO HOME`) dentro del layout.
- La revisión se hace en la última versión de Chrome de escritorio.

### Cabecera

- El título "Podcaster" enlaza a `/`.
- Un indicador visual aparece **arriba a la derecha** al iniciar una navegación en cliente y desaparece al terminar la transición.

### `/`: vista principal

- Muestra los 100 podcasts más populares de este feed: `https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json`.
- El listado se cachea en cliente y **solo se vuelve a pedir si ha pasado más de 1 día**.
- El filtro es **inmediato**, mientras se escribe, y busca por **título y autor**. Un badge muestra el número de resultados.
- Al pulsar un podcast se navega a `/podcast/:podcastId`.

### `/podcast/:podcastId`

- Barra lateral con la imagen, el título, el autor y la descripción.
- Sección principal con "Episodes: N" y una tabla de episodios con título, fecha y duración.
- El detalle se cachea en cliente y se vuelve a pedir pasado 1 día. Endpoint: `https://itunes.apple.com/lookup?id={id}&media=podcast&entity=podcastEpisode&limit=200`.
- Al pulsar el título de un episodio se navega a su detalle.

### `/podcast/:podcastId/episode/:episodeId`

- La misma barra lateral. Imagen, título y autor enlazan al detalle del podcast.
- Sección principal con el título, la descripción (HTML **interpretado**) y un `<audio>` HTML5 nativo.

### Restricciones de la guía

- Sin librerías de componentes. Los componentes y el CSS se escriben desde cero.
- El estado se gestiona con Context API.
- Se usan custom hooks.
- TypeScript con tipado completo.

## 4. Decisiones acordadas (resumen)

| Tema              | Decisión                                                                                                                                                                                                          |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base              | Vite + React SPA + TypeScript strict                                                                                                                                                                              |
| Router            | React Router v8, data router; `basename` por env (`/` en local, `/BCNC-Inditex/` en Pages)                                                                                                                        |
| Datos y caché     | TanStack Query con persistencia por consulta en localStorage, una clave por consulta (`staleTime` y `maxAge` de 24 h desde la última descarga, sin reintentos ni revalidación automática); sin desalojo por cuota |
| Indicador         | Los loaders de ruta precargan con `queryClient.query` (respeta la caducidad; `fetchQuery` y `ensureQueryData` están en desuso); el indicador lee `useNavigation()`                                                |
| Estado            | Context API para la DI de repositorios y el estado global de UI                                                                                                                                                   |
| Arquitectura      | Hexagonal por módulos: `domain`, `application`, `infrastructure`, `ui`; composition root en `src/app`                                                                                                             |
| CSS               | CSS Modules con variables CSS (tokens en `:root`)                                                                                                                                                                 |
| HTML de episodios | DOMPurify y después `dangerouslySetInnerHTML`                                                                                                                                                                     |
| API               | iTunes en llamada directa (tiene CORS `*`), sin proxy (allorigins devuelve HTTP 522 a fecha 2026-12-21)                                                                                                           |
| Episodios         | `limit=200` (máximo de la API, sin soporte de `offset`); paginación en cliente de 20 por página con `?page=N`; "Episodes: N" muestra `trackCount`                                                                 |
| Tests             | Unitarios con RTL y Vitest; integración con Vitest, RTL y MSW; E2E con Playwright; cobertura mínima del 80 % en la CI                                                                                             |
| Calidad           | ESLint (flat, type-checked) y Prettier. commitlint en la CI, template de PR y protección de `main`/`develop`. **Sin** Husky ni hooks locales: la CI es la puerta de calidad                                       |
| Git               | Gitflow (`main`, `develop`, `feature/NNN-slug`, `release/x.y.z`, `hotfix/*`); PR con merge `--no-ff`; tags semver por hito                                                                                        |
| CI/CD             | GitHub Actions: en cada PR lint, typecheck, tests y cobertura, E2E y build; despliegue en GitHub Pages desde `main`                                                                                               |
| Idioma            | Código, commits y ramas en inglés; docs (README, specs, AGENTS.md) en español                                                                                                                                     |
| Paquetes          | npm, Node 24 LTS                                                                                                                                                                                                  |
| Repositorio       | GitHub `yeraydirod/BCNC-Inditex` (público). En local vive en `BCNC-INDITEX/podcaster/`; los PDF y RTF de la prueba quedan **fuera** del repo                                                                      |

## 5. Flujo de trabajo por feature

```
develop ──► feature/NNN-slug
   1. spec/features/NNN-slug/spec.md   → aprobación del autor
   2. plan.md                          → aprobación del autor
   3. tasks.md                         → aprobación del autor
   4. Implementación + tests, commits Conventional (feat|fix|test|refactor|docs|chore|ci(scope): …)
   5. PR → develop (CI verde, merge --no-ff)
   6. release/x.y.z → main + tag vX.Y.Z → back-merge a develop
   7. Roadmap: mover la feature a "Hecho"
```

## 6. Comandos

_Detalle en el README._

`npm run dev` · `npm run build` · `npm run build:dev` (sin minimizar, con React en modo desarrollo) · `npm run build:pages` · `npm run preview` · `npm run lint` · `npm run format` · `npm run typecheck` · `npm test` · `npm run test:coverage` · `npm run test:e2e`

**Trampa de TypeScript:** `node_modules/.bin/tsc` es TypeScript 6 (alias solo para `typescript-eslint`). El compilador del proyecto es `node_modules/typescript7/bin/tsc`; usa siempre `npm run typecheck`.

## 7. Trampas conocidas

- El feed del top 100 usa claves con prefijo (`im:name`, `im:artist`, `im:image`) y el id está en `id.attributes["im:id"]`. Hay que mapearlo a dominio en `infrastructure` y no filtrarlo a la UI.
- En la respuesta del lookup, `results[0]` es el podcast (`wrapperType: "track"`, `kind: "podcast"`) y el resto son episodios (`wrapperType: "podcastEpisode"`). `trackTimeMillis` puede faltar.
- `trackCount`, el total real del podcast, es mayor que el número de episodios recibidos (máximo 200).
- La descripción del podcast solo viene en el feed del top 100, no en el lookup: el detalle combina ambas fuentes.
- Cada detalle de 200 episodios ocupa unos 250–330 KB en `localStorage` y cada consulta persiste en su propia clave de localStorage (cuota ~5 MB en total). Si una escritura falla, la app sigue con la caché en memoria y lo registra en consola; no hay desalojo.
- La cabecera es `sticky`: lo que se desplaza hasta la vista (`scroll-margin-top`) y el foco del teclado (`scroll-padding-top`) deben dejar sitio con `--header-height`.
- GitHub Pages necesita `404.html` (copia de `index.html`) para que funcionen las URLs limpias, además del `basename` del repo.
