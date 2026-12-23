# 004 · podcast-list — Plan

**Estado:** propuesta (pendiente de aprobación). Respeta `constitution/` y el `spec.md` aprobado.

## Enfoque

Siempre con el test primero: primero las piezas genéricas (`ErrorPage`, `EmptyState`), luego el estado del filtro y los hooks, después los cuatro componentes de presentación y por último el loader, la página que solo ensambla y el cableado de rutas. La vista completa se prueba con un test de integración con MSW y la navegación con E2E.

Los componentes son de presentación pura (reciben props, no conocen TanStack Query ni el router salvo `Link`). La lógica vive en dos hooks (`usePodcasts`, `usePodcastFilter`) y en `filterPodcasts`, que ya existe desde la 003.

## Dependencias

Ninguna nueva.

## Verificaciones previas (spike en una copia aparte, React Router 8.5.5)

- **Primera carga:** una ruta con loader pendiente y `HydrateFallback` en el layout pinta la cabecera y el fallback mientras llega el dato, y después la página. Sin `HydrateFallback` el router mostraría una página en blanco.
- **Error de un loader:** un `errorElement` en una ruta sin ruta (pathless) hija del layout se pinta **dentro** del layout, con la cabecera visible. Si estuviera en el propio layout, sustituiría también la cabecera.
- **El router no escribe nada en consola** cuando hay `errorElement` propio. El único registro es el del `QueryCache` (mensaje y traza), una sola vez.

## Piezas

```
src/
├── app/
│   ├── routes.tsx                  createRoutes({ queryClient, repository })
│   ├── router.ts                   createAppRouter(basename, deps)
│   ├── AppLayoutFallback/          cabecera con el indicador activo para la primera carga
│   ├── AppProviders.tsx            + PodcastFilterProvider
│   └── main.tsx                    pasa las dependencias al router
├── modules/podcasts/ui/
│   ├── components/
│   │   ├── PodcastCard/            portada redonda, título y autor; toda la tarjeta es un enlace
│   │   ├── PodcastGrid/            lista (ul) responsive de tarjetas
│   │   ├── FilterInput/            campo con etiqueta oculta, controlado
│   │   └── ResultsBadge/           insignia con el número de resultados
│   ├── context/                    podcastFilterContext · PodcastFilterProvider · usePodcastFilterState
│   ├── hooks/                      usePodcasts · usePodcastFilter · useResetFilterOnArrival
│   ├── loaders/createPodcastListLoader.ts
│   └── pages/PodcastListPage/      solo ensambla
└── shared/ui/
    ├── ErrorPage/                  titular, mensaje y GO HOME (hermana de NotFoundPage)
    └── EmptyState/                 mensaje corto
tests/
├── integration/podcast-list.test.tsx
├── utils/renderApp.tsx             rutas reales + proveedores con dependencias de test
e2e/
├── fixtures.ts                     mockItunes(page): intercepta iTunes con las fixtures
└── podcast-list.spec.ts · navigation.spec.ts · smoke.spec.ts
```

| Pieza                      | Responsabilidad única                                  |
| -------------------------- | ------------------------------------------------------ |
| `PodcastCard`              | Pintar un podcast y enlazar a su detalle               |
| `PodcastGrid`              | Disponer tarjetas en una lista responsive              |
| `FilterInput`              | Campo de texto etiquetado; solo emite el texto         |
| `ResultsBadge`             | Mostrar un número y anunciarlo                         |
| `usePodcasts`              | Entregar el listado desde la caché                     |
| `usePodcastFilter`         | Combinar el texto del Context con `filterPodcasts`     |
| `useResetFilterOnArrival`  | Decidir cuándo se descarta el filtro conservado        |
| `createPodcastListLoader`  | Garantizar que el listado está en la caché             |
| `PodcastListPage`          | Ensamblar filtro, contador, rejilla y estado vacío     |
| `ErrorPage` y `EmptyState` | Mensajes genéricos, en `shared/ui` como `NotFoundPage` |

## Implementación

Cada pieza: test (rojo) → implementación (verde).

1. `ErrorPage` y `EmptyState` (`shared/ui`).
2. Estado del filtro: contexto, proveedor y hook (error claro fuera del proveedor); proveedor añadido a `AppProviders`.
3. Hooks: `usePodcasts`, `usePodcastFilter`, `useResetFilterOnArrival`.
4. Componentes: `PodcastCard`, `PodcastGrid`, `FilterInput`, `ResultsBadge`, con CSS Modules y solo variables de `tokens.css` (se añaden las que falten).
5. `createPodcastListLoader` y `PodcastListPage` (con `EmptyState` si no hay datos o el filtro no encuentra nada).
6. Rutas y router: `createRoutes(deps)` sustituye a la constante `routes`; `createAppRouter(basename, deps)`; `AppLayoutFallback` como `HydrateFallback`; `ErrorPage` como `errorElement` de una ruta pathless bajo el layout; `main.tsx` pasa las dependencias.
7. Adaptar los tests de la 002 (`router.test.ts`, `AppLayout`, `navigation.test.tsx`) a `createRoutes` con dependencias reales sobre MSW (`createAppDependencies(null)`); el indicador se prueba reteniendo la respuesta de iTunes.
8. Test de integración con `tests/utils/renderApp.tsx`.
9. E2E con iTunes interceptado; actualizar `smoke` y `navigation`, añadir `podcast-list`.
10. Verificación visual (ancho máximo, 3, 2 y 1 columnas) contra el mockup, medida del repintado del filtro y consola limpia en `dev` y `preview`.
11. Documentación: README, checklists y roadmap.

## Estrategia de tests

| Nivel       | Qué se prueba                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unitario    | `ErrorPage`, `EmptyState`, `PodcastCard` (título, «Author: …», enlace, `alt` vacío, `loading="lazy"`, dimensiones), `PodcastGrid`, `FilterInput`, `ResultsBadge`, `usePodcasts`, `usePodcastFilter` (título, autor, mayúsculas, acentos, vacío; el texto se conserva al remontar), `useResetFilterOnArrival` (vacía con PUSH, conserva con POP), `createPodcastListLoader` (llena la caché, devuelve `null`, propaga el fallo), `createRoutes`, `PodcastFilterProvider`                              |
| Integración | Rutas reales + proveedores + MSW: 100 tarjetas con enlaces correctos · filtro inmediato por título y autor con contador · «tiesto» encuentra «Tiësto» · listado vacío → «No data» · sin coincidencias → su mensaje y contador 0 · un 500 muestra `ErrorPage` con cabecera, registra el error una vez y `GO HOME` reintenta · el filtro se conserva con «atrás» y se vacía al volver por el título · el indicador está activo mientras se retiene la respuesta · la segunda visita no hace peticiones |
| E2E         | Con iTunes interceptado: 100 tarjetas, filtro y contador reactivos, navegación al detalle sin recargar el documento, la rejilla reduce columnas al estrechar, un error de red muestra la página de error y la consola solo contiene el error esperado                                                                                                                                                                                                                                                |

## Decisiones

- **D1 — Loader más `useSuspenseQuery`.** El loader de `/` garantiza el dato en caché (`queryClient.query`, respeta las 24 h) y devuelve `null`; `usePodcasts` lo lee con `useSuspenseQuery`, sin estado de carga. Si el loader falla, la página no se monta y el router pinta `ErrorPage`. Descartado: `useQuery` con `data ?? []`, que ocultaría el fallo.
- **D2 — `createRoutes(deps)` en lugar de la constante `routes`.** El loader necesita `queryClient` y repositorio. Los tests montan las mismas rutas con dependencias reales sobre MSW.
- **D3 — `HydrateFallback` con el indicador activo.** En la primera carga `useNavigation` está en reposo, así que el fallback pinta la cabecera con el indicador activo fijo.
- **D4 — `errorElement` en ruta pathless bajo el layout** (spike): la cabecera sigue visible; el registro en consola lo hace el `QueryCache`, sin duplicados.
- **D5 — `GO HOME` reintenta.** Navegar a `/` vuelve a ejecutar el loader y una consulta fallida no tiene datos en caché. Sin botón «Reintentar» aparte; se comprueba en integración.
- **D6 — Textos (ajustables).** `ErrorPage`: «Oops», «The music stopped unexpectedly. Please try again in a moment.», `GO HOME`. `EmptyState`: «No data» (listado vacío) y «No podcasts match your search» (filtro sin coincidencias).
- **D7 — El filtro vive en un Context y se vacía al llegar por un enlace.** `useResetFilterOnArrival` usa `useNavigationType`: con `POP` se conserva; con `PUSH`/`REPLACE` (título de la cabecera, `GO HOME`) se vacía antes de pintar. Si prefieres conservarlo siempre, basta con quitar ese hook.
- **D8 — Ancho mínimo de tarjeta de 13 rem con `auto-fill`.** En 62 rem con huecos de 1,5 rem caben 4 y no 5; al estrechar pasa a 3, 2 y 1. Valor de partida que se afina contra el mockup.
- **D9 — El contador usa `aria-live="polite"`, no `role="status"`,** porque el indicador de la cabecera ya es un `role="status"` y los tests lo buscan por ese rol.
- **D10 — Portadas de 96 px** con `width`/`height`, `loading="lazy"` y `alt=""`. La imagen de 170 px del feed basta para pantallas densas.
- **D11 — E2E con iTunes interceptado (`page.route`)** y las fixtures de la 003, para no depender de la red en la CI; el flujo real se comprueba aparte a mano.
- **D12 — Filtro con estado simple, sin `useDeferredValue`.** Se mide en Chrome y solo se añade si supera ~16 ms.
- **D13 — Alturas libres de tarjeta** (`align-items: start`) con la portada sobresaliendo mediante margen negativo, como en el mockup.

## Riesgos

- `createRoutes` cambia la firma que usan los tests de la 002: se adaptan en el mismo bloque y se comprueba con la suite completa.
- Fugas de caché entre tests: cada test crea dependencias nuevas con `createAppDependencies(null)`.
- `useLayoutEffect` con cambio de estado puede incumplir `react-hooks/set-state-in-effect`: si el lint lo rechaza se justifica con una desactivación puntual o se mueve el vaciado al proveedor.
- Primera carga con caché vacía: tarda lo que iTunes (~200 KB); la cabecera y el indicador se ven mientras tanto.
- El mockup solo muestra escritorio: el ancho mínimo (D8) se valida visualmente.
- `main.tsx` sigue fuera de la cobertura unitaria; el cableado se cubre en integración y E2E.
