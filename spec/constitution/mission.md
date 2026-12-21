# Misión

## Qué construimos

**Podcaster**: una SPA para descubrir y escuchar los 100 podcasts musicales más populares de Apple iTunes. Es la solución a la prueba técnica front-end de BCNC/Inditex y se construye para cumplir **exactamente** el enunciado y para puntuar en los 20 criterios de evaluación de la guía.

1. **Vista principal (`/`)**: listado del top 100 con filtro inmediato por título y autor.
2. **Detalle de podcast (`/podcast/:podcastId`)**: barra lateral con la información del podcast y la tabla de episodios.
3. **Detalle de episodio (`/podcast/:podcastId/episode/:episodeId`)**: la misma barra lateral, la descripción con su HTML interpretado y un reproductor de audio nativo.
4. **Cabecera común**: el título enlaza a `/` y un indicador de navegación aparece arriba a la derecha.

## Para quién

- **Evaluadores técnicos de BCNC**: revisan el código, la arquitectura, los tests, el README y el historial de Git en la última versión de Chrome de escritorio.
- **Usuario final ficticio**: quiere explorar podcasts musicales y escuchar episodios.
- **Autor**: demuestra seniority con decisiones de diseño justificadas.

## Principios

- **El enunciado manda**: se puede extender la funcionalidad (por ejemplo, con la paginación), pero nunca a costa de cambiar o romper el comportamiento pedido (criterio 20).
- **Arquitectura explicable**: capas hexagonales con una única responsabilidad cada una, SOLID y dependencias que apuntan hacia el dominio. Cada decisión queda registrada en `plan.md` y en el README.
- **Hecho a mano**: sin librerías de componentes ni frameworks CSS. Los componentes y el CSS se escriben desde cero.
- **Calidad verificable**: cero avisos de lint, tipado estricto completo, tests verdes, consola limpia y CI en verde en cada PR.
- **Evolución visible**: SDD feature a feature, gitflow con PR y tags semver en cada hito, para que el historial cuente cómo se construyó.

## Qué NO es

- No es una app multi-navegador ni mobile-first. Es responsive, pero se valida en Chrome de escritorio.
- No hay gestión de errores de cara al usuario: los errores se escriben en consola con su mensaje y su traza, como pide el enunciado.
- No hay SSR ni backend propio.
- No hay autenticación, favoritos ni ninguna otra funcionalidad fuera de las tres vistas y la cabecera.
