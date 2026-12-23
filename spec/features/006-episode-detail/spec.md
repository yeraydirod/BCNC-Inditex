# 006 · episode-detail

**Estado:** propuesta (pendiente de aprobación)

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

- [ ] `/podcast/:podcastId/episode/:episodeId` muestra la barra lateral del podcast y, a la derecha, el título del episodio, su descripción y un reproductor de audio.
- [ ] La portada, el título y el autor de la barra lateral enlazan a `/podcast/:podcastId`; en la vista de detalle del podcast siguen sin enlazar.
- [ ] La descripción se muestra interpretada: un `<p>`, un `<a>` o un `<strong>` se ven como tales y no como texto con etiquetas.
- [ ] El HTML se sanea: `<script>`, `<iframe>`, `<style>`, manejadores `on*`, URLs `javascript:` y atributos no permitidos no llegan al DOM; hay tests que lo demuestran con cargas de ataque conocidas.
- [ ] Los enlaces de la descripción se abren en una pestaña nueva con `rel="noopener noreferrer"`.
- [ ] El reproductor es un `<audio controls>` nativo con la URL del episodio y no precarga el audio.
- [ ] Un episodio sin URL de audio muestra un mensaje en lugar del reproductor, sin errores.
- [ ] Un podcast o un episodio desconocido muestran «Not found» con la cabecera y la consola limpia.
- [ ] Estilo fiel al mockup con las variables de `tokens.css`, accesible y con las columnas apiladas en pantallas estrechas, sin desbordar aunque la descripción tenga imágenes, tablas o palabras muy largas.
- [ ] Mientras se descarga el indicador de la cabecera está visible; un fallo muestra `ErrorPage` y se registra en consola.
- [ ] El flujo listado → podcast → episodio → podcast (por la barra lateral) funciona sin recargar el documento y sin peticiones repetidas gracias a la caché.
- [ ] Cada componente, hook y función pura tiene su test unitario y la vista un test de integración con MSW; hay E2E del flujo y del saneado en el navegador real.
- [ ] Cobertura por encima del 80 %, consola limpia en `dev` y producción y `format:check`, `lint` (0 avisos), `typecheck`, `test:coverage`, `test:e2e` y `build` en verde, con la CI de la PR en verde.
- [ ] Esta feature se cierra con la release `v0.6.0` (tag en `main`).

## Decisiones abiertas (a cerrar con el autor antes del plan)

1. **Qué título va en la sección principal.** El texto del enunciado dice «el título del podcast», pero el mockup muestra el del **episodio** («Wilco - Magnetized»), y el podcast ya aparece en la barra lateral. Se propone mostrar el título del episodio como `h1`.
2. **Qué hacer con un episodio que no está en los 200 descargados.** El servicio no admite `offset`, así que un episodio antiguo de un podcast con más de 200 no se puede abrir. Se propone tratarlo como «Not found», igual que un id inventado, en lugar de inventar una petición que la API no permite.
3. **Episodio sin URL de audio.** Se propone mostrar un mensaje breve («No audio available for this episode») en lugar de un reproductor vacío.
4. **Qué HTML se permite en la descripción.** Se propone una **lista permitida estricta**: párrafos, saltos, enlaces, negrita, cursiva, subrayado, listas, citas, código y títulos. Sin imágenes, `iframe`, formularios ni estilos: así se evita el rastreo con píxeles de seguimiento y se mantiene el diseño. La alternativa es el perfil por defecto de DOMPurify, más permisivo (permite imágenes, por ejemplo).
5. **Dependencia nueva.** DOMPurify ya está previsto en la constitución. Se propone fijarlo con **versión exacta** (sin `^`, como el resto) y comprobar que sus tipos vienen incluidos; no se añade ningún otro paquete.
6. **Descripciones en texto plano con saltos de línea.** Algunas descripciones no traen etiquetas, solo `\n`. Se propone respetar esos saltos con CSS (`white-space: pre-line`) para que no se junten los párrafos, y comprobar con datos reales que no duplica los espacios cuando sí hay HTML.

## Fuera de alcance

- Controles de reproducción propios, listas de reproducción o recordar la posición: el enunciado pide un reproductor básico nativo.
- Orden, filtro o búsqueda de episodios.
- Despliegue → feature 007.
