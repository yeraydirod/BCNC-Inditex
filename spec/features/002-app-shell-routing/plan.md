# 002 · app-shell-routing — Plan

**Estado:** propuesta (pendiente de aprobación). Respeta `constitution/` y el `spec.md` aprobado.

## Enfoque

Construir de dentro hacia fuera y con tests primero: piezas pequeñas y puras (hook, indicador, cabecera, página «Not found», placeholders), después el layout y la tabla de rutas que las ensamblan, y por último el arranque con `RouterProvider`. Cada pieza lleva su test unitario antes del ensamblado, y la navegación completa se cubre con un test de integración y un E2E, como dicta el principio transversal del roadmap.

La lógica de navegación vive en un hook (`useIsNavigating`) y los componentes de presentación son puros: reciben props y no conocen el router, salvo `Header` y `NotFoundPage`, que solo usan `Link`.

## Dependencias

| Paquete        | Versión | Uso                                                              |
| -------------- | ------- | ---------------------------------------------------------------- |
| `react-router` | 8.5.x   | data router, `Link`, `Outlet`, `useNavigation`, `RouterProvider` |

Es la única dependencia nueva. `RouterProvider` se importa de `react-router/dom` y el resto de `react-router` (verificado con TS 7, Vitest 5 y Vite 8 en la sonda previa).

## Árbol de componentes y por qué se divide así

```
RouterProvider (main.tsx)
└─ AppLayout                         src/app/            compone cabecera + contenido
   ├─ Header                         src/shared/ui/      título-enlace + hueco para el indicador
   │  └─ NavigationIndicator         src/shared/ui/      círculo accesible, solo presentación
   └─ <Outlet />
      ├─ PodcastListPage             src/modules/podcasts/ui/pages/   placeholder de `/`
      ├─ PodcastDetailPage           ...                              placeholder de `/podcast/:podcastId`
      ├─ EpisodeDetailPage           ...                              placeholder de `.../episode/:episodeId`
      └─ NotFoundPage                src/shared/ui/      ruta comodín `*`
```

| Pieza                 | Responsabilidad única                                                       | Por qué está separada                                                          |
| --------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `useIsNavigating`     | Traduce `useNavigation().state` a un booleano                               | Aísla la dependencia del router: el resto de piezas no la conocen              |
| `NavigationIndicator` | Pinta el indicador (o nada) según `isActive`                                | Pura y testeable sin router; reutilizable                                      |
| `Header`              | Pinta el título como enlace a `/` y un slot a la derecha                    | No sabe qué se pone en el slot, así que no se acopla al indicador              |
| `AppLayout`           | Conecta el hook con el indicador y pinta el contenido de la ruta (`Outlet`) | Es composición de la app, por eso vive en `app/` y no en `shared/`             |
| Páginas placeholder   | Ocupar la ruta hasta las features 004-006                                   | Cada vista llega a su carpeta definitiva y las siguientes features la rellenan |
| `NotFoundPage`        | Mensaje y salida a `/` para URLs inexistentes                               | Genérica, no depende del dominio de podcasts                                   |
| `routes.tsx`          | Declara la tabla de rutas como datos                                        | Los tests montan **las mismas rutas** con un router en memoria                 |
| `router.tsx`          | `createAppRouter(basename)` crea el router de navegador                     | Punto único donde entra el `basename`                                          |

## Implementación

Orden de trabajo: test primero (rojo) → implementación (verde) en cada pieza.

1. **Instalar** `react-router@8.5.x` y añadir la utilidad de tests `tests/utils/renderWithRouter.tsx` (monta un componente dentro de un data router en memoria, con `basename` opcional).
2. **`useIsNavigating`** — `src/shared/ui/hooks/useIsNavigating.ts` + test con `renderHook` dentro de un router con un loader controlado: `false` en reposo, `true` mientras el loader está pendiente, `false` al resolver.
3. **`NavigationIndicator`** — `src/shared/ui/NavigationIndicator/`: región `role="status"` siempre presente (para que los lectores de pantalla anuncien el cambio), que contiene el círculo y el texto «Loading» solo cuando `isActive`. Animación de pulso, desactivada con `prefers-reduced-motion`.
4. **`Header`** — `src/shared/ui/Header/`: enlace «Podcaster» a `/`, separador inferior y slot a la derecha. Estilo según el mockup, solo con variables de `tokens.css`.
5. **`NotFoundPage`** — `src/shared/ui/NotFoundPage/`: titular, mensaje con humor y enlace **GO HOME** a `/`.
6. **Páginas placeholder** — `src/modules/podcasts/ui/pages/{PodcastListPage,PodcastDetailPage,EpisodeDetailPage}/`: un `<h1>` con el nombre de la vista, los parámetros leídos con `useParams`, y un enlace de ejemplo hacia la siguiente vista para poder recorrer el flujo (ver decisión D2).
7. **`AppLayout`** — `src/app/AppLayout/`: `Header` con `NavigationIndicator` en su slot (alimentado por `useIsNavigating`) y un `<main>` con el `Outlet`. Contenedor centrado con ancho máximo.
8. **Rutas y router** — `src/app/routes.tsx` (tabla de rutas con el layout como ruta padre y `*` para «Not found») y `src/app/router.tsx` con `createAppRouter(basename)`.
9. **Base y arranque** — `vite.config.ts` fija `base` desde `VITE_BASE_PATH` (por defecto `/`, con guarda), se añade `.env.example`, y `src/app/main.tsx` pasa a renderizar `RouterProvider` con `createAppRouter(import.meta.env.BASE_URL)`.
10. **Retirar andamiaje de la 001** — eliminar `Greeting` y `src/app/App.tsx`; mover los tests de ejemplo de MSW a `tests/integration/msw.test.ts` (se mantienen hasta la 003).
11. **Test de integración** — `tests/integration/navigation.test.tsx` con las rutas reales en un router en memoria (ver «Estrategia de tests»).
12. **E2E** — actualizar `e2e/smoke.spec.ts` y añadir `e2e/navigation.spec.ts`.
13. **Verificación visual** — comparar cabecera, layout e indicador con los mockups del enunciado en el navegador y revisar la consola en `dev` y en `preview`.
14. **Documentación** — README (rutas y `basename`), checklists de `spec.md` y `tasks.md`, y roadmap.

## Estrategia de tests

| Nivel        | Qué se prueba                                                                                                                                                                                                                                                                                                                                                              |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unitario     | `useIsNavigating` (reposo, pendiente, resuelto) · `NavigationIndicator` (oculto/visible, `role="status"`) · `Header` (título enlaza a `/`, respeta el `basename`, pinta el slot) · `NotFoundPage` (mensaje y GO HOME a `/`) · cada placeholder (encabezado y parámetros) · `createAppRouter` (usa el `basename` recibido y lanza un error si no empieza por `/`)           |
| Integración  | Las tres rutas reales renderizan su vista dentro del layout · una URL inexistente muestra «Not found» y GO HOME vuelve a `/` · el título de la cabecera lleva a `/` desde cualquier vista · con `basename` `/BCNC-Inditex/` las rutas y los enlaces funcionan · el indicador aparece mientras un loader (controlado por el test) está pendiente y desaparece al resolverse |
| E2E (Chrome) | Recorrido `/` → detalle → episodio → título → `/` **sin recargar el documento** (marca en `window` que sobrevive) · abrir directamente `/podcast/123` · una URL inexistente muestra «Not found» · consola limpia en todo el recorrido                                                                                                                                      |

## Decisiones

- **D1 — Una sola base: `VITE_BASE_PATH` fija `base` en Vite y el router lee `import.meta.env.BASE_URL` (opción C, aprobada por el autor el 2026-12-21).**
  - `VITE_BASE_PATH` solo la consume `vite.config.ts`, que la pasa a `base` (por defecto `/`). Vite deriva de ahí `BASE_URL`, y `main.tsx` se lo pasa a `createAppRouter(basename)`. Así **un único valor** decide la ruta de los assets y el `basename`.
  - Con dos valores independientes (variable propia para el router y `base` para Vite) un desajuste rompería la app en silencio y solo se vería tras desplegar.
  - **Guardas:** `vite.config.ts` y `createAppRouter` lanzan un error claro si la base no empieza por `/` (una base relativa como `./` o `''` es válida para Vite, pero no para el `basename`: en la prueba, ninguna ruta casó).
  - Verificado con React Router 8: `/BCNC-Inditex/` y `/BCNC-Inditex` (con o sin barra final) funcionan igual, y una URL fuera de la base no casa con las rutas.
  - Se documenta en `.env.example` y en el README. Cómo se inyecta en el despliegue (variable en el workflow) se decide en la 007.
  - Alternativas descartadas: solo `BASE_URL` sin variable propia (válida, pero sin un punto de configuración explícito) y variable propia para el router (dos valores que sincronizar).
- **D2 — Enlaces de ejemplo en los placeholders (provisionales).** El enunciado no pide enlaces en esta feature, pero sin ellos no se puede recorrer el flujo ni probar en E2E que no hay recarga. Se marcan como provisionales en el código y las features 004-006 los sustituyen por los reales.
- **D3 — Dónde vive cada pieza.** `Header`, `NavigationIndicator`, `NotFoundPage` y el hook están en `shared/ui` porque no dependen del dominio de podcasts. `AppLayout` está en `app/` porque compone la aplicación. Los placeholders están en el módulo `podcasts/ui`, su sitio definitivo. La regla de capas ya permite estos imports.
- **D4 — El indicador refleja el estado real del router, sin duración mínima.** Una navegación que no espera datos termina al instante y el indicador no llega a verse; es el comportamiento correcto. Será visible en cuanto haya carga de datos (feature 003 en adelante). Alternativa descartada: forzar una duración mínima, que retrasaría navegaciones sin motivo y no lo pide el enunciado.
- **D5 — Texto de «Not found» (propuesta, ajustable en la revisión).** Titular **«404»**, mensaje **«This episode wandered off the playlist.»** y botón **«GO HOME»**. Interfaz en inglés, como los mockups.
- **D6 — Rutas como datos (`routes.tsx`) y `createAppRouter` aparte.** Permite que los tests monten las rutas reales con un router en memoria y que solo `router.tsx` conozca `createBrowserRouter`.

## Riesgos

- **React Router 8 es muy reciente** y hay menos ejemplos publicados. Se mitiga con la sonda ya hecha (typecheck y test de navegación) y con tests de integración de cada ruta.
- **El indicador no se ve hasta que haya datos** (D4). Se mitiga probándolo con un loader controlado en integración, y se documenta en el README para que no parezca un fallo.
- **Falso positivo de `react-refresh/only-export-components`** si un archivo mezcla componentes y constantes. Por eso `routes.tsx` y `router.tsx` no exportan componentes.
- **`main.tsx` no está cubierto por tests unitarios** (Vitest siempre corre con `BASE_URL = '/'`). La conexión real entre `VITE_BASE_PATH`, `BASE_URL` y el router se verifica en la 007 con un E2E sobre un build con base; aquí se comprueba a mano con `VITE_BASE_PATH=/BCNC-Inditex/ npm run build && npm run preview`.
- **Rutas profundas en `dev` y `preview`**: Vite sirve `index.html` como fallback de SPA por defecto, y se comprueba en E2E.
- **Cobertura:** al retirar `Greeting` se cae su cobertura; las piezas nuevas llegan con sus tests, así que el umbral del 80 % se mantiene.
