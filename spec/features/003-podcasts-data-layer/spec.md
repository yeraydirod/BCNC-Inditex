# 003 · podcasts-data-layer

**Estado:** propuesta (pendiente de aprobación)

## Qué hace

Construye la **capa de datos y de dominio** de la aplicación, sin interfaz: es lo que las vistas de las features 004-006 consumirán para obtener podcasts y episodios, con la caché en cliente de 24 horas que pide el enunciado.

- **Dominio** (`modules/podcasts/domain`): entidades `Podcast`, `PodcastDetail` y `Episode`, y el puerto `PodcastRepository` con dos operaciones: obtener el top 100 y obtener el detalle de un podcast. No importa nada externo.
- **Aplicación** (`modules/podcasts/application`): casos de uso `getTopPodcasts`, `getPodcastDetail`, `getEpisode` (un episodio dentro del detalle) y `filterPodcasts` (filtro por título y autor, función pura).
- **Infraestructura** (`modules/podcasts/infrastructure`): adaptador de iTunes que implementa el puerto, con sus DTOs, mappers que validan la respuesta externa y convierten a dominio, y soporte opcional de proxy (allorigins) configurable.
- **Compartido** (`shared/infrastructure`):
  - un cliente HTTP mínimo;
  - un **cache provider persistente para SWR** en `localStorage`, con TTL de 24 h, tolerante a datos corruptos o `localStorage` no disponible, y con control de cuota.
- **Cableado** (`app`): un proveedor de Context que inyecta la implementación del repositorio y la configuración de SWR con el cache provider, incluyendo el registro de errores en consola (mensaje y traza), como pide el enunciado.
- **Fixtures reales** de iTunes (recortadas) y handlers MSW para los tests de esta y de las siguientes features.

No añade pantallas ni hooks de datos por vista: `usePodcasts`, `usePodcastDetail` y `useEpisode` llegan con cada vista.

## Por qué

El enunciado exige que el listado y cada detalle se guarden en cliente y no se vuelvan a pedir hasta pasado un día. Resolverlo una vez, bien aislado y probado, evita que cada vista lo reimplemente, y deja el dominio independiente de iTunes, de SWR y de `localStorage` (arquitectura hexagonal, criterios 2, 4 y 14 de la guía).

## Hallazgos sobre los datos reales de iTunes (2026-12-21)

Condicionan el diseño; se resuelven en `plan.md`.

- **El lookup no devuelve la descripción del podcast.** Solo la trae el feed del top 100 (`summary`). El detalle de un podcast necesita, pues, **dos fuentes**: el lookup (episodios, `trackCount`) y la entrada del top 100 (descripción).
- **Una URL directa a `/podcast/:id`** (sin pasar por el listado) tendrá que pedir también el top 100, que se cachea igual. Si el podcast no está en el top 100, no habrá descripción.
- **El lookup devuelve como máximo 200 episodios** y no admite `offset`; `trackCount` indica el total real (por ejemplo, 566).
- **Tamaño:** 200 episodios mapeados pesan unos 330 KB en JSON, y `localStorage` admite unos 5 MB. Caben unas diez o quince entradas de detalle, así que el control de cuota es necesario y no opcional.
- **El feed usa claves con prefijo** (`im:name`, `im:artist`, `im:image`) y el id está en `id.attributes["im:id"]`. Hay tres tamaños de imagen (55, 60 y 170 px).
- **allorigins.win sigue sin responder** (comprobado hoy). iTunes devuelve `Access-Control-Allow-Origin: *`, así que se llama directo y el proxy queda como opción.

## Criterios de aceptación

- [ ] El dominio solo contiene tipos, el puerto y reglas puras, sin imports externos (lo hace cumplir la regla de capas del lint), y todo está tipado sin `any`.
- [ ] El repositorio convierte el feed del top 100 en 100 `Podcast` (id, título, autor, imagen y descripción) a partir de una fixture real.
- [ ] El repositorio convierte el lookup en un `PodcastDetail` con `episodeCount` (= `trackCount`) y hasta 200 `Episode` (id, título, descripción HTML, fecha ISO, duración y URL del audio), tolerando campos opcionales ausentes (por ejemplo, la duración).
- [ ] El detalle incluye la descripción del podcast tomada del top 100, y una URL directa a un podcast sin listado previo funciona.
- [ ] `filterPodcasts` filtra por título **o** autor, sin distinguir mayúsculas, y devuelve el listado completo con una cadena vacía.
- [ ] Una respuesta de red con error HTTP o con un cuerpo con forma inesperada produce un error descriptivo (nunca datos inválidos en la app), registrado en consola con mensaje y traza, sin interfaz de error.
- [ ] **Caché:** la primera petición va a la red; las siguientes dentro de 24 h no hacen ninguna petición, ni siquiera tras recargar la página; pasadas 24 h se vuelve a pedir y la entrada antigua se sustituye.
- [ ] El cache provider tolera datos corruptos y la ausencia de `localStorage`, y ante cuota excedida desaloja las entradas más antiguas y reintenta, sin romper la aplicación.
- [ ] La implementación del repositorio se inyecta por Context, de modo que los tests de las vistas pueden sustituirla.
- [ ] Cada pieza (mappers, casos de uso, cliente HTTP, repositorio, cache provider) tiene su test unitario, y hay un test de integración del flujo completo (repositorio + SWR + caché persistente con MSW) que demuestra el comportamiento de 24 h con un reloj controlado.
- [ ] Cobertura por encima del 80 %, consola limpia, y `lint` (0 avisos), `typecheck`, `test:coverage`, `test:e2e` y `build` pasan, con la CI de la PR en verde.
- [ ] Esta feature se cierra con la release `v0.3.0` (tag en `main`).

## Decisiones abiertas (a cerrar en `plan.md`)

- **Cómo se completa el detalle con la descripción del top 100** (hallazgo anterior), y qué se muestra si el podcast no está en él.
- **Proxy opcional:** nombre de la variable de entorno y formato (allorigins ofrece una respuesta cruda y otra envuelta en JSON).
- **Semántica exacta del TTL con SWR:** SWR revalida por defecto al volver a la pestaña o al reconectar; hay que desactivarlo para cumplir «no se vuelve a pedir hasta pasado un día».
- **Política de desalojo por cuota** y qué campos guarda la caché (se guardan solo modelos de dominio, no respuestas en bruto).
- **Tamaño de la imagen** que usa el dominio (el feed trae 55, 60 y 170 px) y tipado de los identificadores.
- **Filtro:** si ignora también los acentos («tiesto» encontraría «Tiësto»).
- **Alcance de las fixtures:** el top 100 completo pesa unos 190 KB y el lookup completo unos 620 KB; se recortan.

## Fuera de alcance

- Pantallas, componentes y hooks de datos por vista (`usePodcasts`, `usePodcastDetail`, `useEpisode`) → features 004-006.
- Loaders de ruta que precargan en SWR y la integración real con el indicador de navegación → features 004-006.
- Paginación en cliente, formato de fechas y duraciones → feature 005.
- Descripciones en HTML saneadas con DOMPurify → feature 006.
- Gestión de errores de cara al usuario (el enunciado no la pide).
- Despliegue → feature 007.
