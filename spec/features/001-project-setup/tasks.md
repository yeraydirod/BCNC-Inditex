# 001 · project-setup — Tareas

_Checklist derivada de `plan.md`. Cada bloque termina verificado en local antes de pasar al siguiente. Un commit Conventional por bloque (o más, si el bloque lo pide)._

## A. Scaffold y TypeScript

- [ ] Crear `package.json` (`"type": "module"`, `engines` Node 24), `.nvmrc` e `index.html`.
- [ ] Instalar React 19, Vite 8 y `@vitejs/plugin-react`.
- [ ] Instalar TypeScript con alias: `typescript` → `@typescript/typescript6` y `typescript7` → `typescript@7.1.x`.
- [ ] Crear `tsconfig.json` (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, alias `@/*`) y `vite.config.ts` con el mismo alias.
- [ ] Declarar los tipos de los CSS Modules (`src/vite-env.d.ts` o equivalente).
- [ ] Crear `src/app/main.tsx` y `src/app/App.tsx` mínimos.
- [ ] Crear la estructura hexagonal de carpetas (`domain`, `application`, `infrastructure`, `ui`, `shared`) con `.gitkeep` donde esté vacía.
- [ ] Script `typecheck` con `node node_modules/typescript7/bin/tsc --noEmit` y verificar que reporta 7.x.
- [ ] Verificar: `npm run dev` arranca y `npm run typecheck` pasa.

## B. Modos dev y production

- [ ] Scripts `dev`, `build` y `preview`.
- [ ] Comprobar que `dev` sirve las fuentes sin minimizar.
- [ ] Comprobar que `dist/` está concatenado y minimizado.

## C. Estilos y componente de ejemplo

- [ ] Crear `src/shared/ui/styles/tokens.css` (variables CSS) y `reset.css`, e importarlos desde `main.tsx`.
- [ ] Crear `src/shared/ui/Greeting/` (`Greeting.tsx`, `Greeting.module.css`, `Greeting.test.tsx`, `index.ts`) y usarlo en `App`.

## D. Lint y formato

- [ ] Instalar ESLint 9.39 y los plugins del plan (`typescript-eslint`, react-hooks, react-refresh, jsx-a11y, testing-library, boundaries, `globals`).
- [ ] Crear `eslint.config.js` con reglas type-checked, `no-explicit-any` en error y `eslint-disable` solo con descripción.
- [ ] Configurar `eslint-plugin-boundaries`: `domain` no importa de `infrastructure` ni `ui`, y `ui` no importa de `infrastructure`.
- [ ] Test de la regla de capas: una importación prohibida de ejemplo hace fallar el lint (comprobado y descartado después, o como test automático).
- [ ] Instalar Prettier y `eslint-config-prettier`; crear `.prettierrc` y `.prettierignore`.
- [ ] Scripts `lint` (con `--max-warnings 0`), `format` y `format:check`.
- [ ] Verificar: `npm run lint` con 0 errores y 0 avisos, y `format:check` limpio.

## E. Tests

- [ ] Instalar Vitest, `@vitest/coverage-v8`, `jsdom`, RTL, `user-event` y `jest-dom`.
- [ ] Crear `vitest.config.ts` (jsdom, alias, cobertura con umbral del 80 %, excluyendo `main.tsx` y configuración) y `tests/setup.ts`.
- [ ] Test unitario de `Greeting` (render y una interacción con `user-event`).
- [ ] Instalar MSW y crear `tests/msw/{handlers,server}.ts` y `tests/fixtures/`.
- [ ] Test de integración de ejemplo en `tests/integration/` (monta `App` y consume un endpoint falso interceptado).
- [ ] Scripts `test` y `test:coverage`.
- [ ] Verificar: `npm test` y `npm run test:coverage` pasan; bajar artificialmente la cobertura confirma que el umbral hace fallar el comando.

## F. E2E

- [ ] Instalar `@playwright/test` y descargar Chromium.
- [ ] Crear `playwright.config.ts` (proyecto Chrome y `webServer` con build y preview) y `e2e/smoke.spec.ts`.
- [ ] Script `test:e2e`.
- [ ] Verificar: `npm run test:e2e` pasa en local.

## G. CI y gobernanza

- [ ] Instalar `@commitlint/cli` y `@commitlint/config-conventional`; crear `commitlint.config.js`.
- [ ] Crear `.github/workflows/ci.yml` con los jobs `quality`, `test`, `e2e`, `build` y `commitlint` (más la comprobación de que `typescript7` es 7.x).
- [ ] Crear `.github/pull_request_template.md` con enlace al spec y checklist de criterios de aceptación.
- [ ] Escribir el README inicial: requisitos, instalación, modos dev y production, comandos, estructura y nota sobre el alias de TypeScript.
- [ ] Ejecutar en local, de principio a fin: `npm ci`, `format:check`, `lint`, `typecheck`, `test:coverage`, `build` y `test:e2e`.

## H. PR, protección y release

- [ ] Abrir la PR `feature/001-project-setup` → `develop` y comprobar que la CI queda en verde.
- [ ] Comprobar que el template de PR aparece y que commitlint rechaza un commit mal formado (prueba controlada).
- [ ] Una vez existan los checks, proteger `main` y `develop` con `gh api`: PR obligatoria, checks requeridos y sin force-push. Verificar que un push directo es rechazado.
- [ ] Fusionar la PR en `develop` con merge commit (`--no-ff`).
- [ ] Crear `release/0.1.0`, PR a `main`, tag `v0.1.0` y back-merge a `develop`.

## Cierre

- [ ] Verificar la consola del navegador: sin errores ni avisos en `dev` y en `preview`.
- [ ] Validar contra los criterios de aceptación de `spec.md` y marcarlos `[x]`.
- [ ] Mover la feature a "Hecho" en `../../constitution/roadmap.md`.
