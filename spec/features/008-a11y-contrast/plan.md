# 008 · a11y-contrast — Plan

**Estado:** propuesta (pendiente de aprobación). Respeta `constitution/` y el `spec.md` aprobado.

## Enfoque

Primero el **test que mide**, que falla con los valores actuales; después el cambio de tokens que lo pone en verde; por último la auditoría del foco con el teclado y la comparación visual contra el mockup. Es un cambio de tokens de CSS más una herramienta de prueba; no se toca la lógica ni la estructura de ningún componente.

## Dependencias

Ninguna nueva. El cálculo de contraste es la fórmula de WCAG (luminancia relativa) en una función pura de unas veinte líneas.

## Piezas

```
tests/utils/contrast.ts            contrastRatio(a, b) y readTokens(css): funciones puras, con su propio test
tests/utils/contrast.test.ts       casos de referencia de WCAG (blanco/negro = 21:1, mismo color = 1:1, …)
tests/a11y/tokens-contrast.test.ts los pares de color realmente usados, medidos sobre tokens.css
src/shared/ui/styles/tokens.css    --color-text-muted, --color-primary, + --color-border-strong
FilterInput.module.css             borde del campo con el token nuevo
```

| Pieza                  | Responsabilidad única                                                        |
| ---------------------- | ---------------------------------------------------------------------------- |
| `contrastRatio`        | Razón de contraste WCAG entre dos colores hexadecimales                      |
| `readTokens`           | Leer los `--nombre: #hex;` de un CSS de tokens                               |
| `tokens-contrast.test` | Verificar que cada par de color usado cumple su mínimo (4,5:1 texto, 3:1 UI) |
| Tokens                 | Única fuente de los colores: el cambio se propaga a todos los componentes    |

## Pares que se miden

Sacados del CSS de los componentes, no de memoria:

| Par (primer plano sobre fondo)                          | Dónde se usa                                                                      | Mínimo |
| ------------------------------------------------------- | --------------------------------------------------------------------------------- | ------ |
| `text` sobre `background`, `surface` y `row-alt`        | Texto general, tarjetas, filas rayadas                                            | 4,5    |
| `text-muted` sobre `background`, `surface` y `row-alt`  | Autor de la tarjeta, nota de episodios, páginas deshabilitadas, mensajes de error | 4,5    |
| `primary` sobre `background`, `surface` y `row-alt`     | Enlaces (cabecera, filas, paginación), títulos de las páginas de error            | 4,5    |
| `primary-dark` sobre `background`, `surface`, `row-alt` | Enlaces al pasar el ratón                                                         | 4,5    |
| `surface` sobre `primary` y sobre `primary-dark`        | Insignia de resultados, página actual, botón `GO HOME`                            | 4,5    |
| `border-strong` sobre `surface`                         | Borde del campo de filtro (componente de formulario)                              | 3      |
| `primary` sobre `surface`                               | Borde y anillo del campo de filtro al enfocarlo                                   | 3      |

Un segundo test lee los CSS de los componentes y comprueba que **todo token usado como `color:` está cubierto por algún par**: si alguien usa otro color de texto sin comprobarlo, el test falla.

## Implementación

Cada pieza: test (rojo) → implementación (verde).

1. **Herramienta:** `contrastRatio` y `readTokens` con sus tests de referencia.
2. **Test de pares y de cobertura:** debe **fallar** con los tokens actuales, en los pares que ya sabemos que no cumplen. Se confirma que falla por la razón correcta antes de seguir.
3. **Tokens:** `--color-text-muted: #6e6e6e`, `--color-primary: #2e72ab` y nuevo `--color-border-strong: #8a8a8a`, usado en el borde del campo de filtro. El test pasa.
4. **Foco con el teclado:** recorrido de las tres vistas solo con Tab en Chrome (cabecera, tarjetas, filtro, enlaces de la tabla, paginación, barra lateral, reproductor) con datos reales; se corrige solo lo que no muestre un anillo visible de 3:1.
5. **Comparación visual** antes y después en las tres vistas (mismo tamaño y datos) para confirmar que no se nota un rediseño; se revisa también el indicador de navegación, que usa el azul.
6. **Verificación completa** y documentación (nota en el README, casillas de las tareas y del spec).
7. **PR, merge y release `v0.8.0`**, con comprobación en la URL desplegada.

## Estrategia de tests

| Nivel    | Qué se prueba                                                                                                                             |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Unitario | `contrastRatio` con valores de referencia de WCAG; `readTokens`; cada par de la tabla; cobertura de los tokens usados como color de texto |
| Manual   | Recorrido con teclado y comparación visual en Chrome con datos reales de iTunes                                                           |
| Resto    | Los 311 tests y los 23 E2E existentes deben seguir pasando sin cambios (no dependen de colores)                                           |

## Decisiones

- **D1 — Los tests miden los valores reales de `tokens.css`**, no copias: si alguien cambia un token a un valor que no cumple, falla. Es la razón de leer el CSS en vez de escribir los colores en el test.
- **D2 — Dónde vive.** Las utilidades en `tests/utils/` y el test en `tests/a11y/`, junto a los de arquitectura (`tests/architecture/`): son comprobaciones transversales, no de un componente.
- **D3 — Token nuevo `--color-border-strong`**, en vez de oscurecer `--color-border`: los bordes decorativos (tarjetas, tablas) no cambian y el campo de formulario tiene un token con nombre propio que explica su razón de ser.
- **D4 — `--color-primary-light` no se toca.** Solo se usa en el degradado y el resplandor del indicador y en el halo de foco del campo; el borde de ese campo pasa al azul principal al enfocarlo, que cumple 3:1.
- **D5 — Foco guiado por auditoría** (decisión del spec): sin una regla global nueva salvo que algo falle.

## Riesgos

- **Hover poco distinguible.** Con el nuevo `primary` (`#2e72ab`), `primary-dark` (`#286090`) queda más cerca y el cambio al pasar el ratón podría notarse menos. Se comprueba visualmente; si no se distingue, se oscurece un poco `primary-dark` (solo ese token) y se avisa en el resumen.
- **Cambio visible en el campo de filtro.** Su borde pasa de casi invisible a gris medio. Es el único cambio perceptible y es lo que exige el criterio 1.4.11 (decisión ya aprobada).
- **El indicador de navegación usa el azul** en un degradado: se comprueba que no pierde presencia.
- **Cobertura de pares incompleta.** Mitigada con el test que escanea los CSS de los componentes buscando tokens de color de texto no cubiertos.
- **Cifras de contraste:** los valores del spec se calcularon con la misma fórmula; los tests las confirman con los tokens reales.
