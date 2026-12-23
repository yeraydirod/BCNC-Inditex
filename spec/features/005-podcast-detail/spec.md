# 005 · podcast-detail

**Estado:** implementado ✅ (v0.5.0)

## Qué hace

Sustituye el placeholder de `/podcast/:podcastId` por la **vista de detalle real**, tal como la muestra el mockup del enunciado.

- **Barra lateral** (`PodcastSidebar`): tarjeta con la portada grande (600 px), una línea separadora, el título en negrita, «by {autor}» en cursiva, otra separadora y «Description:» con el texto del podcast. Es **reutilizable**: la feature 006 la usará en el detalle del episodio, donde la imagen, el título y el autor deben enlazar al detalle del podcast; aquí, que ya estamos en él, no enlazan.
- **Sección principal:**
  - Un recuadro con **«Episodes: N»**, donde N es el número total de episodios del podcast (`trackCount`, que puede ser mayor que los 200 que devuelve el servicio).
  - Una **tabla de episodios** con título, fecha y duración, en el orden en que los entrega iTunes (el más reciente primero), con filas alternas. El título es un enlace a `/podcast/:podcastId/episode/:episodeId`.
- **Formatos del mockup:** fecha como `d/M/aaaa` (`1/3/2016`) y duración como `mm:ss` (`14:00`), pasando a `h:mm:ss` cuando supera la hora. Si falta la duración se muestra «—». Ambos formateadores son funciones puras y no dependen del idioma ni de la zona horaria del navegador, para que el resultado sea el mismo en la CI y en producción.
- **Paginación en cliente de 20 episodios por página** (decisión ya tomada en el proyecto: el servicio devuelve hasta 200 y no admite `offset`). La página activa vive en la URL (`?page=N`), de modo que se conserva al recargar, al volver con «atrás» y se puede compartir. Un `page` inválido o fuera de rango se corrige a la página válida más cercana. Con 20 episodios o menos no se muestra el control.
- **Carga de datos:** el loader de la ruta garantiza en la caché de 24 h el listado (de él sale la descripción) y los episodios del podcast, pedidos en paralelo, con `queryClient.query`. El detalle se compone con `buildPodcastDetail` (feature 003). El indicador de la cabecera se ve mientras se descarga.
- **Errores:** si falla la descarga se muestra la `ErrorPage` de la 004 con la cabecera, y el error se registra en consola.
- **Tests:** unitarios por pieza, de integración con MSW y E2E; los de navegación de las features anteriores pasan por el detalle real.

## Por qué

Es la segunda vista y la que más datos combina (listado y lookup), con la caché de 24 h de cara al usuario por segunda vez, y es donde se ejercitan la paginación en cliente, los formateadores y un componente (la barra lateral) pensado para reutilizarse. Cubre los criterios 15 y 16 de la guía (fidelidad al diseño y requisitos funcionales) y 11 (custom hooks).

## Mockup (página 5 del enunciado)

- Cabecera «Podcaster» (ya hecha).
- Dos columnas: a la izquierda, una tarjeta estrecha con sombra suave (portada cuadrada, título, autor y descripción); a la derecha, un recuadro «Episodes: 66» y debajo la tabla.
- Tabla con cabecera «Title / Date / Duration», filas separadas por una línea fina y alternadas, títulos en azul, fecha y duración alineadas a la derecha.

## Criterios de aceptación

- [x] `/podcast/:podcastId` muestra la barra lateral con la portada, el título, el autor y la descripción del podcast.
- [x] Muestra «Episodes: N» con el total real del podcast y una tabla con título, fecha y duración de cada episodio.
- [x] La fecha se muestra como `d/M/aaaa` y la duración como `mm:ss` (o `h:mm:ss`), con «—» si no hay duración, sin depender de la zona horaria ni del idioma.
- [x] El título de cada episodio enlaza a `/podcast/:podcastId/episode/:episodeId`.
- [x] Los episodios se paginan de 20 en 20 con la página en `?page=N`; el control permite ir a la anterior, la siguiente y a una página concreta, deshabilita los extremos y no aparece con 20 episodios o menos.
- [x] Un `page` ausente, inválido o fuera de rango muestra la primera o la última página válida, sin errores.
- [x] Un podcast que no está en el top 100 muestra la página «Not found» con la cabecera y sin escribir nada en la consola.
- [x] Si hay menos episodios descargados que el total, una nota bajo la tabla lo explica; al cambiar de página se sube al principio de la tabla.
- [x] El estilo se ajusta al mockup (tarjeta lateral, recuadro del contador y tabla con filas alternas) y usa solo variables de `tokens.css`; en pantallas estrechas las dos columnas se apilan sin desbordar.
- [x] Es accesible: la tabla tiene cabeceras de columna, la paginación es una navegación etiquetada con la página actual marcada y la portada tiene `alt` vacío porque el título está al lado.
- [x] Mientras se descarga el detalle el indicador de la cabecera está visible, y desaparece al terminar.
- [x] Un fallo de descarga muestra la `ErrorPage` con cabecera y se registra en consola.
- [x] El detalle se cachea 24 h: volver a él, recargar o abrirlo con el listado ya cacheado no repite peticiones innecesarias (solo el lookup del podcast nuevo).
- [x] Cada componente, hook y función pura tiene su test unitario, y la vista un test de integración con MSW.
- [x] Los tests de navegación de integración y E2E recorren listado → detalle → episodio con datos reales de las fixtures.
- [x] Cobertura por encima del 80 %, consola limpia en `dev` y producción y `format:check`, `lint` (0 avisos), `typecheck`, `test:coverage`, `test:e2e` y `build` en verde, con la CI de la PR en verde.
- [ ] Esta feature se cierra con la release `v0.5.0` (tag en `main`).

## Decisiones tomadas (con el autor)

| Tema                             | Decisión                                                                                               |
| -------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Podcast fuera del top 100        | Página «Not found» (para esta aplicación ese podcast no existe), no `ErrorPage`.                       |
| Control de paginación            | Anterior y siguiente con números de página (`‹ 1 2 3 … 10 ›`), con los extremos deshabilitados.        |
| Más episodios de los descargados | Nota breve bajo la tabla («Showing the N most recent episodes») cuando `N` es menor que «Episodes: N». |
| Al cambiar de página             | Se sube al principio de la tabla.                                                                      |
| Formateadores                    | En la capa de UI, como funciones puras (el formato es una decisión visual).                            |

## Decisiones que se resuelven en `plan.md`

Son de implementación: cómo se pide la carga en paralelo sin ruido en consola ante un id desconocido, cómo el router distingue «no existe» de «falló», la estructura de ficheros y los datos de prueba para la paginación.

## Fuera de alcance

- Detalle de un episodio y reproductor de audio → feature 006 (la barra lateral se prepara aquí para reutilizarla).
- Orden o filtro de la tabla de episodios (el enunciado no lo pide).
- Despliegue → feature 007.
