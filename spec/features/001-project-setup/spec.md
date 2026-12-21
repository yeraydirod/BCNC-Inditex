# 001 · project-setup

**Estado:** implementado (pendiente de release v0.1.0)

## Qué hace

Deja el repositorio listo para desarrollar: un proyecto Vite + React + TypeScript estricto que arranca, compila, pasa lint y tests, y tiene CI en GitHub Actions. Aún no hay funcionalidad de producto: solo una pantalla mínima para comprobar que la infraestructura funciona.

Incluye:

- **Scaffold** de Vite, React y TypeScript `strict`, con alias de importación y la estructura hexagonal vacía de `tech-stack.md` (`src/app`, `src/modules/podcasts/{domain,application,infrastructure,ui}`, `src/shared`).
- **Dos modos de ejecución:** `dev` (assets sin minimizar) y `build` de producción (concatenados y minimizados), más `preview` para servir el build.
- **Calidad:** ESLint (flat config, type-checked) y Prettier, con scripts `lint`, `format` y `typecheck`.
- **Tests:** Vitest con React Testing Library (unitarios), MSW y estructura `tests/` para la integración, Playwright para E2E, y cobertura con umbral del 80 %.
- **Estilos base:** tokens en variables CSS (`:root`), un reset mínimo y CSS Modules operativos.
- **CI:** workflow de GitHub Actions con lint, typecheck, tests con cobertura, E2E y build en cada PR.
- **Gobernanza de Git:**
  - Template de PR (`.github/pull_request_template.md`) con el checklist de criterios de aceptación del `spec.md`.
  - Commitlint (Conventional Commits) ejecutado en la CI sobre los commits de la PR, sin hooks locales.
  - Protección de `main` y `develop`: solo por PR, con los checks de la CI obligatorios y merge sin force-push. Se aplica con `gh` **después** del primer run de la CI, porque los checks tienen que existir para poder exigirse.
- **Documentación:** README inicial con cómo ejecutar los dos modos y los comandos, y `.nvmrc` con Node 24.

## Por qué

Todas las features siguientes dependen de esta base. Si la calidad (lint, tipos, tests, CI) existe desde el primer commit, cada feature posterior se valida igual y el historial de Git muestra el rigor desde el principio (criterios 3, 7, 8, 10, 12 y 16 de la guía).

## Criterios de aceptación

- [x] `npm ci && npm run dev` arranca el servidor y muestra la pantalla mínima sin errores ni avisos en la consola.
- [x] `npm run build` genera `dist/` con assets minimizados, y `npm run preview` lo sirve. En `dev` los assets no están minimizados.
- [x] TypeScript está en `strict` (con `noUncheckedIndexedAccess` y `exactOptionalPropertyTypes`) y `npm run typecheck` pasa.
- [x] `npm run lint` termina con **0 errores y 0 avisos**, y `npm run format` deja el repo formateado.
- [x] Existe un test unitario de ejemplo (Vitest y RTL) y uno de integración (con MSW) que pasan con `npm test`.
- [x] `npm run test:coverage` aplica el umbral del 80 % y falla si no se cumple.
- [x] `npm run test:e2e` ejecuta un smoke test de Playwright en Chrome.
- [x] Los CSS Modules y las variables CSS funcionan y están cubiertos por el componente de ejemplo.
- [x] La estructura de carpetas hexagonal existe, y una regla de lint impide que `domain` importe de `infrastructure` o `ui` (y que `ui` importe de `infrastructure`).
- [x] El workflow de CI se ejecuta en la PR de esta feature y queda en verde.
- [x] La CI falla si algún commit de la PR no cumple Conventional Commits (commitlint).
- [x] Existe el template de PR y aparece al abrir una PR.
- [x] `main` y `develop` están protegidas: no se puede hacer push directo y la PR exige la CI en verde.
- [x] El README explica cómo ejecutar los modos dev y production.
- [ ] Esta feature se cierra con la release `v0.1.0` (tag en `main`).

## Fuera de alcance

- Router, cabecera e indicador de navegación → feature 002.
- Dominio, adaptador de iTunes, caché y SWR → feature 003.
- Cualquier componente de producto (tarjetas, filtro, tablas…) → features 004-006.
- Despliegue en GitHub Pages → feature 007.
- README completo (arquitectura, decisiones, caché) → feature 008.
- Husky y lint-staged: se descartan, la CI es la puerta de calidad.
- Templates de issues (solo se añade el de PR).
