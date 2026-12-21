# Roadmap

> **Estado: aprobado por el autor el 2026-12-21.** Los componentes y tests por feature son propuesta inicial y se cierran en cada `plan.md`. Cada feature se desarrolla en `feature/NNN-slug` desde `develop` y se cierra con una release `vX.Y.0` (tag en `main`), para que la evolución quede marcada como pide el enunciado.

## Principios transversales (aplican a TODAS las features)

**Componentización y testabilidad son el eje del desarrollo**, no un extra de cada feature.

1. **Componentes pequeños, de una sola responsabilidad.**
   - Un componente hace una cosa y se entiende en menos de un minuto.
   - Los componentes de presentación son puros: reciben props y no conocen SWR, repositorios ni el router.
   - Toda la lógica vive en custom hooks o en funciones puras de `domain`/`application`, y no dentro del JSX.
   - Si un componente supera ~80 líneas o mezcla dos responsabilidades, se divide.
2. **Tests unitarios por pieza** (Vitest y React Testing Library, junto al archivo).
   - Cada componente: render, props, accesibilidad e interacciones con `user-event`.
   - Cada hook: con `renderHook`.
   - Cada función pura, mapper y caso de uso: tests directos.
3. **Tests de integración por vista** (Vitest, RTL y MSW, en `tests/integration/`).
   - Montan la vista real con su router y sus providers, y simulan la API con fixtures reales de iTunes.
   - Cubren el flujo de datos completo: carga, caché y navegación.
4. **Orden de trabajo en cada feature:** componentes y lógica pequeños con sus tests unitarios primero (TDD donde aporte), y después el ensamblado de la vista con su test de integración.
5. **Definition of Done de cada feature:** cada componente nuevo tiene su test unitario, la vista tiene su test de integración, y el umbral de cobertura del 80 % se mantiene.
6. **Cada feature documenta en su `plan.md`** el árbol de componentes y por qué se divide así. Esa información alimenta el apartado de componentes del README final (criterio 9).

## Hecho ✅

_Nada todavía._

## Siguiente 🔜

1. **001 · project-setup** (`v0.1.0`): scaffold Vite, React y TS strict.
   - ESLint, Prettier, Vitest, RTL, MSW, Playwright y cobertura.
   - Tokens CSS base, esqueleto de carpetas hexagonal y CI de GitHub Actions.
   - README inicial con los dos modos de ejecución.
   - **Tests:** un test unitario y uno de integración de ejemplo que demuestran que la infraestructura funciona (RTL, MSW y cobertura).

## Backlog ordenado 📋

> Los componentes y tests listados son una **propuesta inicial**. Se cierran con el autor en el `plan.md` de cada feature.

2. **002 · app-shell-routing** (`v0.2.0`): router con URLs limpias y `basename` configurable.
   - **Componentes:**
     - `AppLayout`
     - `Header`
     - `NavigationIndicator`
     - páginas placeholder
   - **Hooks:** `useIsNavigating`.
   - **Tests unitarios:**
     - `Header`: el título enlaza a `/`.
     - `NavigationIndicator`: visible mientras se navega y oculto al terminar.
   - **Test de integración:** navegación entre rutas con el indicador y el `basename`.
3. **003 · podcasts-data-layer** (`v0.3.0`): dominio y capa de datos, sin UI.
   - Entidades y puerto `PodcastRepository`.
   - Adaptador iTunes (DTOs, mappers, proxy opcional).
   - Cache provider persistente de SWR con TTL de 24 h y control de cuota.
   - DI por Context y fixtures con handlers MSW.
   - **Tests unitarios:**
     - mappers
     - casos de uso (`filterPodcasts`, etc.)
     - cache provider (TTL, desalojo y cuota)
     - repositorio HTTP
   - **Test de integración:** el repositorio y la caché con MSW (la segunda lectura no hace petición; tras 24 h, sí).
4. **004 · podcast-list** (`v0.4.0`): vista principal.
   - **Componentes:**
     - `PodcastCard`
     - `PodcastGrid`
     - `FilterInput`
     - `ResultsBadge`
     - `PodcastListPage` (solo ensambla)
   - **Hooks:** `usePodcasts`, `usePodcastFilter`.
   - **Tests unitarios:**
     - `PodcastCard`: título, autor y enlace.
     - `FilterInput`: eventos de escritura.
     - `ResultsBadge`: contador.
     - `usePodcastFilter`: filtra por título y autor, sin distinguir mayúsculas.
   - **Test de integración:** se cargan 100 tarjetas, el filtro es inmediato y el contador se actualiza.
5. **005 · podcast-detail** (`v0.5.0`): detalle de podcast.
   - **Componentes:**
     - `PodcastSidebar` (reutilizable, con enlaces)
     - `EpisodeCount`
     - `EpisodeTable` y `EpisodeRow`
     - `Pagination`
     - `PodcastDetailPage`
   - **Hooks:** `usePodcastDetail`, `usePagination`.
   - **Funciones puras:** `formatDuration` y `formatDate`.
   - **Tests unitarios:**
     - formateadores
     - `usePagination` (límites)
     - `Pagination`
     - `EpisodeRow`: enlace al episodio
     - `PodcastSidebar`
   - **Test de integración:** barra lateral, "Episodes: N", tabla paginada y navegación al episodio.
6. **006 · episode-detail** (`v0.6.0`): detalle de episodio.
   - **Componentes:**
     - `PodcastSidebar` (reutilizado)
     - `EpisodeDetails`
     - `SafeHtml` (DOMPurify)
     - `AudioPlayer`
     - `EpisodeDetailPage`
   - **Hooks:** `useEpisode`.
   - **Tests unitarios:**
     - `SafeHtml`: interpreta el HTML y elimina scripts y handlers.
     - `AudioPlayer`: renderiza `<audio controls>` con la `src` correcta.
   - **Test de integración:** se muestran la descripción y el reproductor, y los enlaces de la barra lateral vuelven al podcast.
7. **007 · deploy-gh-pages** (`v0.7.0`): workflow de despliegue en GitHub Pages con fallback `404.html` y `basename` de producción.
   - **Tests:** un smoke test E2E sobre el build de producción.
8. **008 · docs-and-polish** (`v1.0.0`): cierre de la entrega.
   - README completo: arquitectura, decisiones, estrategia de caché, división en componentes y ejemplos de tests.
   - Revisión responsive, consola limpia y E2E de los flujos completos.
   - Revisión final de cobertura y de la lista de 20 criterios.

## Backlog / ideas 💡

- **Build de desarrollo sin minificar** (`build:dev`): artefacto estático sin minimizar, además del dev server.
- **Prefetch al pasar el ratón** por una tarjeta: precarga del detalle en SWR.
