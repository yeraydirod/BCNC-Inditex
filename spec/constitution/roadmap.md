# Roadmap

> **Estado: aprobado por el autor el 2026-12-21.** Los componentes y tests por feature son propuesta inicial y se cierran en cada `plan.md`. Cada feature se desarrolla en `feature/NNN-slug` desde `develop` y se cierra con una release `vX.Y.0` (tag en `main`), para que la evolución quede marcada como pide el enunciado.

## Principios transversales (aplican a TODAS las features)

**Componentización y testabilidad son el eje del desarrollo**, no un extra de cada feature.

1. **Componentes pequeños, de una sola responsabilidad.**
   - Un componente hace una cosa y se entiende en menos de un minuto.
   - Los componentes de presentación son puros: reciben props y no conocen TanStack Query, repositorios ni el router.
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

1. **001 · project-setup** (`v0.1.0`): scaffold Vite, React 19 y TypeScript estricto (TS 7 + alias TS 6 para el lint), ESLint con regla de capas hexagonales, Prettier, Vitest, RTL, MSW, Playwright, CI, commitlint, template de PR y protección de ramas.
2. **002 · app-shell-routing** (`v0.2.0`): React Router 8 con URLs limpias, cabecera con título-enlace, indicador de navegación (`useIsNavigating`), página «Not found», `basename` desde `VITE_BASE_PATH`/`BASE_URL` y tests unitarios, de integración y E2E de la navegación.
3. **003 · podcasts-data-layer** (`v0.3.0`): dominio y funciones puras (`filterPodcasts`, `buildPodcastDetail`, `findEpisode`), adaptador de iTunes con validación de las respuestas, repositorio inyectado por Context y caché de 24 h con TanStack Query persistida por consulta en `localStorage` (sin proxy ni desalojo por cuota), con tests unitarios y de integración con reloj controlado.
4. **004 · podcast-list** (`v0.4.0`): vista principal con tarjetas, rejilla `auto-fill`, filtro inmediato (título y autor, sin mayúsculas ni acentos) cuyo texto vive en un Context, contador de resultados, estados «No data» y sin coincidencias, loader con `HydrateFallback`, página de error dentro del layout y tests unitarios, de integración y E2E.
5. **005 · podcast-detail** (`v0.5.0`): detalle de podcast con barra lateral reutilizable, «Episodes: N», tabla de episodios (fecha y duración con formateadores puros en UTC), paginación en cliente de 20 en 20 con `?page=N`, carga en paralelo del listado y los episodios, 404 «Not found» para ids desconocidos (`RouteErrorBoundary`) y tests unitarios, de integración y E2E.
6. **006 · episode-detail** (`v0.6.0`): detalle de episodio con la barra lateral enlazada al podcast, descripción en HTML interpretado y saneada con DOMPurify (`sanitizeHtml`/`SafeHtml`, lista cerrada de etiquetas y URL), reproductor `<audio>` nativo, «Not found» también para errores de dominio y tests unitarios, de integración (con ataques) y E2E.
7. **007 · deploy-gh-pages** (`v0.7.0`): despliegue en GitHub Pages con el workflow `deploy.yml` (push a `main` y manual), `build:pages` con `404.html` (copia de `index.html`), `basename` de producción verificado con E2E bajo `/BCNC-Inditex/` y ensayo en vivo. Limitación aceptada: el `404.html` de Pages deja un 404 en la consola al recargar en una ruta interior.
8. **008 · a11y-contrast** (`v0.8.0`): contrastes WCAG 2.2 AA en los tokens de color (texto atenuado, azul principal, borde del campo de filtro), anillo de foco global con token propio y test que lee `tokens.css` y mide cada par de color usado.
9. **009 · docs-and-polish** (`v1.0.0`): cierre de la entrega: README reescrito (arquitectura, SOLID, componentes, caché medida, tests con ejemplos, decisiones y tabla de los 20 criterios), tabla alineada y cabecera fija para que el indicador se vea siempre, `build:dev`, E2E del recorrido completo y revisión responsive en seis anchos.

## Backlog / ideas 💡

- **Prefetch al pasar el ratón** por una tarjeta: precarga del detalle en TanStack Query.
- **Lighthouse** (valorado y descartado: las puntuaciones de rendimiento dependen de la máquina y de la red).
- **Esqueletos de carga** en la página de destino en lugar de esperar a los datos antes de navegar.
- **Migas de pan** para volver al listado desde las vistas de detalle (valorado y descartado por ahora: el título de la cabecera ya enlaza a `/`).
- **Modo oscuro** opt-in con interruptor guardado (valorado y descartado por ahora: los mockups son claros y el indicador ocupa la esquina superior derecha).
