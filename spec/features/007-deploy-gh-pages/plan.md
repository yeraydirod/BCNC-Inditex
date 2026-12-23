# 007 · deploy-gh-pages — Plan

**Estado:** propuesta (pendiente de aprobación). Respeta `constitution/` y el `spec.md` aprobado.

## Enfoque

Lo que se despliega tiene que ser exactamente lo que se prueba. Por eso hay **un solo comando** que genera el build de Pages (`build:pages`), y lo usan el workflow de despliegue y el E2E con prefijo. Primero ese comando y sus pruebas en local, después el workflow y, por último, un despliegue de ensayo real antes de hacer la release.

## Ya hecho en esta feature

- **GitHub Pages activado** con fuente «GitHub Actions» (`build_type=workflow`), con tu autorización. La URL pública es `https://yeraydirod.github.io/BCNC-Inditex/`.

## Hallazgo que condiciona el plan

Al activar Pages, GitHub creó el _environment_ `github-pages` con una **regla de ramas que solo permite desplegar desde `develop`** (la rama por defecto del repo). Un workflow lanzado desde `main` sería **rechazado**. Hace falta cambiar esa regla; es un ajuste de seguridad del repositorio, así que **no lo toco sin tu «sí» explícito** en el momento (ver D6).

## Dependencias

Ninguna nueva. Acciones oficiales de GitHub, fijadas por versión mayor como las de la CI: `actions/upload-pages-artifact@v5` y `actions/deploy-pages@v5`.

## Piezas

```
.github/workflows/deploy.yml          build (build:pages con prefijo) → deploy (environment github-pages)
scripts/add-404.mjs                   copia index.html a 404.html en el directorio de salida que se le pasa
package.json                          + "build:pages"
playwright.config.ts                  + segundo servidor (puerto 4174, base /BCNC-Inditex/) y proyecto "chrome-pages"
e2e/pages/base-path.spec.ts           prefijo, enlaces directos, Not found y 404.html
README.md                             sección «Despliegue»
```

| Pieza                   | Responsabilidad única                                                                     |
| ----------------------- | ----------------------------------------------------------------------------------------- |
| `add-404.mjs`           | Crear `404.html` idéntico a `index.html` en un directorio dado (por defecto `dist`)       |
| `build:pages`           | `vite build` y después `add-404.mjs`; el prefijo lo pone `VITE_BASE_PATH`                 |
| `deploy.yml`            | Compilar con el prefijo real, subir `dist` y publicarlo en Pages                          |
| Proyecto `chrome-pages` | Probar el build de Pages en local con el prefijo, sin tocar los E2E existentes (base `/`) |

## Implementación

Cada pieza con prueba primero cuando aplica.

1. **Script y comando:** `add-404.mjs` con su prueba (con un directorio temporal: crea `404.html` idéntico, falla con un mensaje claro si no hay `index.html`) y `build:pages`.
2. **E2E con prefijo:** segundo `webServer` que compila con `VITE_BASE_PATH=/BCNC-Inditex/` en un directorio propio (`dist-pages`, ignorado por git y por ESLint/Prettier) y lo sirve en el puerto 4174; proyecto `chrome-pages` que solo ejecuta `e2e/pages/` y proyecto `chrome` que lo ignora. Specs: portada con prefijo (scripts, CSS y enlaces), navegación en cliente sin recargar y sin `#`, enlaces directos a un podcast y a un episodio, URL desconocida bajo el prefijo → «Not found», y `404.html` idéntico a `index.html`, todo con la consola limpia.
3. **Workflow:** `deploy.yml` (ver D1–D4).
4. **Documentación:** README (cómo se publica, la configuración de Pages del repo, cómo probar el prefijo en local, limitación del `404.html`) y `.env.example` si hace falta.
5. **Verificación local completa** y PR a `develop` con la CI en verde.
6. **Despliegue de ensayo real** desde `develop` con `workflow_dispatch` (ver D5) y comprobación en Chrome de la URL pública.
7. **Cierre de seguridad:** regla del _environment_ solo para `main` (con tu «sí»), release `v0.7.0` y primer despliegue «de verdad» desde `main`, comprobado en vivo.

## Estrategia de tests

| Nivel          | Qué se prueba                                                                                                                                                                                                             |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unitario       | `add-404.mjs` (crea el fichero idéntico, error claro sin `index.html`, directorio por parámetro)                                                                                                                          |
| E2E (prefijo)  | Portada con prefijo y assets bien referenciados · navegación en cliente sin recarga y sin `#` · enlaces directos a podcast y episodio · «Not found» bajo el prefijo · `404.html` idéntico a `index.html` · consola limpia |
| E2E (base `/`) | Los 17 actuales, sin cambios                                                                                                                                                                                              |
| En vivo        | URL pública en Chrome con iTunes real: listado, filtro, podcast, episodio, recarga en ruta interior, URL desconocida (el `404.html` real de Pages) y consola; el audio por si hubiera contenido mixto                     |

## Decisiones

- **D1 — Disparadores:** `push` a `main` y `workflow_dispatch`. Sin tags, para poder republicar sin otra release.
- **D2 — Dos jobs.** `build` (permiso `contents: read`) compila y sube el artefacto; `deploy` (permisos `pages: write` e `id-token: write`) publica con `environment: github-pages`. Los permisos de escritura solo existen en el job que los necesita.
- **D3 — Sin repetir lint ni tests en el despliegue.** `main` solo recibe PR con la CI en verde; el despliegue hace `npm ci` y `build:pages`. Cola de despliegues (`concurrency: pages`, sin cancelar el que está en curso).
- **D4 — Sin `configure-pages`.** La base ya la fija `VITE_BASE_PATH` (única fuente), así que esa acción no aporta nada y no se añade. Una pieza menos.
- **D5 — Ensayo desde `develop` antes de la release.** Hoy la regla del _environment_ permite desplegar desde `develop`, así que tras fusionar esta feature se lanza el workflow a mano desde `develop` y se verifica la URL pública **antes** de tocar `main`. Si algo falla, se corrige sin haber hecho una release rota. El workflow **no** lleva un `if` que lo impida: la protección es la regla del _environment_.
- **D6 — Regla de ramas del _environment_.** Tras el ensayo, se cambia la regla para que solo `main` pueda desplegar (se añade `main` y se quita `develop`). Es una modificación de seguridad del repo: te pediré el «sí» explícito en ese momento, y lo hago con `gh api`. Para el ensayo bastará la regla actual.
- **D7 — `404.html` con una copia, no con una redirección.** Servir la propia SPA desde `404.html` mantiene las URLs limpias y no necesita JavaScript extra. Tiene un coste conocido: Pages responde con código HTTP 404 aunque la página se vea bien; no afecta a un navegador ni a la app, y se documenta.
- **D8 — Un build separado para el E2E con prefijo** (`dist-pages`), para no pisar el `dist` del E2E con base `/` cuando ambos servidores arrancan a la vez.
- **D9 — Script en `scripts/` en JavaScript ESM,** sin dependencias, con su prueba en Vitest. Hay que ajustar ESLint si no cubre ese directorio.

## Riesgos

- **Regla del _environment_ (D6).** Si se olvida cambiarla, el primer despliegue desde `main` fallaría; el ensayo y la lista de tareas lo cubren.
- **Primer despliegue real en la release.** Mitigado por el ensayo desde `develop`; aun así, el despliegue desde `main` se vuelve a comprobar en vivo.
- **Fallback solo observable en Pages.** `vite preview` no reproduce el `404.html`; lo cubren la comprobación del fichero y la verificación en vivo.
- **Contenido mixto** (audio `http:`): se comprueba en vivo y se anota; no se reescriben URLs.
- **Caché de Pages (hasta unos 10 minutos)** puede mostrar una versión anterior justo después de desplegar; se tiene en cuenta al verificar.
- **E2E con dos servidores** más lento y con más puntos de fallo en la CI: se mantiene el segundo servidor mínimo y se verifica con varias ejecuciones.
