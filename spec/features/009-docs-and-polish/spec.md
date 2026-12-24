# 009 · docs-and-polish

**Estado:** implementado ✅ (v1.0.0). Pasa de la 008 a la **009**: antes se hace `008 · a11y-contrast` (arreglos de contraste), para que el README describa el producto terminado.

## Qué hace

Cierra la entrega (`v1.0.0`). No añade vistas ni cambia el comportamiento de la aplicación: el objetivo es que el repositorio **se entienda y se pueda evaluar** con los 20 criterios de la guía delante.

- **README final, reescrito como un único documento coherente.** Hoy el README creció feature a feature: su cabecera todavía dice «en desarrollo (`v0.3.0`)… las vistas son placeholders» y las secciones están organizadas por feature, no por lo que el evaluador busca. Se reorganiza para responder a los criterios 1, 4, 9, 11, 14 y 16 de forma directa:
  - Qué es, cómo se instala y se ejecuta (modos development y production) y la URL desplegada.
  - **Tecnologías** y por qué cada una.
  - **Arquitectura** hexagonal por módulos, con un diagrama de capas, la regla de dependencias (que el lint hace cumplir) y por qué se eligió.
  - **Patrones y principios** (SOLID, inyección de dependencias con Context, hooks personalizados, funciones puras) con ejemplos reales del código.
  - **División en componentes:** qué componentes hay, qué responsabilidad tiene cada uno y por qué se dividió así.
  - **Estrategia de caché** y qué mejoras consigue (con cifras: peticiones evitadas, tamaño de la caché).
  - **Estilos:** CSS Modules, variables CSS y diseño responsive.
  - **Estrategia de tests** con ejemplos reales de cada nivel (unitario, integración, E2E).
  - **Calidad y flujo de trabajo:** lint y formato, CI, gitflow, Conventional Commits y protección de ramas.
  - **Decisiones de diseño** con sus alternativas descartadas (criterio 1: «se valora altamente»).
  - **Limitaciones conocidas** dichas con claridad (404 de consola en Pages, 200 episodios máximo, sin SSR).
  - **Tabla de los 20 criterios** con dónde se cumple cada uno, para que el evaluador lo compruebe sin buscar.
- **Revisión responsive** de las tres vistas en anchos reales (320, 375, 768, 1024, 1280 y 1920 px) con datos reales de iTunes; se corrige lo que falle si es pequeño y se consulta si no lo es.
- **Consola limpia y flujo completo** en Chrome sobre la URL desplegada, y un E2E del recorrido completo (listado → filtro → podcast → página 2 → episodio → vuelta).
- **Revisión final de calidad:** cobertura, lint sin avisos, dependencias (`npm audit`), ficheros sobrantes y metadatos del repositorio (`package.json`, plantilla de PR, `AGENTS.md`).
- **Cierre administrativo:** versión `1.0.0`, roadmap final y release.

## Por qué

El enunciado dice que el README es la primera cosa que se mira y que se valora «altamente» la explicación de las decisiones de diseño. Todo el código está hecho y probado; lo que queda es hacerlo **legible para quien evalúa**, con las decisiones ya tomadas (y sus alternativas) puestas por escrito. Los demás puntos son comprobaciones finales para no entregar con algo roto.

## Estado actual (auditoría previa a este spec)

- **Código y calidad:** `lint` con 0 avisos, `npm audit` con 0 vulnerabilidades, 311 tests con 100 % de líneas y 99,33 % de ramas, 23 E2E, CI con 5 comprobaciones obligatorias y **ramas `main` y `develop` protegidas** (sin pushes directos, `enforce_admins` activo).
- **Desplegado:** `https://yeraydirod.github.io/BCNC-Inditex/` (v0.7.0), con la limitación aceptada del 404 en consola al recargar en una ruta interior.
- **Pendiente:** el README desactualizado y sin las explicaciones que piden los criterios 1, 9 y 14 de forma ordenada; el backlog (`build:dev`, _prefetch_); la revisión responsive y final.
- **A comprobar:** el aviso de ESLint 9 que arrastrábamos desde la 001 no aparece ahora al ejecutar `npm run lint`; se verifica en la CI.

## Criterios de aceptación

- [x] El README no contiene información obsoleta (versión, «placeholders») y sigue la estructura descrita arriba.
- [x] Explica tecnologías, arquitectura (con diagrama y regla de dependencias), patrones, división en componentes, caché con sus mejoras, estrategia de tests con ejemplos reales, decisiones con alternativas y limitaciones.
- [x] Incluye la tabla de los 20 criterios con el lugar exacto donde se cumple cada uno, y todo lo que afirma se ha comprobado (nada de cifras o rutas inventadas).
- [x] Las tres vistas se ven bien y sin desbordes horizontales en 320, 375, 768, 1024, 1280 y 1920 px con datos reales; lo que se corrige tiene su test o su comprobación.
- [x] Consola limpia en `dev`, en `preview` y en la URL desplegada (salvo la limitación documentada del 404 al recargar en Pages).
- [x] Hay un E2E del recorrido completo.
- [x] `format:check`, `lint` (0 avisos), `typecheck`, `test:coverage` (umbral del 80 %), `build`, `test:e2e` y `npm audit` en verde, y la CI de la PR en verde.
- [x] `package.json`, `AGENTS.md`, la plantilla de PR y la constitución están al día.
- [x] Esta feature se cierra con la release `v1.0.0` (tag en `main`) desplegada y comprobada en vivo.

## Decisiones abiertas (a cerrar con el autor antes del plan)

1. **Estructura del README.** Recomiendo **un solo README largo y ordenado, con índice**, en español (la decisión de idioma de la constitución). La alternativa es un README corto que enlace a documentos en `docs/` (arquitectura, caché, tests): queda más limpio, pero el criterio pide «un buen readme» y un evaluador que no abre los enlaces se pierde las decisiones.
2. **Tabla de los 20 criterios en el README.** Recomiendo incluirla: ayuda a evaluar sin buscar. El riesgo es que suene a autoevaluación; se mitiga enlazando a evidencias comprobables (ficheros, tests, workflow) y reconociendo los puntos débiles.
3. **Backlog: `build:dev`.** El criterio 16 pide un modo desarrollo con assets sin minimizar. `npm run dev` ya los sirve sin minimizar (módulos ES sin empaquetar), pero un evaluador podría esperar un _artefacto_ sin minimizar. Recomiendo añadir `npm run build:dev` (mismo build con `--mode development --minify false`, a su propia carpeta) y documentarlo: cuesta poco y cierra la duda. Alternativa: explicar en el README que el dev server cumple el criterio y no añadir nada.
4. **Backlog: _prefetch_ al pasar el ratón por una tarjeta.** Recomiendo **no hacerlo**: es una funcionalidad nueva (el enunciado pide «exactamente lo que se pide» y se puede extender sin comprometer lo principal), añade peticiones que el evaluador podría ver como ruido en la pestaña de red y no mejora ningún criterio. Se queda como idea futura en el README.
5. **GitHub Release de `v1.0.0`.** Además del tag, recomiendo publicar una _GitHub Release_ con notas (resumen de las 8 features). Es contenido público del repositorio, así que te pediré confirmación en el momento. Alternativa: solo el tag.
6. **Auditoría de accesibilidad y rendimiento (Lighthouse).** Recomiendo una pasada **manual** en Chrome con datos reales (teclado, foco visible, contraste, lector de pantalla) y, **solo si puedo ejecutarlo de verdad**, citar las puntuaciones medidas; no se escribirá ninguna cifra que no se haya obtenido. Alternativa: no incluir Lighthouse.
7. **Qué se entrega en el repositorio.** Hay carpetas de proceso: `spec/` (SDD), `AGENTS.md` y `CLAUDE.md`. Recomiendo **dejarlas** y explicarlas en el README como parte del método de trabajo (evidencia de criterios 1, 2, 7). Alternativa: moverlas fuera del repo, a costa de perder la trazabilidad del proceso.
8. **Alcance de los arreglos de la revisión responsive.** Recomiendo corregir en esta feature solo lo pequeño y local (CSS, un `min-width`, un salto de línea); si apareciera algo que cambie el diseño de una vista, se para y se consulta.

## Fuera de alcance

- Migas de pan para volver al listado y modo oscuro: valorados y descartados por ahora (quedan en el _backlog_ del roadmap).
- Nuevas funcionalidades (ordenación, favoritos, _prefetch_, SSR) y cambios de diseño.
- Cambiar de hosting o la redirección del `404.html` (decisión ya tomada: aceptar y documentar).
- Reescribir historia de git o limpiar commits ya publicados.
