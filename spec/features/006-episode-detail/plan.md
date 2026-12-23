# 006 · episode-detail — Plan

**Estado:** propuesta (pendiente de aprobación). Respeta `constitution/` y el `spec.md` aprobado.

## Enfoque

Con el test primero y de dentro hacia fuera. Primero la pieza crítica, el **saneado de HTML**, con tests de ataque antes de que exista cualquier vista; después los componentes de presentación, el hook, el loader y la página que solo ensambla. La vista completa se prueba con integración (MSW) y el saneado también en el navegador real con E2E.

## Dependencias

**Una nueva, a confirmar contigo antes de instalarla: `dompurify@3.5.2`**, con versión exacta.

- Es la última versión estable y **trae sus propios tipos** (`purify.cjs.d.ts`); solo arrastra `@types/trusted-types` como dependencia de tipos. No hace falta `@types/dompurify`.
- Pesa unos 860 KB instalado; el tamaño que añade al paquete se mide al hacer el `build` y se anota en el README.
- Ningún otro paquete nuevo.

## Verificaciones previas (spike aislado, jsdom + DOMPurify 3.5.2)

Con la política propuesta (etiquetas y atributos permitidos más una lista de URL permitidas, ver D1) se comprobó con cargas de ataque conocidas:

- `<script>`, `<iframe>`, `<style>`, `<form>`, `<svg onload>` y la mutación XSS (`<math><mtext><table><mglyph><style>…`) desaparecen del resultado; el texto inocuo que los rodea se conserva.
- `<img onerror>`, `onclick`, `style=""`, `javascript:` (también con mayúsculas), `data:` y las URL relativas al protocolo (`//evil.test`) se eliminan.
- Un enlace correcto conserva `href` y recibe `target="_blank"` y `rel="noopener noreferrer"` con un gancho `afterSanitizeAttributes`; `mailto:` también se admite.
- Los saltos de línea del texto plano se conservan.
- `h1` se quita (queda su texto) y `h4` se conserva.

## Piezas

```
src/
├── modules/podcasts/
│   ├── domain/errors.ts                       + EpisodeNotFoundError
│   └── ui/
│       ├── components/
│       │   ├── SidebarLayout/                 dos columnas (barra lateral y contenido), extraído de la 005
│       │   └── EpisodeDetails/                tarjeta: título, descripción saneada y reproductor
│       ├── hooks/useEpisode.ts                podcast y episodio desde la caché
│       ├── loaders/
│       │   ├── notFound.ts                    la respuesta 404, compartida por los dos loaders
│       │   └── createEpisodeDetailLoader.ts   loader del detalle + comprueba que el episodio existe
│       └── pages/EpisodeDetailPage/           solo ensambla
├── shared/ui/
│   ├── SafeHtml/                              sanitizeHtml (política + gancho) y el componente
│   └── AudioPlayer/                           <audio controls> nativo
└── app/RouteErrorBoundary/                    los errores de dominio «no existe» también dan «Not found»
tests/
├── integration/episode-detail.test.tsx
└── (los de navegación se adaptan)
e2e/episode-detail.spec.ts · fixtures.ts (+ un episodio con HTML y otro sin audio)
```

| Pieza                       | Responsabilidad única                                                        |
| --------------------------- | ---------------------------------------------------------------------------- |
| `sanitizeHtml`              | Cadena de HTML no fiable → cadena de HTML segura, con una política cerrada   |
| `SafeHtml`                  | Pintar HTML ya saneado en un contenedor                                      |
| `AudioPlayer`               | `<audio controls preload="none">` con una URL                                |
| `SidebarLayout`             | Disponer la barra lateral y el contenido, y apilarlos en pantallas estrechas |
| `EpisodeDetails`            | Título, descripción y reproductor (o aviso sin audio) de un episodio         |
| `EpisodeNotFoundError`      | Error de dominio: el episodio no existe en ese podcast                       |
| `useEpisode`                | Leer podcast y episodio de la caché, o lanzar el error de dominio            |
| `notFound`                  | Construir la respuesta 404 que entiende el router                            |
| `createEpisodeDetailLoader` | Reutilizar el loader del podcast y comprobar que el episodio existe          |
| `RouteErrorBoundary`        | Elegir «Not found» u «Oops» según el error                                   |
| `EpisodeDetailPage`         | Ensamblar la barra lateral (con enlaces) y los detalles del episodio         |

## Implementación

Cada pieza: test (rojo) → implementación (verde).

1. **Dependencia:** instalar `dompurify@3.5.2` con versión exacta (tras tu confirmación), comprobar `npm ci` limpio y que los tipos se resuelven.
2. **Saneado:** `sanitizeHtml` y `SafeHtml`, con la batería de ataques del spike como tests, más HTML legítimo, texto plano y cadena vacía.
3. **Reproductor:** `AudioPlayer`.
4. **Layout y errores de dominio:** `SidebarLayout` (se refactoriza la página de la 005 para usarlo), `EpisodeNotFoundError` y la ampliación de `RouteErrorBoundary`.
5. **Detalles del episodio y hook:** `EpisodeDetails` y `useEpisode`.
6. **Loader y página:** `notFound`, `createEpisodeDetailLoader` y `EpisodeDetailPage`, con el cableado en `createRoutes`.
7. **Tests de las features anteriores:** los de navegación pasan por el episodio real; se elimina el placeholder.
8. **Integración y E2E.**
9. **Verificación visual** contra el mockup con datos reales de iTunes (incluidas descripciones con HTML y con texto plano), tamaño del paquete y consola limpia.
10. **Documentación:** README (saneado y política), checklists y roadmap.

## Estrategia de tests

| Nivel       | Qué se prueba                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unitario    | `sanitizeHtml` (batería de ataques, HTML legítimo con enlaces, `mailto:`, cabeceras, texto plano, vacío) · `SafeHtml` (interpreta el HTML, no ejecuta nada) · `AudioPlayer` (`controls`, `src`, `preload="none"`) · `SidebarLayout` · `EpisodeDetails` (título, descripción y reproductor; mensaje sin audio) · `useEpisode` (episodio encontrado y `EpisodeNotFoundError`) · `notFound` · `createEpisodeDetailLoader` · `RouteErrorBoundary` (404, errores «no existe» de dominio y el resto) · `PodcastSidebar` con enlaces                              |
| Integración | Rutas reales + MSW: barra lateral con enlaces al podcast que funcionan · descripción interpretada (con HTML servido por MSW) y reproductor con la URL del episodio · ataques servidos por MSW sin efecto en el DOM (ni scripts, ni manejadores, ni `javascript:`) · enlaces en pestaña nueva con `rel` seguro · episodio sin audio · episodio y podcast desconocidos → «Not found» sin ruido en consola · un 500 → `ErrorPage` · flujo listado → podcast → episodio → podcast sin peticiones repetidas · indicador activo mientras se retiene la respuesta |
| E2E         | Con iTunes interceptado: se ve el HTML interpretado y no el texto con etiquetas, un `<script>` y un `onerror` de la descripción no se ejecutan (se comprueba con una marca en `window`), el flujo completo sin recargar el documento y la consola limpia                                                                                                                                                                                                                                                                                                   |

## Decisiones

- **D1 — Política de saneado cerrada, con lista permitida.** `ALLOWED_TAGS`: `a`, `b`, `strong`, `i`, `em`, `u`, `p`, `br`, `ul`, `ol`, `li`, `blockquote`, `code`, `pre`, `h3`–`h6`. `ALLOWED_ATTR`: solo `href`. `ALLOWED_URI_REGEXP`: solo `http:`, `https:` y `mailto:`. Todo lo demás se elimina conservando el texto. Se quitan `h1` y `h2` para no romper el esquema de títulos de la página (el `h1` es el título del episodio); las URL relativas al protocolo también se descartan.
- **D2 — Enlaces seguros con un gancho.** Un `afterSanitizeAttributes` pone `target="_blank"` y `rel="noopener noreferrer"` a todo `<a href>`. Se registra una sola vez, al cargar el módulo, y sobre una instancia propia de DOMPurify, no sobre la global, para que la política no afecte a otro uso futuro.
- **D3 — `sanitizeHtml` es una función pura y `SafeHtml` solo pinta.** El componente recibe `html`, llama a `sanitizeHtml` (memoizado) y usa `dangerouslySetInnerHTML`. Es el único sitio del código que lo usa, y el test de arquitectura lo comprueba (ver D9).
- **D4 — `pre-line` con cuidado.** El contenedor de la descripción usa `white-space: pre-line` para respetar los `\n` del texto plano. Si el HTML trae saltos de línea entre etiquetas podría duplicar espacios; se comprueba con datos reales en la verificación visual y, si ocurre, se aplica solo cuando el texto no contiene etiquetas (decisión que se documenta).
- **D5 — Reutilizar el loader del podcast.** `createEpisodeDetailLoader` llama a `createPodcastDetailLoader` (mismas peticiones en paralelo y mismas reglas de 404) y después lee de la caché los episodios del podcast para comprobar que el `episodeId` existe; si no, responde 404. Así no se duplica la carga ni la política de errores.
- **D6 — `EpisodeNotFoundError` y errores de dominio en el límite de ruta.** `useEpisode` lanza `EpisodeNotFoundError` si el episodio no está (no debería ocurrir tras el loader, pero protege frente a una caché que cambie). `RouteErrorBoundary` pasa a mostrar «Not found» también cuando el error es `PodcastNotFoundError` o `EpisodeNotFoundError`, además de una respuesta 404. Esto cubre también el caso análogo de la 005.
- **D7 — Un diseño de dos columnas compartido.** `SidebarLayout` recibe `sidebar` y `children`, y es el único sitio con la rejilla y el punto de apilado (48 rem). La página de la 005 se refactoriza para usarlo; su comportamiento no cambia y sus tests lo garantizan.
- **D8 — Título y accesibilidad.** El `h1` visible es el título del episodio dentro de la tarjeta. La barra lateral ya no aporta encabezado. El reproductor lleva una etiqueta accesible con el título del episodio y, sin audio, el mensaje se anuncia como texto normal.
- **D9 — Test de arquitectura.** Se amplía `tests/architecture` con una comprobación de que `dangerouslySetInnerHTML` solo aparece en `SafeHtml.tsx`, para que nadie más inserte HTML sin pasar por el saneado.
- **D10 — Datos de prueba.** Las fixtures reales no traen HTML. Los tests de integración y E2E sirven episodios sintéticos (con HTML legítimo, ataques y sin audio) construidos a partir de la fixture y no se añaden ficheros grandes al repositorio.

## Riesgos

- **Evolución de DOMPurify.** Una política demasiado estricta puede quitar formato que algún podcast usa (por ejemplo, listas anidadas con `span`). Es deliberado: se prefiere perder formato a ejecutar código; la verificación con datos reales de iTunes lo evalúa y la política se ajusta solo con tu aprobación.
- **Mutación de XSS (mXSS) y versiones.** Se fija la versión exacta y los tests de ataque incluyen un caso de mutación; una actualización futura solo entra si esos tests siguen en verde.
- **jsdom frente a navegador.** El saneado depende del DOM; por eso los ataques se prueban en integración (jsdom) y en E2E (Chrome real).
- **Descripciones enormes** o con palabras muy largas pueden desbordar la tarjeta: se aplica `overflow-wrap: anywhere` y se comprueba con datos reales.
- **Audio de terceros** (`http:` o con redirecciones): el navegador puede bloquear contenido mixto en producción (HTTPS). Se registra, no se modifica la URL, y se anota en el README si ocurre con datos reales.
- **Tests de la 005** que dependían de `PodcastDetailPage` o del placeholder: el refactor a `SidebarLayout` y el cambio del límite de errores se verifican con la suite completa antes de seguir.
