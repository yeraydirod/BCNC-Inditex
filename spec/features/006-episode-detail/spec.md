# 006 · episode-detail

**Estado:** implementado ✅ (v0.6.0)

## Qué hace

Sustituye el placeholder de `/podcast/:podcastId/episode/:episodeId` por la **vista de detalle de un episodio**, tal como la muestra el mockup del enunciado.

- **Barra lateral:** la misma `PodcastSidebar` de la 005, ahora con `linkTo`: la **portada, el título y el autor enlazan al detalle del podcast** (`/podcast/:podcastId`).
- **Sección principal** (`EpisodeDetails`): una tarjeta con el **título del episodio** en negrita, su **descripción** y, tras una línea separadora, un **reproductor de audio** nativo HTML5.
- **Descripción con HTML interpretado** (`SafeHtml`): muchas descripciones traen HTML (párrafos, enlaces…) y el enunciado pide mostrarlo interpretado, no escapado. Como viene de un servicio externo, se **sanea con DOMPurify antes de insertarlo**: se conservan el formato y los enlaces y se eliminan scripts, manejadores de eventos (`onclick`…), `javascript:` y cualquier cosa fuera de una lista permitida. Los enlaces de la descripción se abren en una pestaña nueva, sin pasar el `referrer` ni el `window.opener`.
- **Reproductor** (`AudioPlayer`): `<audio controls>` con la URL del episodio. No descarga el audio hasta que el usuario pulsa reproducir.
- **Carga de datos:** el loader de la 005 (listado y episodios en paralelo, con la caché de 24 h) se reutiliza y además comprueba que el episodio existe; el hook `useEpisode` lee el podcast y el episodio de la caché. El indicador de la cabecera se ve mientras se descarga.
- **Errores:** podcast o episodio desconocido → página «Not found» con la cabecera; fallo de descarga → `ErrorPage`, como en las vistas anteriores.
- **Tests:** unitarios por pieza, integración con MSW y E2E; los de navegación de las features anteriores pasan por el episodio real.

## Por qué

Cierra el flujo de navegación (listado → podcast → episodio → de vuelta al podcast). Es la única vista que muestra contenido de terceros como HTML, así que la **seguridad (XSS)** es el eje de la feature: el saneado va en un componente propio con tests que demuestran que los scripts y los manejadores no llegan al DOM. Cubre los criterios 15 y 16 de la guía (fidelidad al diseño y requisitos funcionales) y 9 (componentes).

## Mockup (página 6 del enunciado)

- Cabecera «Podcaster» (ya hecha).
- Dos columnas, como en el detalle del podcast: la misma barra lateral a la izquierda; a la derecha, una tarjeta con sombra suave.
- En la tarjeta: título del episodio en negrita, descripción en cursiva y pequeña con los enlaces en azul, una línea separadora y el reproductor.

## Criterios de aceptación

- [x] `/podcast/:podcastId/episode/:episodeId` muestra la barra lateral del podcast y, a la derecha, el título del episodio, su descripción y un reproductor de audio.
- [x] La portada, el título y el autor de la barra lateral enlazan a `/podcast/:podcastId`; en la vista de detalle del podcast siguen sin enlazar.
- [x] La descripción se muestra interpretada: un `<p>`, un `<a>` o un `<strong>` se ven como tales y no como texto con etiquetas.
- [x] El HTML se sanea: `<script>`, `<iframe>`, `<style>`, manejadores `on*`, URLs `javascript:` y atributos no permitidos no llegan al DOM; hay tests que lo demuestran con cargas de ataque conocidas.
- [x] Los enlaces de la descripción se abren en una pestaña nueva con `rel="noopener noreferrer"`.
- [x] El reproductor es un `<audio controls>` nativo con la URL del episodio y no precarga el audio.
- [x] Un episodio sin URL de audio muestra un mensaje en lugar del reproductor, sin errores.
- [x] Un podcast o un episodio desconocido muestran «Not found» con la cabecera y la consola limpia.
- [x] Estilo fiel al mockup con las variables de `tokens.css`, accesible y con las columnas apiladas en pantallas estrechas, sin desbordar aunque la descripción tenga imágenes, tablas o palabras muy largas.
- [x] Mientras se descarga el indicador de la cabecera está visible; un fallo muestra `ErrorPage` y se registra en consola.
- [x] El flujo listado → podcast → episodio → podcast (por la barra lateral) funciona sin recargar el documento y sin peticiones repetidas gracias a la caché.
- [x] Cada componente, hook y función pura tiene su test unitario y la vista un test de integración con MSW; hay E2E del flujo y del saneado en el navegador real.
- [x] Cobertura por encima del 80 %, consola limpia en `dev` y producción y `format:check`, `lint` (0 avisos), `typecheck`, `test:coverage`, `test:e2e` y `build` en verde, con la CI de la PR en verde.
- [x] Esta feature se cierra con la release `v0.6.0` (tag en `main`).

## Decisiones tomadas (con el autor)

| Tema                                  | Decisión                                                                                                                                                 |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Título de la sección principal        | El del **episodio**, como `h1` (el mockup lo muestra así y el podcast ya está en la barra lateral).                                                      |
| Episodio fuera de los 200 descargados | «Not found», igual que un id inventado (la API no admite `offset`).                                                                                      |
| Episodio sin URL de audio             | Mensaje breve («No audio available for this episode») en lugar del reproductor.                                                                          |
| HTML permitido en la descripción      | Lista estricta: párrafos, saltos, enlaces, negrita, cursiva, subrayado, listas, citas, código y títulos. Sin imágenes, `iframe`, formularios ni estilos. |
| Dependencia                           | DOMPurify con **versión exacta** (sin `^`); ningún otro paquete.                                                                                         |
| Descripciones en texto plano          | Se respetan los saltos de línea con `white-space: pre-line`, comprobado con datos reales.                                                                |

## Decisiones que se resuelven en `plan.md`

Son de implementación: la política exacta de saneado (etiquetas, atributos y URLs permitidas), cómo se reutiliza el loader de la 005, qué página muestra «Not found» cuando el error sale del render y la estructura de ficheros.

## Fuera de alcance

- Controles de reproducción propios, listas de reproducción o recordar la posición: el enunciado pide un reproductor básico nativo.
- Orden, filtro o búsqueda de episodios.
- Despliegue → feature 007.
