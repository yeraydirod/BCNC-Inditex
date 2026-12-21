# 002 · app-shell-routing

**Estado:** implementado (pendiente de release v0.2.0)

## Qué hace

Convierte la pantalla mínima de la 001 en el **esqueleto navegable de la SPA**: las tres rutas del enunciado con URLs limpias, la cabecera común y el indicador de navegación. Las vistas son todavía placeholders, sin datos.

- **Rutas** (sin `#`, con React Router en modo data router):
  - `/`
  - `/podcast/:podcastId`
  - `/podcast/:podcastId/episode/:episodeId`
- **Cabecera** común a las tres vistas, como en el mockup: el título «Podcaster» en azul, a la izquierda, con un separador inferior. El título es un enlace a `/`.
- **Indicador de navegación**: un círculo azul arriba a la derecha de la cabecera. Aparece cuando empieza una navegación en cliente y desaparece cuando termina la transición a la nueva vista.
- **Página «Not found»** para rutas que no existen (ruta comodín `*`): una página simple y con humor propio de un podcast, con un mensaje corto y un botón **GO HOME** que lleva a `/`. Se muestra dentro del layout, con la cabecera. (Decidido con el autor: se elige GO HOME y no GO BACK, porque al abrir una URL rota directamente no hay historial al que volver.)
- **Layout** (`AppLayout`) que pinta la cabecera y el contenido de la ruta activa.
- **`basename` configurable** por variable de entorno (`/` por defecto en local; `/BCNC-Inditex/` en GitHub Pages), para que el despliegue de la 007 no obligue a tocar el router.
- **Navegación sin recarga**: moverse entre vistas nunca recarga el documento. Recargar o abrir directamente una URL profunda funciona en `dev` y en `preview`.
- Se **retiran** el componente `Greeting` y su test de ejemplo (eran andamiaje de la 001) y se adaptan los tests de ejemplo de integración y E2E al nuevo shell.

## Por qué

Es la base de las tres vistas: cumple los requisitos globales de SPA, URLs limpias y cabecera (título que enlaza a `/` e indicador arriba a la derecha) del enunciado. Fijar aquí el router, el layout y el indicador evita que las features 004-006 tengan que resolverlos cada una por su lado, y deja el `basename` listo para el despliegue.

## Criterios de aceptación

- [x] `/`, `/podcast/:podcastId` y `/podcast/:podcastId/episode/:episodeId` renderizan su página placeholder, y la URL no contiene `#`.
- [x] Una URL que no existe (por ejemplo `/nada-por-aqui`) muestra la página «Not found» con la cabecera, sin errores en la consola, y su botón GO HOME navega a `/`.
- [x] La cabecera con el título «Podcaster» aparece en las tres vistas, y el título es un enlace a `/`.
- [x] Navegar entre vistas no recarga el documento (verificado en E2E).
- [x] Al iniciarse una navegación aparece el indicador arriba a la derecha, y desaparece al terminar la transición. Es accesible (`role="status"` con texto para lectores de pantalla) y respeta `prefers-reduced-motion`.
- [x] La base se configura con una sola variable de entorno (`VITE_BASE_PATH`, que fija `base` en Vite) y el router usa `import.meta.env.BASE_URL` como `basename`. Las rutas funcionan con `/` y con `/BCNC-Inditex/` (test de integración) y una base inválida falla con un error claro.
- [x] Recargar o abrir directamente una URL profunda (por ejemplo `/podcast/123`) funciona en `dev` y en `preview`.
- [x] El layout y la cabecera siguen los mockups del enunciado y usan solo variables CSS de `tokens.css` (CSS desde cero, sin librerías).
- [x] Cada componente y hook nuevo tiene su test unitario, y hay un test de integración de la navegación entre las tres rutas con el indicador y el `basename`.
- [x] Consola limpia (sin errores ni avisos) en `dev` y en producción.
- [ ] `lint` (0 avisos), `typecheck`, `test:coverage` (umbral 80 %), `test:e2e` y `build` pasan, y la CI de la PR queda en verde.
- [ ] Esta feature se cierra con la release `v0.2.0` (tag en `main`).

## Decisiones cerradas

- **Versión de React Router:** **v8.5.5** (aprobado el 2026-12-21; en vez de la v7 inicial). En una sonda con nuestro stack (TS 7, Vitest 5, Vite 8) pasaron el typecheck y un test de navegación con los imports estándar, mientras que la v7 falló en Vitest al mezclar `react-router` y `react-router/dom`. Requisitos de la v8 (Node ≥22.22, React ≥19.2.7) cumplidos.
- **Base y `basename`:** una sola fuente de verdad. `VITE_BASE_PATH` fija `base` en Vite y el router lee `BASE_URL` (aprobado el 2026-12-21; detalle en `plan.md`, D1).
- **Rutas desconocidas:** página «Not found» simple y divertida con GO HOME (aprobado el 2026-12-21). Es un añadido al enunciado, que no compromete el comportamiento pedido.

## Fuera de alcance

- Datos, llamadas a iTunes, caché y SWR → feature 003. Los loaders de ruta que precargan datos llegan con ella; aquí el indicador se prueba con navegaciones que no dependen de datos.
- Contenido real de las vistas (tarjetas, filtro, tabla, barra lateral, reproductor) → features 004-006.
- Configuración de `base` de Vite para los assets y el `404.html` de GitHub Pages → feature 007. Aquí solo se deja el `basename` del router configurable.
- Gestión de errores de cara al usuario (el enunciado no la pide).
