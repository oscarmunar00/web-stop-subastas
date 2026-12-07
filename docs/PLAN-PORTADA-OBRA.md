# Plan · La web nueva, «De la sombra a la luz» (7 dic 2026)

Encargo del cliente: «una revisión de 0… coger esta web como base mínima y hacer una pedazo de obra de arte digital…
una nueva web que puede que ni siquiera se parezca a la actual». Sustituye a la versión «papel y tinta» (más abajo,
como historial).

## La idea

El visitante llega con miedo: una carta del juzgado, una subasta, alguien que llama a la puerta. La web empieza ahí,
en **grafito**, y se abre a la **luz del papel blanco**, que somos nosotros. El **granate** es la tinta: tacha «el
banco», subraya «tu familia», sella STOP. Tipografía enorme, de editorial; muy poco texto por pantalla.

## La portada, escena a escena

1. **Hero en grafito, a pantalla completa.** «Que gane ~~el banco~~ *tu familia*»: el titular sube por líneas, la raya
   tacha la palabra que rota y la tinta granate se posa bajo «tu familia». A la derecha, la hoja del juzgado bajo un foco:
   se posa, pasa el subrayador amarillo y cae el sello.
2. **El sello que abre la luz.** Al bajar, un gran sello STOP cae sobre el grafito; al seguir bajando crece, se vuelve
   ventana octogonal y deja ver el blanco: «Nuestro compromiso».
3. **Quiénes somos.** Una sola frase grande y las cifras reales enormes (+15, +25 años, Universidad de Alicante, toda España).
4. **Cómo trabajamos.** En ordenador la sección se queda fija y los cuatro pasos pasan en horizontal; cada número se
   rellena de tinta al llegar. En el móvil, en vertical.
5. **Cuéntanos tu caso.** Un índice de seis filas grandes; al pasar por encima, la fila se entinta de granate. Al pulsar,
   el cuestionario empieza ahí mismo.
6. **Cierre a sangre en granate.** «Cada día que pasa, el banco gana terreno.» se enciende palabra a palabra al bajar.
7. **Preguntas** y **pie** en grafito con el teléfono enorme.

Páginas interiores: cabecera en grafito con el titular grande y el octógono como marca de agua; contenido en blanco;
banda granate antes del pie.

## Código

- Sin librerías. Las escenas son variables CSS que mueve un único `requestAnimationFrame` al hacer scroll; solo se
  anima transform, opacity y clip-path.
- Sin JavaScript o con «reducir movimiento»: todo quieto, visible y en su sitio (el sello no aparece y el compromiso es
  una franja blanca normal).

## Resultado medido (7 dic 2026, móvil medio simulado: CPU 4 veces más lenta, 4G)

| | Antes («papel y tinta») | Web nueva |
|---|---|---|
| Hasta verse | 1,39–1,50 s | 1,72–1,80 s |
| Saltos de diseño (CLS) | 0 | 0 |
| CSS + JS + HTML de la portada, comprimidos | 33,1 kB | 33,8 kB |

El titular es ahora el elemento principal y usa la cursiva, que se precarga en la portada. 0 errores, sin desbordes de
320 a 1920 px, cuestionario comprobado.

---

# Historial · Versión anterior «papel y tinta»


Encargo del cliente: «una obra de arte, no una página web al uso», y que vaya fluida en cualquier móvil.

## La idea: papel y tinta

La portada cuenta una sola historia, y la cuenta con materiales, no con adornos:

- **El papel** es el miedo del visitante: la cédula del juzgado que tiene en la mano.
- **La tinta granate** somos nosotros: el sello STOP, el subrayado, la raya que tacha «el banco».
- **El grafito** (gris oscuro) es el texto serio, de despacho.

Todo lo que se mueve en la página es tinta que se posa sobre papel: se tacha, se subraya, se sella, se firma.
Nada se mueve por moverse. El visitante llega asustado: el arte tiene que tranquilizar y dar autoridad, nunca
distraerle de llamar o contar su caso.

Referencias de oficio (técnicas, no código copiado): las webs editoriales de prensa de calidad y los estudios premiados
en Awwwards trabajan así: tipografía enorme y cuidada, una coreografía corta al entrar, movimiento ligado al scroll
y microinteracciones precisas. Todo hecho a mano, sin librerías.

## La escena de entrada (hero, 2 segundos)

1. El titular sube línea a línea desde una máscara, como impreso.
2. La raya granate tacha «el banco».
3. La hoja del juzgado se desliza sobre otra hoja que asoma debajo (un expediente, con profundidad real).
4. El subrayador amarillo pasa sobre «señalándose subasta pública».
5. Cae el sello STOP; el papel acusa el golpe con un temblor mínimo.

En ordenador, la hoja se inclina levemente siguiendo el ratón, como si estuviera sobre la mesa.

## El resto de la portada

- **Encabezados**: aparecen con una máscara que sube, uno a uno, al llegar a ellos.
- **Nuestro compromiso**: el sello del escudo se estampa y la raya entre las dos frases se dibuja.
- **Quiénes somos**: las cifras reales cuentan hasta su valor (+15, +25 años) al verse.
- **Cómo trabajamos**: la barra avanza con el scroll; cada paso se «sella» al encenderse.
- **Cuéntanos tu caso**: los 6 botones entran escalonados; al pasar por encima, el icono se entinta y la flecha avanza.
- **Cierre**: un gran sello STOP en relieve, casi invisible, gira despacio con el scroll dentro del panel granate.
- **Preguntas**: se abren y cierran con suavidad; el «+» gira hasta «×».
- **Cabecera**: una línea granate muy fina indica cuánto has leído.
- **Entre páginas**: transición suave al cambiar de página (navegadores que lo permiten).

## Código: que vuele en cualquier móvil

- Sin librerías. Solo CSS y unas líneas de JavaScript propio.
- Solo se animan `transform` y `opacity` (lo que el móvil mueve sin esfuerzo).
- Presupuesto: lo nuevo pesa menos de 6 kB; la portada sigue en ~270 kB y 6 peticiones.
- Medición antes y después en un móvil medio simulado (CPU 4 veces más lenta, 4G): hoy 1,4 s hasta verse, 0 saltos.
  El objetivo es no empeorar nada.
- Quien tenga activado «reducir movimiento» ve la página quieta y completa.
- El texto se lee aunque falle el JavaScript.

## Resultado medido (7 dic 2026)

| | Antes | Después |
|---|---|---|
| Hasta verse (móvil lento simulado) | 1,35–1,44 s | 1,39–1,50 s |
| Saltos de diseño (CLS) | 0 | 0 |
| Peticiones | 6 | 6 |
| CSS + JS + HTML comprimidos | 29,4 kB | 33,1 kB (+3,7 kB) |

Sin JavaScript y con «reducir movimiento» no queda nada oculto. Sin desbordes de 320 a 1920 px.

## Lo que no cambia

El contenido, el orden, los textos del cliente, los colores de marca y todas las decisiones de CLAUDE.md.
