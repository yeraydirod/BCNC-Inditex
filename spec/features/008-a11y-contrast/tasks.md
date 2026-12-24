# 008 · a11y-contrast — Tareas

_Checklist derivada de `plan.md`. En cada pieza: test primero (rojo), implementación (verde) y, al cerrar el bloque, `lint`, `typecheck` y `test` en verde. Un commit Conventional por bloque._

## A. Herramienta de contraste y test que mide

- [x] Tests de `contrastRatio` con valores de referencia de WCAG (blanco/negro = 21:1, mismo color = 1:1, simetría) y de `readTokens` (lee `--nombre: #hex;`, ignora comentarios y valores que no son colores).
- [x] Implementar `tests/utils/contrast.ts` (`contrastRatio`, `readTokens`).
- [x] Test `tests/a11y/tokens-contrast.test.ts` con los pares del plan; **comprobar que falla** con los tokens actuales y por la razón correcta (muted, primary sobre fila rayada y borde del campo).
- [x] Test de cobertura: todo token usado como `color:` en los CSS de los componentes está cubierto por algún par.
- [x] Verificar: `lint` y `typecheck` pasan; los tests nuevos fallan solo donde se espera.

## B. Tokens y campo de filtro

- [ ] Ajustar `--color-text-muted` (`#6e6e6e`) y `--color-primary` (`#2e72ab`) en `tokens.css`.
- [ ] Añadir `--color-border-strong` (`#8a8a8a`) y usarlo en el borde del campo de filtro (`FilterInput.module.css`).
- [ ] Verificar: el test de contraste pasa y la suite completa sigue en verde.

## C. Foco con el teclado y comparación visual

- [ ] Recorrer con Tab las tres vistas en Chrome con datos reales (cabecera, tarjetas, filtro, enlaces de la tabla, paginación, barra lateral, reproductor) y anotar qué elementos no muestran un anillo de foco visible de 3:1.
- [ ] Corregir solo lo que falle (si no falla nada, dejarlo anotado).
- [ ] Comparar antes y después en las tres vistas (mismo tamaño y datos), incluidos el indicador de navegación, el hover de enlaces y botones y el borde del campo; ajustar `--color-primary-dark` solo si el hover no se distingue.
- [ ] Verificar: `lint`, `typecheck`, `test` y `test:e2e` pasan.

## D. Documentación

- [ ] Nota en el README (sección de estilos o calidad): contrastes medidos, tokens y test que los protege.
- [ ] Marcar los criterios de `spec.md` y pasar su estado a «implementado».

## E. Cierre y release

- [ ] `npm ci` limpio y `format:check`, `lint`, `typecheck`, `test:coverage`, `build` y `test:e2e` en verde.
- [ ] PR a `develop`, CI en verde y merge con `--no-ff`.
- [ ] Release `release/0.8.0` → `main`, tag `v0.8.0`, back-merge a `develop` y borrar ramas.
- [ ] Comprobar el despliegue desde `main` y la URL pública (colores, foco, consola).
- [ ] Mover la feature a «Hecho» en `../../constitution/roadmap.md`.
