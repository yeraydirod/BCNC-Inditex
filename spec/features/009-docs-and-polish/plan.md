# 009 · docs-and-polish — Plan

**Estado:** propuesta revisada (pendiente de aprobación). Respeta `constitution/` y el `spec.md` aprobado.

## Enfoque

Esta feature casi no toca código: es **documentación y verificación**. La regla que la guía es **no escribir nada en el README que no se haya comprobado**: cada cifra se mide con un comando, cada ruta se enlaza a un fichero que existe y cada ejemplo de test se copia de un test real. Por eso el plan separa tres cosas: medir, escribir y comprobar lo escrito.

Todo lo anterior (features 001–008) está terminado y desplegado; la 009 describe el producto tal cual está en `v0.8.0` y lo cierra como `v1.0.0`.

## Dependencias

Ninguna nueva. **Lighthouse queda descartado** (decisión del autor tras analizarlo): no se ejecuta, no se cita ninguna puntuación y el README lo dice como mejora futura. La accesibilidad se defiende con la revisión manual y el test de contraste de la 008.

## Piezas

```
README.md                          reescrito entero (ver estructura)
package.json                       + "build:dev", + repository y homepage
.gitignore / .prettierignore / eslint.config.js   + dist-dev
e2e/journey.spec.ts                recorrido completo con la API simulada
spec/constitution/roadmap.md       009 a «Hecho»; ideas descartadas ya anotadas
AGENTS.md                          al día (comandos, estado, flujo)
.github/pull_request_template.md   revisada
```

### Estructura del README

1. **Qué es** (una frase), enlace a la app desplegada, capturas opcionales no incluidas (no se suben binarios).
2. **Índice.**
3. **Cómo ejecutarlo:** requisitos, instalación, modos `development` y `production` y `build:dev`.
4. **Funcionalidad** por vista y rutas, con la URL de ejemplo de cada una.
5. **Tecnologías** y por qué cada una.
6. **Arquitectura:** diagrama de capas en bloque de texto, regla de dependencias, qué impide el lint y por qué hexagonal.
7. **Patrones y principios:** SOLID con un ejemplo real de cada letra, inyección de dependencias con Context, hooks, funciones puras, _loaders_ de ruta.
8. **División en componentes:** tabla componente → responsabilidad → por qué existe.
9. **Estado y datos:** Context API (qué estados globales y por qué), TanStack Query y la capa de datos.
10. **Caché:** estrategia, claves, vigencia de 24 h, persistencia por consulta y las mejoras medidas.
11. **Estilos:** CSS Modules, variables, responsive, accesibilidad (contraste y foco, ya redactado en la 008).
12. **Seguridad:** el saneado del HTML de las descripciones.
13. **Tests:** pirámide, qué cubre cada nivel y **ejemplos reales** de unitario, integración y E2E; cobertura.
14. **Calidad y flujo de trabajo:** lint, formato, CI, gitflow, Conventional Commits, protección de ramas y método SDD (`spec/`, `AGENTS.md`).
15. **Despliegue** (ya existe, se reubica).
16. **Decisiones de diseño y alternativas descartadas** (tabla).
17. **Limitaciones conocidas** y mejoras futuras (migas de pan, modo oscuro, _prefetch_, SSR).
18. **Los 20 criterios de evaluación:** tabla con la evidencia de cada uno.

## Datos que se miden (y cómo)

Nada de memoria. Cada dato lleva su comando o su fuente:

| Dato                                                     | Cómo se obtiene                                                                       |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Nº de tests por nivel y cobertura                        | `npm run test:coverage` y `npm run test:e2e`                                          |
| Tamaño del JavaScript y CSS (con y sin compresión)       | Salida de `npm run build`                                                             |
| Peso real de las respuestas de iTunes (listado y lookup) | Medido en Chrome con datos reales                                                     |
| Peticiones evitadas por la caché                         | Test de integración existente y una sesión real en Chrome (primera visita y repetida) |
| Enlaces y rutas del README                               | Script puntual (no se versiona) que comprueba que cada ruta citada existe             |
| Ejemplos de test                                         | Copiados de ficheros reales, con su ruta                                              |
| Los 20 criterios                                         | Cada fila enlaza a ficheros, tests o workflows que se han abierto                     |

## Implementación

0. **Dos correcciones surgidas de la revisión del autor** (cambios pequeños y locales, con test primero):
   - **Tabla de episodios:** las cabeceras Fecha y Duración se alinean a la derecha (`EpisodeTable.module.css`) y sus celdas no (la clase `.number` de `EpisodeRow.module.css` es otra, por el ámbito de los CSS Modules), de modo que con títulos cortos no coinciden. Se alinean todas a la izquierda, como el mockup, con un test de regresión.
   - **Cabecera fija:** el indicador de navegación solo se ve si la cabecera está en pantalla. Se mantiene el diseño y el indicador y se hace la cabecera **pegajosa** (`position: sticky; top: 0`, fondo opaco, sin ocupar espacio extra, de modo que el scroll no cambia). Hay que comprobar que no tapa el contenido al desplazar con `useScrollIntoViewOnChange` ni con los anclajes (`scroll-margin-top`) y que sigue bien a 200 % y 400 % de zoom.
1. **Código pequeño:** `build:dev` (y sus ignores), metadatos de `package.json` y el E2E del recorrido completo, con su prueba primero.
2. **Medidas** de la tabla anterior, anotadas en un fichero temporal fuera del repo.
3. **Revisión responsive** de las tres vistas en 320, 375, 768, 1024, 1280 y 1920 px con datos reales sobre el build de producción servido en local; comprobación de desbordes horizontales por script y revisión visual; correcciones pequeñas y locales con su commit (si algo cambia el diseño de una vista, paro y consulto).
4. **Pasada manual de accesibilidad:** teclado en las tres vistas (ya hecho en la 008, se repite en el build final), orden de foco, nombres accesibles y zoom al 200 % y 400 %.
5. **Reescribir el README** con las medidas y los ejemplos reales.
6. **Comprobar lo escrito:** script de enlaces y rutas, lectura final de cada afirmación contra el código, y una última pasada de cada cifra.
7. **Ficheros y metadatos:** `AGENTS.md`, plantilla de PR, constitución y roadmap al día, ficheros sobrantes (`git ls-files`) y `npm audit`.
8. **Verificación completa** con `npm ci` limpio y PR a `develop`.
9. **Release `v1.0.0`:** PR a `main`, tag, despliegue, comprobación en vivo, back-merge y, con tu confirmación, la _GitHub Release_.

## Estrategia de tests

| Nivel  | Qué se prueba                                                                                                                                                                                                      |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| E2E    | `journey.spec.ts`: listado → filtro → podcast → página 2 → episodio → vuelta al podcast por la barra lateral → vuelta al listado por la cabecera, sin recargar el documento y con la consola limpia (API simulada) |
| Manual | Responsive, teclado, zoom y consola en Chrome con iTunes real; no hay tests nuevos porque no hay lógica nueva                                                                                                      |
| Resto  | Los 328 tests y los 23 E2E existentes deben seguir pasando; `build:dev` se comprueba generando el artefacto y mirando que no está minimizado                                                                       |

## Decisiones

- **D1 — Un solo README con índice, en español** (decisión 1 del spec). Los bloques de código y los nombres de rutas, ficheros y funciones van tal cual, en inglés.
- **D2 — Diagrama de capas en texto**, no en Mermaid ni en imagen: se ve igual en cualquier visor y no sube binarios.
- **D3 — La tabla de los 20 criterios** (decisión 2) va al final, con evidencia enlazada y los puntos débiles dichos con claridad (por ejemplo: la consola en Pages al recargar, ausencia de SSR, 200 episodios como máximo).
- **D4 — Ejemplos de test copiados de ficheros reales** y recortados a lo esencial, con su ruta. Si un test cambia después, el ejemplo se desactualiza; por eso la verificación final los cotejan con el código.
- **D5 — `build:dev`** (decisión 3): `vite build --mode development --minify false --outDir dist-dev`. Antes de documentarlo se comprueba qué genera de verdad (el modo `development` puede cambiar `NODE_ENV` y con ello el _build_ de React) y se describe tal cual, sin suponer. La carpeta `dist-dev` se ignora en git, Prettier y ESLint.
- **D6 — `package.json`:** solo `repository` y `homepage`; **no** se añade el nombre ni el correo del autor.
- **D7 — Prefetch descartado** (decisión 4): queda como mejora futura en el README.
- **D8 — Lighthouse: descartado.** No se ejecuta ni se cita; queda en las mejoras futuras del README.
- **D11 — Tabla:** alineación a la izquierda en cabeceras y celdas (fiel al mockup) en vez de a la derecha para números.
- **D12 — Cabecera pegajosa** en lugar de un spinner nuevo, barra de progreso o esqueletos: mantiene el indicador que pide el enunciado y lo hace visible siempre. Se descartan las otras alternativas por cambiar el alcance.
- **D9 — GitHub Release** (decisión 5): se crea solo con tu confirmación en el momento, con notas basadas en el roadmap.
- **D10 — Carpetas de proceso** (decisión 7): `spec/`, `AGENTS.md` y `CLAUDE.md` se quedan y el README las explica en la sección del flujo de trabajo.

## Riesgos

- **Documentar algo que no es cierto.** El mayor riesgo de esta feature. Mitigado con medir, copiar de ficheros reales y la última pasada de verificación.
- **README demasiado largo.** Se compensa con el índice y con secciones cortas y con tablas; si resultara inabarcable se avisa antes de entregarlo.
- **La cabecera pegajosa puede tapar contenido** al desplazarse a un elemento o en pantallas bajas; se comprueba a seis anchos y con zoom, y si ocupa demasiado en móvil se consulta antes de seguir.
- **La revisión responsive puede descubrir un defecto grande.** Solo se arregla lo pequeño y local; lo demás se consulta, según la decisión 8 del spec.
- **Cifras que cambian** (por ejemplo, el peso de las respuestas de iTunes o el número de episodios): se citan con la fecha de medición.
- **`build:dev` con `development`** podría producir un _build_ distinto del esperado (React en modo desarrollo, más pesado). Se documenta lo que ocurre, no lo que uno supone.
