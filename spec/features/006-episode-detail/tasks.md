# 006 · episode-detail — Tareas

_Checklist derivada de `plan.md`. En cada pieza: test primero (rojo), implementación (verde) y, al cerrar el bloque, `lint`, `typecheck` y `test` en verde. Un commit Conventional por bloque._

## A. Dependencia y saneado

- [x] Instalar `dompurify@3.5.2` con versión exacta (`--save-exact`), comprobar que `package.json` no lleva `^` y que los tipos se resuelven sin `@types/dompurify`.
- [x] Tests de `sanitizeHtml`: HTML legítimo (párrafos, negrita, listas, enlaces, `mailto:`, `h3`–`h6`), texto plano con `\n`, cadena vacía y `h1`/`h2` reducidos a su texto.
- [x] Tests de ataque: `<script>`, `<iframe>`, `<style>`, `<form>`, `<svg onload>`, `<img onerror>`, `onclick`, `style=""`, `javascript:` (con mayúsculas), `data:`, URL relativas al protocolo y un caso de mutación de XSS.
- [x] Tests de enlaces: `target="_blank"` y `rel="noopener noreferrer"` en todo `<a href>`, y ninguno en los que pierden el `href`.
- [x] Implementar `sanitizeHtml` (instancia propia de DOMPurify, política cerrada y gancho `afterSanitizeAttributes` registrado una vez).
- [x] Tests e implementación de `SafeHtml` (interpreta el HTML, no ejecuta nada y memoiza el saneado).
- [x] Test de arquitectura: `dangerouslySetInnerHTML` solo aparece en `SafeHtml.tsx`.
- [x] Verificar: `lint`, `typecheck` y `test` pasan.

## B. Reproductor, layout y errores de dominio

- [x] Tests e implementación de `AudioPlayer` (`<audio controls preload="none">`, `src` correcta y etiqueta accesible).
- [x] Tests e implementación de `SidebarLayout` (barra lateral y contenido) y refactor de `PodcastDetailPage` para usarlo, sin cambiar su comportamiento.
- [x] Tests e implementación de `EpisodeNotFoundError` en `domain`.
- [x] Ampliar `RouteErrorBoundary`: 404, `PodcastNotFoundError` y `EpisodeNotFoundError` → `NotFoundPage`; el resto → `ErrorPage`.
- [x] Verificar: `lint`, `typecheck` y `test` pasan (incluidos los tests de la 005).

## C. Detalles del episodio y hook

- [ ] Tests e implementación de `EpisodeDetails`: `h1` con el título, descripción saneada con `pre-line`, reproductor y aviso «No audio available for this episode» sin URL de audio.
- [ ] Tests e implementación de `useEpisode`: devuelve podcast y episodio desde la caché sin peticiones y lanza `EpisodeNotFoundError` si no está.
- [ ] CSS Modules con variables de `tokens.css` (añadir las que falten), tarjeta como en el mockup y `overflow-wrap: anywhere`.
- [ ] Verificar: `lint`, `typecheck` y `test` pasan.

## D. Loader, página y rutas

- [ ] Extraer `notFound` a `ui/loaders/notFound.ts` (con su test) y usarlo en el loader de la 005.
- [ ] Tests de `createEpisodeDetailLoader`: reutiliza el loader del podcast, 404 si el episodio no está entre los descargados o el podcast es desconocido y propaga otros fallos.
- [ ] Implementar `createEpisodeDetailLoader`.
- [ ] Tests e implementación de `EpisodeDetailPage` (barra lateral con `linkTo` al podcast y `EpisodeDetails`); sustituir el placeholder y su test.
- [ ] Cablear el loader en `createRoutes` y adaptar los tests de rutas y navegación de las features anteriores.
- [ ] Verificar: `lint`, `typecheck` y `test` pasan.

## E. Integración

- [ ] `tests/integration/episode-detail.test.tsx` con MSW: barra lateral con enlaces que vuelven al podcast, descripción interpretada y reproductor con la URL del episodio.
- [ ] Ataques servidos por MSW sin efecto en el DOM (scripts, manejadores, `javascript:`) y enlaces con `rel` seguro.
- [ ] Episodio sin audio, episodio y podcast desconocidos («Not found» sin ruido en consola) y un 500 → `ErrorPage` con un solo `console.error`.
- [ ] Flujo listado → podcast → episodio → podcast sin peticiones repetidas, e indicador activo mientras se retiene la respuesta.
- [ ] Verificar: `lint`, `typecheck` y `test` pasan, repetidos varias veces para descartar tests inestables.

## F. E2E (Playwright)

- [ ] Ampliar `e2e/fixtures.ts` con episodios sintéticos (HTML legítimo, ataques y sin audio).
- [ ] `e2e/episode-detail.spec.ts`: HTML interpretado y no texto con etiquetas, un `<script>` y un `onerror` sin ejecutarse (marca en `window`), flujo completo sin recargar el documento y consola limpia.
- [ ] Adaptar `navigation.spec.ts` al episodio real y ejecutar `npm run test:e2e`.

## G. Verificación visual y documentación

- [ ] Comparar con el mockup en Chrome con datos reales (ancho máximo y estrecho), con descripciones con HTML y de texto plano, y comprobar `pre-line`.
- [ ] Comprobar la consola limpia en `dev` y `preview`, el flujo real contra iTunes y el audio (contenido mixto), y anotar el tamaño que añade DOMPurify al `build`.
- [ ] Actualizar README (saneado y política), `AGENTS.md` si cambia algo y marcar los criterios de `spec.md`.

## H. Cierre

- [ ] `npm ci` limpio y `format:check`, `lint`, `typecheck`, `test:coverage`, `build` y `test:e2e` en verde.
- [ ] PR a `develop`, CI en verde y merge con `--no-ff`.
- [ ] Release `release/0.6.0` → `main`, tag `v0.6.0`, back-merge a `develop` y borrar ramas.
- [ ] Mover la feature a "Hecho" en `../../constitution/roadmap.md`.
