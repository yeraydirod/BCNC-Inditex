# 008 · a11y-contrast

**Estado:** propuesta (pendiente de aprobación)

## Qué hace

Corrige los **contrastes de color que hoy no cumplen WCAG 2.2 nivel AA** y añade un test que impide que vuelvan a romperse. No cambia el diseño de forma apreciable: los ajustes son de unos pocos puntos de luminosidad en los tokens de `tokens.css`.

Medido con las fórmulas de WCAG sobre los valores actuales:

| Combinación                                      | Contraste | Mínimo AA | Estado         |
| ------------------------------------------------ | --------- | --------- | -------------- |
| Texto atenuado `#777777` sobre blanco            | 4,48:1    | 4,5       | **no cumple**  |
| Texto atenuado sobre la fila rayada (`#f9f9f9`)  | 4,25:1    | 4,5       | **no cumple**  |
| Enlace azul `#337ab7` sobre la fila rayada       | 4,33:1    | 4,5       | **no cumple**  |
| Enlace azul sobre blanco                         | 4,56:1    | 4,5       | cumple (justo) |
| Texto `#333333` sobre blanco                     | 12,63:1   | 4,5       | cumple         |
| Borde del campo de filtro `#e7e7e7` sobre blanco | 1,24:1    | 3 (UI)    | **no cumple**  |

- **Tokens de color:** se oscurece `--color-text-muted` y `--color-primary` lo justo para pasar con margen en las dos superficies (blanco y fila rayada). Al ser tokens, el cambio se propaga a todos los componentes sin tocarlos.
- **Borde del campo de filtro:** un componente de formulario necesita un límite visible de al menos 3:1 (criterio 1.4.11). Se oscurece **solo** el del campo; los bordes de las tarjetas y las tablas son decorativos y se quedan como están.
- **Foco con el teclado:** se recorren las tres vistas solo con el teclado en Chrome y se comprueba que cada elemento enfocable (enlaces, paginación, campo de filtro, reproductor) muestra un anillo de foco visible de al menos 3:1; se corrige solo lo que falle.
- **Test de contraste:** un test unitario lee `tokens.css`, calcula las razones de contraste de los pares de color realmente usados por los componentes y falla si alguno baja del mínimo. Así el cumplimiento queda documentado en código y protegido frente a cambios futuros.

## Por qué

Es el cambio de accesibilidad con mejor relación esfuerzo/beneficio: lo que hoy falla es texto pequeño de apoyo (autor de cada tarjeta, números de página, descripciones) y los enlaces de las filas rayadas, es decir, lo que más cuesta leer a quien tiene baja visión. Se hizo una auditoría previa de los pares de color, y la guía de evaluación valora el uso de variables CSS (criterio 19): el arreglo es un cambio de tokens, lo que demuestra para qué sirven.

## Criterios de aceptación

- [ ] Todos los pares de texto de los componentes cumplen al menos 4,5:1 sobre sus fondos reales (blanco y fila rayada); el texto grande, al menos 3:1.
- [ ] El borde del campo de filtro cumple al menos 3:1 sobre su fondo; los botones y la insignia con texto blanco cumplen 4,5:1.
- [ ] Todo elemento enfocable de las tres vistas muestra un anillo de foco visible (3:1) al navegar con el teclado, comprobado en Chrome.
- [ ] Un test unitario de contraste lee los valores de `tokens.css` y cubre cada par de color usado; falla si un token se cambia a un valor que no cumple.
- [ ] El diseño sigue siendo fiel al mockup: los cambios de color no son perceptibles como un rediseño (comparación visual antes y después en las tres vistas).
- [ ] Sin regresiones: `format:check`, `lint` (0 avisos), `typecheck`, `test:coverage` (umbral del 80 %), `test:e2e` y `build` en verde, y la CI de la PR en verde.
- [ ] El README documenta los contrastes (se completa en la 009; aquí solo una nota en la sección de estilos si corresponde).
- [ ] Esta feature se cierra con la release `v0.8.0` (tag en `main`), desplegada y comprobada en vivo.

## Decisiones abiertas (a cerrar con el autor antes del plan)

1. **Valor del texto atenuado.** Candidatos medidos: `#737373` (4,74 sobre blanco, 4,50 sobre la fila rayada: pasa sin margen), **`#6e6e6e` (5,10 y 4,84)**, `#666666` (5,74 y 5,45). Recomiendo `#6e6e6e`: pasa con margen y se nota muy poco.
2. **Valor del azul principal.** Candidatos: `#3074ad` (4,97 y 4,72), **`#2e72ab` (5,11 y 4,85)**, `#2b6da3` (5,50 y 5,22). Recomiendo `#2e72ab` como **cambio global del token**: es unos 4 % más oscuro que el `#337ab7` del mockup (el azul estándar de Bootstrap), mejora además el texto blanco de la insignia y los botones, y no obliga a tocar componentes. Alternativa: dejar el token y usar `--color-primary-dark` solo en los enlaces de las filas rayadas; mantiene el azul exacto del mockup, pero deja dos azules para enlaces.
3. **Borde del campo de filtro.** Recomiendo `#8a8a8a` (3,45:1) solo para ese campo: es un cambio visible respecto al mockup (el borde pasa de casi invisible a gris medio), pero es el único cambio que el criterio 1.4.11 exige. Alternativas: no tocarlo y documentar la desviación, o usar `#949494` (3,03, pasa justo y se nota algo menos).
4. **Anillo de foco.** Recomiendo **guiarme por la auditoría con el teclado**: si el foco por defecto de Chrome ya se ve bien en todos los elementos, no se añade nada. Alternativa: una regla global `:focus-visible` (contorno de 2 px, color del token, con separación) para tener el mismo aspecto en todos los elementos, aunque ya funcionen.
5. **Cómo se protege de regresiones.** Recomiendo el test unitario que lee `tokens.css` (sin dependencias). Alternativa: `@axe-core/playwright` en el E2E, que audita el DOM real (roles, nombres, contraste calculado), pero es una **dependencia nueva** que necesitaría tu aprobación y puede dar falsos positivos con imágenes y degradados.

## Fuera de alcance

- Modo oscuro, migas de pan y cualquier cambio de diseño o de funcionalidad (valorados y descartados por ahora).
- Auditoría completa de accesibilidad (lector de pantalla, ampliación al 200 %/400 %): se revisa una pasada manual en la 009.
- Cambios en los textos o en la estructura de los componentes.
