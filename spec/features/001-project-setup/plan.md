# 001 · project-setup — Plan

**Estado:** propuesta (pendiente de aprobación). Las versiones se consultaron en npm el 2026-12-21.

## Enfoque

Montar la base en capas, y verificar cada capa antes de añadir la siguiente: primero el scaffold y la compilación, luego la calidad (tipos, lint, formato), después los tests, y al final la CI y la gobernanza de Git. Así, cuando llegue la CI, cada comando que ejecute ya funciona en local.

La app se queda en una pantalla mínima (`App`) con un componente de ejemplo pequeño, solo para probar que React, los CSS Modules, las variables CSS y los tests funcionan. Todo ello se sustituye en la feature 002.

## Dependencias propuestas

| Paquete | Versión | Uso |
|---|---|---|
| `vite` + `@vitejs/plugin-react` | 8.4.x / 6.3.x | bundler y dev server |
| `react`, `react-dom` | 19.3.x | UI |
| `typescript` | **6.0.3** (ver decisión D1) | tipado |
| `eslint` + `@eslint/js` | **9.39.x** (ver D2) | linter |
| `typescript-eslint` | 8.76.x | reglas type-checked |
| `eslint-plugin-react-hooks`, `-react-refresh`, `-jsx-a11y`, `-testing-library` | 7.1 / 0.5 / 6.10 / 7.16 | reglas de React, a11y y tests |
| `eslint-plugin-boundaries` | 7.4.x | regla de dependencias entre capas hexagonales |
| `globals`, `prettier`, `eslint-config-prettier` | 17 / 3.10 / última | formato sin conflictos con ESLint |
| `vitest`, `@vitest/coverage-v8`, `jsdom` | 5.1.x / 5.1.x / 31 | tests y cobertura |
| `@testing-library/react`, `user-event`, `jest-dom` | 16.3 / 14.6 / 8.0 | tests unitarios |
| `msw` | 3.0.x | mock HTTP en integración |
| `@playwright/test` | 1.66.x | E2E |
| `@commitlint/cli`, `@commitlint/config-conventional` | 21.3.x | validación de commits en CI |

`react-router`, `swr` y `dompurify` **no** se instalan aquí: llegan con las features 002, 003 y 006.

## Implementación

Todos los pasos se hacen en `feature/001-project-setup`, con commits Conventional.

1. **Scaffold**: `package.json`, `index.html`, `vite.config.ts`, `src/app/main.tsx` y `App.tsx`, `.nvmrc` (Node 24) y `engines`.
2. **TypeScript**: `tsconfig.json` con `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` y alias `@/*` → `src/*` (también en Vite y Vitest). Declaración de tipos para los CSS Modules.
3. **Estructura hexagonal**: carpetas de `tech-stack.md` con un `.gitkeep` donde estén vacías.
4. **Modos dev y production**:
   - `dev` con servidor de desarrollo, sin minimizar.
   - `build` con minificación activada y `preview` para servir `dist/`.
   - Se comprueba que `dev` sirve fuentes sin minimizar y que `dist/` está minimizado.
5. **Estilos base**: `src/shared/ui/styles/tokens.css` (variables CSS: colores, espaciado, tipografía, sombras) y `reset.css`, importados desde `main.tsx`.
6. **Componente de ejemplo**: `src/shared/ui/Greeting/` con `Greeting.tsx`, `Greeting.module.css`, `Greeting.test.tsx` e `index.ts`. Es la plantilla del patrón "un componente por carpeta".
7. **ESLint (flat config)**:
   - `eslint.config.js` con reglas type-checked, react-hooks, react-refresh, jsx-a11y y testing-library solo en los tests.
   - `no-explicit-any` en error, y `eslint-disable` solo con descripción.
   - `eslint-plugin-boundaries` con las capas `domain` / `application` / `infrastructure` / `ui` / `app` / `shared`. Se prohíbe que `domain` importe de `infrastructure` o `ui`, y que `ui` importe de `infrastructure`.
   - `--max-warnings 0`.
8. **Prettier**: `.prettierrc` y `.prettierignore`; scripts `format` y `format:check`.
9. **Vitest**: `vitest.config.ts` con jsdom, `tests/setup.ts` (jest-dom y arranque del servidor MSW) y cobertura v8 con umbral del 80 %. El test unitario de `Greeting` demuestra RTL y `user-event`.
10. **MSW e integración**: `tests/msw/{handlers,server}.ts`, `tests/fixtures/` y un test de ejemplo en `tests/integration/` que monta `App` y pide un endpoint falso interceptado por MSW. Al ser ejemplo, se sustituye con las features 003 y 004.
11. **Playwright**: `playwright.config.ts` con el proyecto Chrome y un `webServer` que arranca `build` y `preview`, y `e2e/smoke.spec.ts`.
12. **Scripts de `package.json`**: `dev`, `build`, `preview`, `typecheck`, `lint`, `format`, `format:check`, `test`, `test:coverage`, `test:e2e`.
13. **CI** (`.github/workflows/ci.yml`), en `pull_request` y en `push` a `develop` y `main`:
    - job `quality`: `npm ci`, `format:check`, `lint`, `typecheck`;
    - job `test`: `test:coverage`;
    - job `e2e`: instala Chromium y ejecuta `test:e2e`;
    - job `build`: `npm run build`;
    - job `commitlint`: valida los commits de la PR con `commitlint.config.js`.
14. **Template de PR**: `.github/pull_request_template.md` con descripción, enlace al spec y checklist de criterios de aceptación, tests y consola limpia.
15. **README inicial**: requisitos, instalación, los dos modos, comandos y estructura. El resto llega en la 008.
16. **Abrir la PR** a `develop` y comprobar que la CI se ejecuta en verde.
17. **Protección de ramas** con `gh api` sobre `main` y `develop`, una vez que los checks existen: PR obligatoria, checks `quality`, `test`, `e2e`, `build` y `commitlint` requeridos y sin force-push.
18. **Release** `release/0.1.0` → `main`, tag `v0.1.0` y back-merge a `develop`.

## Decisiones

- **D1 — TypeScript 6.0.3 en lugar de la 7.1.2 más reciente (necesita tu aprobación).**
  - `typescript-eslint` declara soporte solo hasta `<6.1.0`, así que con TS 7 no funcionaría el lint type-checked, que es el que da valor al criterio 3.
  - Alternativa descartada: TS 7 sin reglas type-checked, que bajaría la calidad del lint.
  - Se revisa al llegar la 008, por si `typescript-eslint` ya soporta TS 7.
- **D2 — ESLint 9.39 en lugar del 10 (necesita tu aprobación).**
  - `eslint-plugin-jsx-a11y` declara compatibilidad solo hasta ESLint 9. Con ESLint 10, `npm ci` fallaría por peer dependencies o exigiría `--legacy-peer-deps`, lo que un evaluador no debería tener que hacer.
  - Alternativa descartada: ESLint 10 sin jsx-a11y, que perdería las reglas de accesibilidad.
- **`eslint-plugin-boundaries` para hacer cumplir la arquitectura.** Es la alternativa a revisar las importaciones a mano; el riesgo es la curva de configuración, y se compensa con un test de lint que comprueba que una importación prohibida falla.
- **E2E contra el build de producción** (`preview`), no contra `dev`, porque es lo que se despliega y detecta errores propios de la minificación.
- **Cuatro jobs de CI en paralelo.** Dan una señal más clara en las PR (qué falló) que un único job largo, y son los checks que se exigen en la protección de ramas.
- **Alias `@/`** en lugar de rutas relativas largas, por legibilidad (criterio 2).

## Riesgos

- **Los nombres de los checks de la protección de ramas tienen que coincidir con los de la CI.** Se configuran solo tras el primer run y se verifican con `gh api`.
- **La protección de ramas puede bloquearme a mí.** Se aplica en el paso 17, cuando ya no necesito pushear directamente; las releases posteriores también pasan por PR.
- **Playwright necesita descargar Chromium** (~150 MB). En CI se cachea y en local es un `npx playwright install chromium` único, documentado en el README.
- **Versiones muy recientes** (Vite 8, Vitest 5, MSW 3). Se fijan con `package-lock.json` y se verifica que `npm ci`, `build` y `test` pasan antes de cada commit.
- **Umbral de cobertura del 80 % con muy poco código.** Al principio el código es casi todo ejemplo; se excluyen de la cobertura `main.tsx` y los archivos de configuración para que el umbral siga siendo significativo.
