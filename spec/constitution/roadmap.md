# Roadmap

> **Estado: propuesta pendiente de aprobación.** Cada feature se desarrolla en `feature/NNN-slug` desde `develop` y se cierra con una release `vX.Y.0` (tag en `main`), para que la evolución quede marcada como pide el enunciado.

## Hecho ✅

_Nada todavía._

## Siguiente 🔜

1. **001 · project-setup** (`v0.1.0`): scaffold Vite, React y TS strict.
   - ESLint, Prettier, Vitest, RTL, MSW, Playwright y cobertura.
   - Tokens CSS base, esqueleto de carpetas hexagonal y CI de GitHub Actions.
   - README inicial con los dos modos de ejecución.

## Backlog ordenado 📋

2. **002 · app-shell-routing** (`v0.2.0`): router con URLs limpias y `basename` configurable.
   - Layout con la cabecera (título que enlaza a `/`).
   - Indicador de navegación arriba a la derecha basado en `useNavigation`.
   - Rutas placeholder de las tres vistas.
3. **003 · podcasts-data-layer** (`v0.3.0`): dominio y capa de datos.
   - Entidades y puerto `PodcastRepository`.
   - Adaptador iTunes (DTOs, mappers, proxy opcional).
   - Cache provider persistente de SWR con TTL de 24 h y control de cuota.
   - DI por Context y fixtures con handlers MSW.
4. **004 · podcast-list** (`v0.4.0`): vista principal.
   - Top 100 y filtro inmediato por título y autor.
   - Badge con el contador.
   - Grid de tarjetas y navegación al detalle.
5. **005 · podcast-detail** (`v0.5.0`): barra lateral reutilizable (con enlaces) y "Episodes: N".
   - Tabla con título, fecha y duración.
   - Paginación en cliente con `?page=N`.
6. **006 · episode-detail** (`v0.6.0`): barra lateral, título y descripción HTML saneada con DOMPurify, más el `<audio>` nativo.
7. **007 · deploy-gh-pages** (`v0.7.0`): workflow de despliegue en GitHub Pages con fallback `404.html` y `basename` de producción.
8. **008 · docs-and-polish** (`v1.0.0`): cierre de la entrega.
   - README completo: arquitectura, decisiones, estrategia de caché, división en componentes y ejemplos de tests.
   - Revisión responsive, consola limpia y E2E de los flujos completos.

## Backlog / ideas 💡

- **Build de desarrollo sin minificar** (`build:dev`): artefacto estático sin minimizar, además del dev server.
- **Prefetch al pasar el ratón** por una tarjeta: precarga del detalle en SWR.
