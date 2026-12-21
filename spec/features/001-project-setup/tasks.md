# 001 · project-setup — Tareas

_Checklist derivada de `plan.md`. Cada bloque termina verificado en local antes de pasar al siguiente. Un commit Conventional por bloque (o más, si el bloque lo pide)._

## A. Scaffold y TypeScript

- [x] Crear `package.json` (`"type": "module"`, `engines` Node 24), `.nvmrc` e `index.html`.
- [x] Instalar React 19, Vite 8 y `@vitejs/plugin-react`.
- [x] Instalar TypeScript con alias: `typescript` → `@typescript/typescript6` y `typescript7` → `typescript@7.1.x`.
- [x] Crear `tsconfig.json` (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, alias `@/*`) y `vite.config.ts` con el mismo alias.
- [x] Declarar los tipos de los CSS Modules (`src/vite-env.d.ts` o equivalente).
- [x] Crear `src/app/main.tsx` y `src/app/App.tsx` mínimos.
- [x] Crear la estructura hexagonal de carpetas (`domain`, `application`, `infrastructure`, `ui`, `shared`) con `.gitkeep` donde esté vacía.
- [x] Script `typecheck` con `node node_modules/typescript7/bin/tsc --noEmit` y verificar que reporta 7.x.
- [x] Verificar: `npm run dev` arranca y `npm run typecheck` pasa.

## B. Modos dev y production

- [x] Scripts `dev`, `build` y `preview`.
- [x] Comprobar que `dev` sirve las fuentes sin minimizar.
- [x] Comprobar que `dist/` está concatenado y minimizado.

## C. Estilos y componente de ejemplo

- [x] Crear `src/shared/ui/styles/tokens.css` (variables CSS) y `reset.css`, e importarlos desde `main.tsx`.
- [x] Crear `src/shared/ui/Greeting/` (`Greeting.tsx`, `Greeting.module.css`, `Greeting.test.tsx`, `index.ts`) y usarlo en `App`.

## D. Lint y formato

- [x] Instalar ESLint 9.39 y los plugins del plan (`typescript-eslint`, react-hooks, react-refresh, jsx-a11y, testing-library, boundaries, `globals`).
- [x] Crear `eslint.config.js` con reglas type-checked, `no-explicit-any` en error y `eslint-disable` solo con descripción.
- [x] Configurar `eslint-plugin-boundaries`: `domain` no importa de `infrastructure` ni `ui`, y `ui` no importa de `infrastructure`.
- [x] Test de la regla de capas: una importación prohibida de ejemplo hace fallar el lint (comprobado y descartado después, o como test automático).
- [x] Instalar Prettier y `eslint-config-prettier`; crear `.prettierrc` y `.prettierignore`.
- [x] Scripts `lint` (con `--max-warnings 0`), `format` y `format:check`.
- [x] Verificar: `npm run lint` con 0 errores y 0 avisos, y `format:check` limpio.

## E. Tests

- [x] Instalar Vitest, `@vitest/coverage-v8`, `jsdom`, RTL, `user-event` y `jest-dom`.
- [x] Crear `vitest.config.ts` (jsdom, alias, cobertura con umbral del 80 %, excluyendo `main.tsx` y configuración) y `tests/setup.ts`.
- [x] Test unitario de `Greeting` (render y una interacción con `user-event`).
- [x] Instalar MSW y crear `tests/msw/{handlers,server}.ts` y `tests/fixtures/`.
- [x] Test de integración de ejemplo en `tests/integration/` (monta `App` y consume un endpoint falso interceptado).
- [x] Scripts `test` y `test:coverage`.
- [x] Verificar: `npm test` y `npm run test:coverage` pasan; bajar artificialmente la cobertura confirma que el umbral hace fallar el comando.

## F. E2E

- [x] Instalar `@playwright/test` y descargar Chromium.
- [x] Crear `playwright.config.ts` (proyecto Chrome y `webServer` con build y preview) y `e2e/smoke.spec.ts`.
- [x] Script `test:e2e`.
- [x] Verificar: `npm run test:e2e` pasa en local.

## G. CI y gobernanza

- [x] Instalar `@commitlint/cli` y `@commitlint/config-conventional`; crear `commitlint.config.js`.
- [x] Crear `.github/workflows/ci.yml` con los jobs `quality`, `test`, `e2e`, `build` y `commitlint` (más la comprobación de que `typescript7` es 7.x).
- [x] Crear `.github/pull_request_template.md` con enlace al spec y checklist de criterios de aceptación.
- [x] Escribir el README inicial: requisitos, instalación, modos dev y production, comandos, estructura y nota sobre el alias de TypeScript.
- [x] Ejecutar en local, de principio a fin: `npm ci`, `format:check`, `lint`, `typecheck`, `test:coverage`, `build` y `test:e2e`.

## H. PR, protección y release

- [x] Abrir la PR `feature/001-project-setup` → `develop` y comprobar que la CI queda en verde.
- [x] Comprobar que el template de PR aparece y que commitlint rechaza un commit mal formado (prueba controlada).
- [x] Una vez existan los checks, proteger `main` y `develop` con `gh api`: PR obligatoria, checks requeridos y sin force-push. Verificar que un push directo es rechazado.
- [ ] Fusionar la PR en `develop` con merge commit (`--no-ff`).
- [ ] Crear `release/0.1.0`, PR a `main`, tag `v0.1.0` y back-merge a `develop`.

## Cierre

- [x] Verificar la consola del navegador: sin errores ni avisos en `dev` y en `preview`.
- [x] Validar contra los criterios de aceptación de `spec.md` y marcarlos `[x]`.
- [x] Mover la feature a "Hecho" en `../../constitution/roadmap.md`.
