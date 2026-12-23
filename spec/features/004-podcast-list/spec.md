# 004 · podcast-list

**Estado:** propuesta (pendiente de aprobación)

## Qué hace

Sustituye el placeholder de `/` por la **vista principal real**: el listado de los 100 podcasts más populares, con un filtro inmediato y un contador de resultados, tal como lo muestra el mockup del enunciado.

- **Tarjetas** (`PodcastCard`): portada redonda que sobresale por arriba de la tarjeta, título centrado en mayúsculas y debajo «Author: …». Toda la tarjeta es un enlace a `/podcast/:podcastId`.
- **Rejilla** (`PodcastGrid`): cuatro tarjetas por fila en escritorio, con huecos entre filas para que las portadas sobresalgan, y alturas que siguen al contenido (el mockup tiene tarjetas de distinta altura según lo que ocupe el título).
- **Filtro** (`FilterInput`): campo de texto con el placeholder «Filter podcasts…», alineado a la derecha sobre la rejilla. Filtra mientras se escribe, por título **y** autor, sin distinguir mayúsculas ni acentos (usa `filterPodcasts` de la 003).
- **Contador** (`ResultsBadge`): insignia azul con el número de resultados, a la izquierda del filtro. Muestra 100 al entrar y baja al filtrar.
- **Carga de datos:** el loader de la ruta pide el listado con `queryClient.query` (usa la caché de 24 h de la 003), de modo que el indicador de la cabecera, hasta ahora invisible, se ve por primera vez mientras se descarga. Los hooks `usePodcasts` y `usePodcastFilter` leen esos datos y aplican el filtro, y `PodcastListPage` solo ensambla.
- **Tests y E2E:** los de navegación de la 002 dejan de usar el enlace provisional y recorren la lista real con los datos de MSW.

## Por qué

Es la primera pantalla con contenido y la que más pesa en la valoración (criterios 15 y 16 de la guía: fidelidad al diseño y requisitos funcionales). También es donde se ve por primera vez la caché de 24 h funcionando de cara al usuario y donde se ejercita la separación en componentes pequeños y hooks.

## Mockup (página 4 del enunciado)

- Cabecera «Podcaster» en azul con una línea separadora (ya hecha en la 002).
- Debajo, a la derecha: insignia azul con «100» y un campo de texto con borde fino y esquinas poco redondeadas.
- Rejilla de 4 columnas. Cada tarjeta es una caja blanca con sombra suave; la portada circular queda centrada y sobresale por encima de la caja.
- Título en mayúsculas, centrado y pequeño; debajo, en gris, «Author: NPR», «Author: Tiësto»…
- En la segunda fila los títulos largos ocupan dos líneas y esas tarjetas son más altas.

## Criterios de aceptación

- [ ] `/` muestra los 100 podcasts del listado, cada uno con portada, título y autor, y la tarjeta entera enlaza a `/podcast/:podcastId`.
- [ ] El contador muestra el número de podcasts visibles y se actualiza con cada pulsación.
- [ ] El filtro reacciona mientras se escribe, busca por título y por autor, y no distingue mayúsculas ni acentos («tiesto» encuentra «Tiësto»).
- [ ] Con el filtro vacío vuelven a verse los 100 y el contador marca 100.
- [ ] El estilo se ajusta al mockup (insignia azul, campo de texto, tarjetas con la portada redonda sobresaliendo, título en mayúsculas y «Author: …») y usa solo las variables de `tokens.css`.
- [ ] La rejilla es de 4 columnas en el ancho máximo del contenido y se adapta a anchos menores sin desbordar.
- [ ] Es accesible: el campo tiene etiqueta, el contador se anuncia a los lectores de pantalla, las tarjetas se recorren con el teclado y las portadas no duplican el título.
- [ ] Mientras se descarga el listado el indicador de la cabecera está visible, y desaparece al terminar.
- [ ] Un fallo al descargar el listado se escribe en la consola con su mensaje y su traza, sin interfaz de error, y la página no se rompe.
- [ ] Cada componente y hook tiene su test unitario y la vista completa un test de integración con MSW (100 tarjetas, filtro inmediato, contador, enlaces).
- [ ] Los tests de integración y E2E de navegación de la 002 recorren la lista real en lugar del enlace provisional.
- [ ] Cobertura por encima del 80 %, consola limpia en `dev` y producción, y `lint` (0 avisos), `typecheck`, `test:coverage`, `test:e2e` y `build` pasan, con la CI de la PR en verde.
- [ ] Esta feature se cierra con la release `v0.4.0` (tag en `main`).

## Decisiones abiertas (a cerrar en `plan.md`)

- **Cómo se leen los datos y qué pasa si falla la carga** (loader más hook, y qué renderiza la página si el listado no llega, dado que el enunciado no pide interfaz de error).
- **Dónde vive el texto del filtro:** estado local (se pierde al volver desde un detalle) o en la URL (`?q=`, que se conserva, pero hace que cada pulsación sea una navegación del router).
- **Estado «sin resultados»:** solo el contador en 0, o además un mensaje corto.
- **Rejilla:** columnas fijas por breakpoints o `auto-fill` con ancho mínimo de tarjeta.
- **Portadas:** carga diferida, dimensiones fijas para evitar saltos de maquetación y texto alternativo.
- **Rendimiento del filtro:** estado simple sin más, o `useDeferredValue` si se mide que hace falta.

## Fuera de alcance

- Detalle de un podcast y de un episodio → features 005 y 006.
- Paginación del listado (el enunciado muestra los 100 en una sola página; la paginación en cliente es de los episodios, feature 005).
- Precarga del detalle al pasar el ratón por una tarjeta (queda en el backlog de ideas del roadmap).
- Interfaz de error: el enunciado pide solo registrar en consola.
- Despliegue → feature 007.
