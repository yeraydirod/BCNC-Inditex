# 007 · deploy-gh-pages

**Estado:** implementado ✅ (v0.7.0)

## Qué hace

Publica la aplicación en **GitHub Pages**, en `https://yeraydirod.github.io/BCNC-Inditex/`, de forma automática cada vez que `main` recibe una release.

- **Workflow de despliegue** (`.github/workflows/deploy.yml`): al hacer push a `main` compila con `VITE_BASE_PATH=/BCNC-Inditex/`, genera el `404.html` y publica el resultado con las acciones oficiales de Pages. Usa permisos mínimos (`pages: write` e `id-token: write`) y una cola de despliegues sin cancelar el que está en curso.
- **`404.html`:** GitHub Pages no sabe reescribir rutas de una SPA. Ante una URL como `/BCNC-Inditex/podcast/934552872` (recarga o enlace directo) sirve `404.html`; si es una copia de `index.html`, la aplicación arranca en esa URL y el router resuelve la ruta. Es la solución prevista en la constitución.
- **`basename` de producción:** ya existe (`VITE_BASE_PATH` es la única fuente, la usan Vite y el router). Esta feature la **usa y la verifica** con el prefijo real; no cambia cómo funciona.
- **Smoke test E2E sobre el build de producción con prefijo:** la suite actual prueba el build con base `/`. Se añade un smoke que compila con `/BCNC-Inditex/` y comprueba que la aplicación carga, que los assets y los enlaces llevan el prefijo, que un enlace directo a una vista interior funciona y que la consola está limpia.
- **Verificación en vivo:** tras el primer despliegue se comprueba la URL pública en Chrome contra iTunes real (listado, podcast, episodio, recarga en una URL interior y consola).
- **Documentación:** sección de despliegue en el README (cómo se publica, la configuración de Pages que necesita el repositorio, cómo probar el prefijo en local y la limitación del `404.html`).

## Por qué

Es un requisito del enunciado (criterio 18 de la guía: despliegue) y lo que el evaluador abrirá primero. Las URLs limpias sin `#` solo funcionan en Pages con el `404.html` y el `basename` bien puestos; son las dos cosas que suelen fallar al recargar en una ruta interior, así que se prueban de forma automática y no solo a mano.

## Criterios de aceptación

- [x] Un push a `main` (la release) compila y publica la aplicación en `https://yeraydirod.github.io/BCNC-Inditex/` sin pasos manuales.
- [x] El workflow tiene permisos mínimos, versiones de las acciones fijadas por versión mayor (como la CI) y no despliega nada que no venga de `main`.
- [x] El `build` de producción incluye `404.html`, idéntico a `index.html`.
- [x] Con el prefijo `/BCNC-Inditex/`: la portada carga, los assets y los enlaces llevan el prefijo, la navegación en cliente funciona sin recargar el documento y no aparecen `#` en las URLs.
- [x] Una recarga o un enlace directo en `/BCNC-Inditex/podcast/:id` y `/BCNC-Inditex/podcast/:id/episode/:id` abre la vista correcta, tanto en local (prefijo) como en la URL pública.
- [x] Una URL desconocida bajo el prefijo muestra «Not found» de la aplicación.
- [x] El smoke E2E con prefijo y los E2E existentes (base `/`) pasan en la CI.
- [x] La URL pública se comprueba en Chrome con iTunes real: listado, filtro, podcast, episodio, recarga en una ruta interior y consola limpia (salvo el 404 del documento que Pages deja al recargar en una ruta interior: limitación aceptada, ver el resultado de la verificación).
- [x] El README documenta el despliegue y la configuración necesaria del repositorio.
- [x] `format:check`, `lint` (0 avisos), `typecheck`, `test:coverage`, `test:e2e` y `build` en verde y la CI de la PR en verde.
- [ ] Esta feature se cierra con la release `v0.7.0` (tag en `main`), cuyo push a `main` es el primer despliegue real.

## Decisiones abiertas (a cerrar con el autor antes del plan)

1. **Cómo se activa GitHub Pages en el repositorio.** Hoy Pages no está activado (la API responde 404). Hay que poner la fuente en «GitHub Actions», que es un **ajuste del repositorio**, no código. Opciones: **(a)** lo haces tú en _Settings → Pages → Source: GitHub Actions_ (10 segundos); **(b)** lo hago yo con `gh api` tras tu confirmación explícita. Recomiendo (a) o (b) según prefieras, pero no lo toco sin tu «sí».
2. **Cuándo se despliega.** Recomiendo desplegar en cada push a `main` (que solo recibe releases ya validadas) **más** un disparador manual (`workflow_dispatch`) para republicar sin hacer otra release. La alternativa es solo en tags `v*`, algo más estricto pero que obliga a una etiqueta para cada republicación.
3. **Qué verifica el workflow antes de publicar.** `main` solo recibe PR con la CI en verde, así que recomiendo que el despliegue haga `npm ci`, compile con el prefijo y publique, **sin repetir** lint ni tests (más rápido y sin duplicar mantenimiento). La alternativa es repetir todo, a costa de duplicar pasos o de depender de la CI por reutilización de workflows.
4. **Dónde se genera el `404.html`.** Recomiendo un script npm `build:pages` (compila y copia `index.html` a `404.html`) que usan tanto el workflow como el smoke E2E: así lo que se prueba es exactamente lo que se despliega. La alternativa es un paso suelto del workflow, que no se puede probar en local.
5. **Cómo se prueba el prefijo en el E2E.** `vite preview` sirve `index.html` para cualquier ruta, así que no reproduce el comportamiento real de `404.html`. Recomiendo un segundo proyecto de Playwright con base `/BCNC-Inditex/` que comprueba el prefijo y la navegación, y un test aparte que verifica que `404.html` existe y es idéntico a `index.html`. La limitación (que el fallback real solo se ve en Pages) se documenta y se cubre con la comprobación en vivo.
6. **Contenido mixto con el audio.** La página se sirve por HTTPS: si algún episodio tuviera una URL de audio `http:`, el navegador podría bloquearla. Con datos de hoy no se ha detectado, pero se comprueba en vivo y se anota si ocurre; no se reescriben las URLs.
7. **Dependencias.** Ninguna nueva. Las acciones oficiales de Pages (`configure-pages`, `upload-pages-artifact`, `deploy-pages`) son parte de GitHub Actions, no del proyecto; se fijarán por versión mayor.

## Resultado de la verificación en vivo (ensayo desde `develop`, 2026-12-23)

- Portada, filtro, podcast, episodio con reproductor, recarga en una ruta interior y «Not found» funcionan en la URL pública; sin URL de audio `http:` en 4 592 episodios de 30 podcasts.
- **Limitación aceptada por el autor:** Pages sirve `404.html` con código HTTP 404, y Chrome escribe un `Failed to load resource: … 404` en la consola al recargar o abrir un enlace directo en una ruta interior (también en una URL desconocida). La portada y la navegación en cliente tienen la consola limpia. Alternativa descartada: redirección desde `404.html` (más código y un parpadeo).

## Fuera de alcance

- Dominio propio, caché de CDN o cabeceras personalizadas (Pages no las permite).
- Despliegues de previsualización por PR.
- Cambios de funcionalidad de la aplicación. Si la verificación en vivo revelara un fallo en ella, se corrige en una feature aparte o en `008`.
- Revisión final contra los 20 criterios → feature 008.
