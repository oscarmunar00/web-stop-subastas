# STOP Subastas · Traspaso de la web (versión del 7 de diciembre de 2026)

Documento para que **otra persona (diseñador/a, desarrollador/a) u otra IA** ayude a seguir mejorando stopsubastas.com
desde la versión actual. Se puede leer solo, sin conocer las conversaciones anteriores.

Qué hay en el paquete:

- `LEEME-TRASPASO.pdf` / `.md`: este documento.
- `web-completa/`: **la web entera**, con todas las páginas. Abrir `web-completa/index.html` con doble clic en Chrome y
  navegar por el menú. (Los formularios no envían desde el ordenador: necesitan el servidor de Hostinger.)
- `STOP Subastas - portada.html`: la portada sola en un único archivo.
- `capturas/`: la portada entera y cada bloque por separado (ordenador y móvil).
- `contenido/`: todos los textos de la web, en archivos de texto separados del diseño.
- `marca/`: el logo en SVG.

---

## 1. En qué punto está

El cliente pidió un rediseño profesional («moderno, limpio, legible, interactivo, sin textos inmensos») y luego lo ha
ido revisando bloque a bloque. **Esta versión le gusta.** Lo que se busca ahora es **pulirla y mejorarla**, no empezar
de cero. Cualquier propuesta debe respetar el apartado 3 y lo que el cliente ya decidió (apartado 6).

---

## 2. El negocio en 1 minuto

- **STOP Subastas** es una marca comercial. Titular legal de la web: **AyM Amana Abogados S.L.**, CIF B88655519,
  Carrer Sant Bartomeu 35, local 57, 03560 El Campello (Alicante). Correo contacto@stopsubastas.com.
  Teléfono y WhatsApp 603 67 80 93.
- **Qué hace**: negocia de parte de **quien vive en una vivienda en ejecución hipotecaria o en subasta** (propietario,
  ex propietario, avalista, familiar, inquilino u ocupante que quiere regularizarse) frente a bancos, fondos
  («fondos buitre»), inversores y subasteros. Cobra a éxito (esto **no** se cuenta en la web).
- **No es un despacho de abogados**: es una asesoría jurídica y financiera. Lo judicial lo llevan despachos colaboradores.
- **Equipo**: Óscar Munar Gisbert y Outman Amal, socios directores. Graduados en Derecho, cursando el máster de abogacía.
  **Ninguno es abogado colegiado: nunca presentarlos como abogados.**
- **Visitante tipo**: persona con miedo y desconfianza, a menudo después de que el equipo le haya visitado en persona,
  o que llega por publicidad. Muchos verán la web en el móvil. Lo que necesita: entender en segundos quién es esta
  gente, si son de fiar y qué hacer ahora (llamar, WhatsApp o contar su caso).
- **Posicionamiento**: portal de ayuda para afectados (tono de fundación) y, a la vez, despacho serio con servicios.
  Tono combativo y claro, del lado de quien vive en la casa.

---

## 3. Reglas que no se pueden saltar

1. **Colores**: granate, gris oscuro neutro (no verdoso) y blanco. Nada de rojo genérico, ni verde de WhatsApp, ni
   otros colores principales. Referencia: el logo (carpeta `marca/`).
   Única excepción, pedida por el cliente: el subrayador amarillo de la hoja de juzgado de la portada.
2. **Tipografía**: serif (ahora Source Serif 4) para títulos y frases destacadas; Arial para el texto, etiquetas y
   botones. Se puede proponer otra serif si se justifica.
3. **No inventar datos**. Solo se pueden afirmar: más de 15 despachos colaboradores · abogados colaboradores con más
   de 25 años de ejercicio · colabora con abogados que son profesores de la Universidad de Alicante · atiende en toda
   España · contacta en menos de 24 h · estudio del caso gratuito. **Nada de testimonios, reseñas, número de casos,
   años de experiencia ni casos de éxito inventados.** Sin precios ni honorarios.
4. **Textos del cliente**: se usan tal cual. Se puede proponer **recortar o mover** texto a otra página (es justo lo
   que hace falta), pero no reescribir frases del cliente sin enseñárselo.
5. **Mensajes obligatorios**:
   - Titular: «Que gane ~~el banco~~ tu familia». La palabra tachada rota entre «el banco», «el fondo buitre» y
     «el inversor».
   - Llamada a la acción: **cita / estudio gratuito**.
   - «Nuestro compromiso», visible justo debajo de la portada, con la frase completa: «Ayudamos a familias
     que necesitan regularizar su situación frente a bancos, fondos e inversores. No representamos a quien ocupa
     ilegalmente la vivienda de un particular.»
6. **Web multipágina, no una landing**: cada página tiene un objetivo. La portada reparte hacia las demás.
7. **Páginas legales** (aviso legal, privacidad, cookies): texto aprobado, **no tocar** sin permiso del cliente.
8. WhatsApp y teléfono visibles en toda la web (botón flotante, cabecera, pie y barra inferior en el móvil).
9. Sin recursos de terceros (ni Google Fonts, ni analíticas, ni formularios externos). Hosting Hostinger, web estática,
   formularios con un PHP propio.

---

## 4. Páginas de la web

| Ruta | Objetivo |
|---|---|
| `/` Inicio | Impactar, dar confianza y llevar a contar el caso, llamar o escribir. |
| `/tu-situacion/` | Cuestionario por perfil (6 perfiles), resultado orientativo y petición de cita. Cada perfil tiene página propia. |
| `/como-trabajamos/` | Los 4 pasos con detalle. |
| `/preguntas-frecuentes/` | Preguntas por temas (con hueco futuro para vídeos cortos de Óscar). |
| `/quienes-somos/` | Equipo, carta del fundador, red de colaboradores, compromiso. |
| `/contacto/` | Formulario corto, teléfono, WhatsApp, correo. |
| Legales | Aviso legal, privacidad, cookies (no tocar). |

---

## 5. La portada actual, bloque a bloque

Web nueva «De la sombra a la luz» (7 dic 2026): empieza en grafito y se abre al blanco; el granate es la tinta. Criterios
y medidas en `docs/PLAN-PORTADA-OBRA.md`. Orden decidido con el cliente (el mismo que el menú: Inicio · Quiénes somos ·
Cómo trabajamos · Tu situación · Preguntas frecuentes · Contacto; en la portada el cierre granate va antes de las preguntas):

| # | Bloque | Qué tiene | Captura |
|---|---|---|---|
| 1 | Hero | En grafito, a pantalla completa. «Asesoría jurídica y financiera», titular enorme «Que gane ~~el banco~~ *tu familia*» (la palabra tachada rota; «tu familia» en blanco cursiva con tinta granate debajo), subtítulo, «Analiza tu situación» y teléfono, 3 garantías. A la derecha, bajo un foco, la hoja de juzgado (ilustrativa) con el subrayador amarillo y el sello STOP que cae. | `capturas/01-hero.png` |
| 2 | Nuestro compromiso | Al bajar, un gran sello STOP cae sobre el grafito, crece y se abre como una ventana octogonal al blanco, donde aparece la frase del compromiso. | `capturas/02-compromiso.png` |
| 3 | Quiénes somos, en corto | Una frase grande, «Conoce quiénes somos» y las 4 cifras reales en tamaño enorme. | `capturas/03-quienes-somos.png` |
| 4 | Cómo trabajamos | En ordenador la sección se queda fija y los 4 pasos pasan en horizontal; en el móvil, en vertical. | `capturas/04-como-trabajamos.png` |
| 5 | Cuéntanos tu caso | Índice de 6 filas grandes que se entintan de granate; al pulsar empieza el cuestionario en la misma portada. Debajo, teléfono y WhatsApp. | `capturas/05-cuentanos-tu-caso.png` |
| 6 | Cierre | A sangre en granate: «Cada día que pasa, el banco gana terreno.» se enciende palabra a palabra; cita, WhatsApp y teléfono. | `capturas/06-cierre.png` |
| 7 | Preguntas frecuentes | Título a la izquierda (fijo al bajar), 5 desplegables a la derecha. | `capturas/07-preguntas.png` |
| — | Pie (todas las páginas) | En grafito: el teléfono enorme; logo, qué es la marca y aviso de ocupación; WhatsApp, correo y cita; abajo, titular legal, CIF, domicilio y enlaces legales. | `capturas/08-pie.png` |

## 6. Lo que ya decidió el cliente (no volver a plantearlo sin motivo)

- **Le gusta**: el titular con la palabra tachada que rota; la hoja de juzgado con el sello STOP; «Nuestro compromiso»
  con la segunda frase destacada; la barra de «Cómo trabajamos» que avanza al bajar; las preguntas desplegables; el
  WhatsApp directo y el teléfono siempre visible; el cuestionario dentro de la portada.
- **Pidió expresamente**: sin fotos del equipo en la portada (solo en Quiénes somos, junto a la carta del fundador); la
  carta del fundador fuera de la portada; el cierre granate antes de las preguntas; un pie sin listas de páginas; el
  subrayado amarillo de la hoja; el sello abajo a la derecha, nítido y bien entintado (rechazó uno con grano que
  «parecía viejo y sin tinta»).
- **No le gustó**: demasiado texto en la portada; la carta del fundador como nota, pósit o libreta; la numeración
  «01, 02…»; muchos cortes de color; que la web parezca una landing de una sola página.

---

## 7. Ideas para seguir mejorando (para hablar con el cliente)

Lo que, a juicio de quien la ha construido, más subiría el nivel ahora:

1. **Fotos reales de Óscar y Outman** en Quiénes somos. Es lo que más confianza da y el hueco ya está preparado.
2. **Revisar las páginas interiores** con el mismo criterio que la portada: menos texto por bloque y más aire.
3. **Vídeos cortos de Óscar** en las preguntas frecuentes (el hueco está pensado; falta grabarlos).
4. **Prueba real** cuando exista: opiniones de Google, por ejemplo. Nunca inventada.
5. **Móvil**: revisar con personas reales que la primera pantalla se entienda en segundos.

---

## 8. Lo que hace falta del cliente

1. **Fotos de Óscar y Outman** (juntos y por separado, con el mismo fondo y la misma luz).
2. Si quiere, una **descripción más larga** de cada uno (para Quiénes somos).
3. **Aprobar o cambiar los textos que propuso Claude** y aún están por revisar: la frase de entrada de «Cuéntanos tu
   caso», «¿Prefieres hablar con nosotros?», «Escríbenos por WhatsApp», «Llámanos», el pie de la foto de los socios y
   los títulos de los pasos 3 y 4 («Valoras las opciones», «Negociamos hasta resolverlo»).
4. La lista completa de pendientes está en `ESTADO.md` del repositorio.

---

## 9. Cómo seguir trabajando

### Si ayuda otra sesión de Claude Code o un desarrollador

- Repositorio GitHub `oscarmunar00/web-stop-subastas`, rama `claude/magical-cray-jznwva`. Leer primero `CLAUDE.md`,
  `ESTADO.md`, `Mapa de paginas.md` y este documento.
- Web estática generada con Node: `npm run build` → carpeta `site/` (lo que se sube a Hostinger) · `npm run check`
  (genera y comprueba enlaces) · `npm run sueltos` (portada en un solo HTML, carpeta `sueltos/`).
- Textos en `contenido/*.json` (separados del diseño). Plantillas en `src/build.mjs` y `src/lib/layout.mjs`. Estilos en
  `src/assets/styles.css`, comportamiento en `src/assets/main.js`.
- Cuestionario: `contenido/diagnostico.json` + `perfiles.json`. Envío de formularios: `src/php/enviar.php`.

### Si ayuda otra IA sin acceso al código

Darle este documento, las capturas, la carpeta `web-completa/` (o el archivo de la portada) y los textos, con este
encargo:

> Eres director/a de arte y diseñador/a web sénior. Te paso la web actual de STOP Subastas (documento de traspaso,
> capturas, la web en HTML y los textos). Al cliente le gusta esta versión y quiere seguir mejorándola, no empezar de
> cero. Respeta las reglas del apartado 3 y lo que el cliente ya decidió (apartado 6). Dime qué mejorarías, en orden de
> impacto, y por qué, pensando en el visitante: una persona asustada que vive en una casa en subasta y que muchas veces
> lo mira desde el móvil. Explícalo para alguien que no es diseñador. Si propones cambios visuales, dame una maqueta en
> un único HTML.

### Si ayuda un diseñador/a humano

Con este documento, la web completa y las capturas puede proponer mejoras en Figma (ordenador y móvil). Después se
pasan al código respetando la estructura y los textos de `contenido/`.
