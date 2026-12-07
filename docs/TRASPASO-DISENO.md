# STOP Subastas · Traspaso del diseño de la web

Documento para que **otra persona (diseñador/a) u otra IA** retome el diseño de stopsubastas.com desde donde está ahora
(7 de diciembre de 2026). Se puede leer solo, sin conocer las conversaciones anteriores.

Carpeta del paquete:

- `TRASPASO-DISENO.md` / `.pdf`: este documento.
- `STOP Subastas - portada.html`: la portada actual en un solo archivo. Se abre con doble clic en Chrome.
- `capturas/`: la portada entera y cada bloque por separado (ordenador y móvil).
- `contenido/`: todos los textos de la web, tal y como los usa el código.
- `marca/`: el logo en SVG.
- Vista previa online, con todas las páginas (solo la ve el dueño de la cuenta): https://claude.ai/artifact/NF24L84vJLuWxM1JudLPqM

---

## 1. Lo que dice el cliente ahora

> «Me parece que tiene demasiado texto, no me gusta cómo se ve, honestamente. […] Yo no soy diseñador gráfico ni diseñador
> web. Te puedo decir el contenido y todo, ir guiando un poco, pero a la hora de elegir el diseño final necesito ayuda.»

Es decir: **el contenido está bastante definido; lo que falta es dirección de diseño profesional**. El cliente ha ido
eligiendo piezas sueltas de dos propuestas (A y B) y el resultado es una suma de partes que no termina de convencerle.
Quien retome esto debe **proponer un diseño completo y razonado**, no pedirle al cliente que elija detalles técnicos.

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
   - «Nuestro compromiso», visible justo debajo de la portada, con la frase completa: «Ayudamos a familias y residentes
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

Medido en el navegador: unas **720 palabras** y **6.900 px de alto en ordenador** (8.800 px en móvil).

| # | Bloque | Palabras | Alto (ordenador) | Captura |
|---|---|---|---|---|
| 1 | Hero: titular, subtítulo, 2 botones, 3 garantías, papel de juzgado | 94 | 760 | `capturas/01-hero.png` |
| 2 | Nuestro compromiso | 29 | 375 | `capturas/02-compromiso.png` |
| 3 | Quiénes somos: texto, 2 socios, carta «Por qué existe STOP Subastas» (3 párrafos), red de colaboradores (texto + 4 datos) | **372** | **2.247** | `capturas/03-quienes-somos.png` |
| 4 | Cuéntanos tu caso (6 casos → 3 preguntas de ejemplo → cuestionario en la misma página) | 50 | 615 | `capturas/04-cuentanos-tu-caso.png` |
| 5 | Cómo trabajamos (4 pasos) | 69 | 717 | `capturas/05-como-trabajamos.png` |
| 6 | Cierre granate «Cada día que pasa, el banco gana terreno…» | 44 | 701 | `capturas/06-cierre.png` |
| 7 | Preguntas frecuentes (5) | 61 | 912 | `capturas/07-preguntas.png` |

Historial de decisiones del cliente (para no repetir lo descartado):

- **Le gustó**: el titular con la palabra tachada; la cédula de juzgado como guiño (pero ahora pequeña y secundaria);
  «Nuestro compromiso» como frase grande centrada; la barra de «Cómo trabajamos» que avanza al bajar; las preguntas
  desplegables; el WhatsApp directo; el teléfono siempre visible.
- **No le gustó**: la carta del fundador como nota, pósit o libreta («horrible»); muchos cortes de color entre secciones;
  el cierre con frases de tamaños distintos; «Cuéntanos tu caso» con mucho texto; la numeración «01, 02…» antes de los
  títulos; la lista «Fondos buitre, inversores oportunistas…» y el octógono STOP dentro del papel; dejar solo la segunda
  frase del compromiso. La primera versión multipágina «le pareció una landing».
- **Lo pidió él** (se puede discutir con argumentos, no ignorar): que la portada tenga el cuestionario dentro, Quiénes
  somos con la carta del fundador y la red de colaboradores; el orden «primero quiénes somos y para qué existimos,
  después el caso y el proceso».

---

## 6. Diagnóstico sincero del diseño actual

Lo escribe quien lo ha construido (Claude). Es la explicación de por qué «no se ve bien», en orden de importancia.

1. **Demasiado texto en la portada, y mal repartido.** Solo «Quiénes somos» tiene 372 palabras y ocupa un tercio de la
   página: presentación, dos fichas, una carta de tres párrafos, otro párrafo de colaboradores y cuatro datos. Una
   persona asustada que llega desde el móvil no va a leer eso. La portada debe dar ganas de leer; las páginas interiores
   son las que explican.
2. **No hay caras ni fotos.** En un negocio que vive de la confianza, ver a las personas es la prueba más fuerte, y no
   cuesta inventar nada. Ahora hay círculos con iniciales («ÓM», «OA»), que parecen un hueco sin terminar. **Mientras
   no haya fotos reales de Óscar y Outman, cualquier diseño parecerá una plantilla.**
3. **El hero no impacta.** Es texto gris oscuro sobre un fondo casi blanco, con mucho hueco vacío entre el titular y un
   papel pequeño que, sin contexto, se lee como un adorno extraño. La frase es buena; el montaje es débil.
4. **Todas las secciones tienen la misma plantilla.** Etiqueta pequeña granate en mayúsculas, titular serif grande,
   párrafo y enlace subrayado, siete veces seguidas. Esa repetición es lo que da sensación de «web hecha con plantilla».
   Además, la etiqueta muchas veces repite el titular.
5. **Alineaciones mezcladas.** El hero va a la izquierda, el compromiso centrado, Quiénes somos empieza a la izquierda,
   sigue centrado (fichas y carta) y vuelve a la izquierda (colaboradores). El caso va a la izquierda, las preguntas
   centradas. El ojo no encuentra un eje y eso resta seriedad.
6. **Mensajes repetidos.** Las garantías (gratis, menos de 24 h, toda España) salen en el hero, en el cierre y en otras
   páginas. «Pide tu cita gratuita» aparece en la cabecera, en el hero, en el cierre y en la barra del móvil. La
   repetición quita fuerza en vez de dársela.
7. **«Cuéntanos tu caso» parece una aplicación.** La caja con pasos 1-2-3, iconos pequeños y la etiqueta «Rellena tu
   formulario» se ve como un formulario técnico más que como una invitación. Debería ser el momento más claro y
   cálido de la página.
8. **El cierre es un muro.** Cinco líneas de letra muy grande en blanco sobre granate («todo con el mismo tamaño», como
   se pidió) pesan mucho visualmente justo antes de las preguntas.
9. **Ritmo.** Los márgenes verticales son muy grandes y uniformes. Todo pesa lo mismo, así que nada destaca.

---

## 7. Propuesta de dirección (para validar con el cliente)

Objetivo: **una portada de unas 300 palabras que se entienda en 10 segundos y lleve a llamar o contar el caso.** El
texto que sobra no se borra: va a su página (Quiénes somos, Cómo trabajamos, Preguntas).

1. **Hero.** El titular (con el tachado que rota), el subtítulo y dos botones: «Analiza tu situación» y «Llámanos /
   WhatsApp». Al lado, la **foto de Óscar y Outman** (la pieza que más confianza da). Si no hay foto todavía, mejor el
   titular solo, grande y centrado, que un adorno. La cédula de juzgado puede pasar a ser un detalle de fondo muy sutil
   o desaparecer.
2. **Nuestro compromiso**: como ahora, una franja estrecha con la frase completa.
3. **Quiénes somos, en corto**: titular + 1 o 2 líneas + las dos fotos con nombre y cargo (sin descripciones) + **una
   sola frase de la carta** como cita destacada, firmada por Óscar (por ejemplo «Una casa no es un activo más.», que
   es literal de su texto) y el enlace «Conoce quiénes somos». La carta completa vive en Quiénes somos.
4. **Colaboradores**: solo los 4 datos en una fila fina (+15 despachos · +25 años · Universidad de Alicante · Toda
   España), sin párrafo.
5. **Cuéntanos tu caso**: «¿Cuál es tu caso?» y 6 botones grandes, cómodos con el dedo. Al pulsar, el cuestionario
   (eso ya funciona). Sin pasos 1-2-3 ni etiquetas extra.
6. **Cómo trabajamos**: 4 pasos solo con título y una línea, con la barra que avanza.
7. **Preguntas**: 4 o 5, desplegables, y «Ver todas».
8. **Cierre**: «Cada día que pasa, el banco gana terreno.» grande; debajo, más pequeño, «Cuéntanos tu caso hoy: es
   gratis y te llamamos en menos de 24 horas.» y los botones. Es la frase literal del cliente, solo cambia el tamaño
   de la segunda parte (el cliente pidió todo igual: hay que enseñárselo y que decida).

Criterios de diseño para todo el sitio:

- **Un solo eje**: texto alineado a la izquierda en las secciones de contenido; centrado solo en compromiso y cierre.
- **Una escala tipográfica corta** (por ejemplo 4 tamaños de título y 2 de texto) y cuerpo de texto de 18 px como mínimo.
- **Etiquetas pequeñas en mayúsculas solo donde aporten**, no en cada sección.
- **Variar el ritmo**: alternar bloques anchos y estrechos y uno con imagen, para que no todo sea «titular + párrafo».
- **Fotos reales** (equipo, y quizá fotos de viviendas o de manos con papeles, siempre con licencia y sin aparentar ser
  clientes reales).
- **Móvil primero**: en la primera pantalla del móvil tienen que verse el titular, el subtítulo y el botón principal.

---

## 8. Lo que hace falta del cliente

1. **Fotos de Óscar y Outman** (juntos y por separado, mismo fondo y luz). Es lo más importante.
2. Si quiere, una **descripción más larga** de cada uno (para la página Quiénes somos).
3. Aprobar o cambiar los textos que propuso Claude y aún están por revisar: los nombres cortos de los casos, «Pulsa tu
   caso…», «Escríbenos por WhatsApp», «Llámanos», «Quién está detrás» y los títulos de los pasos 3 y 4 («Valoras las
   opciones», «Negociamos hasta resolverlo»).
4. La lista de pendientes completa está en `ESTADO.md` del repositorio.

---

## 9. Cómo seguir trabajando

### Si lo retoma otra sesión de Claude Code (o un desarrollador)

- Repositorio GitHub `oscarmunar00/web-stop-subastas`, rama `claude/magical-cray-jznwva`. Leer primero `CLAUDE.md`,
  `ESTADO.md`, `Mapa de paginas.md` y este documento.
- Web estática generada con Node: `npm run build` → carpeta `site/` (lo que se sube a Hostinger) · `npm run check`
  (genera y comprueba enlaces) · `npm run sueltos` (portada en un solo HTML, carpeta `sueltos/`).
- Textos en `contenido/*.json` (separados del diseño). Plantillas en `src/build.mjs` y `src/lib/layout.mjs`. Estilos en
  `src/assets/styles.css`, comportamiento en `src/assets/main.js`.
- Cuestionario: `contenido/diagnostico.json` + `perfiles.json`. Envío de formularios: `src/php/enviar.php`.

### Si lo retoma otra IA sin acceso al código

Darle este documento, las capturas y el archivo `STOP Subastas - portada.html`, con este encargo:

> Eres director/a de arte y diseñador/a web sénior. Te paso el traspaso de la web de STOP Subastas (documento,
> capturas, la portada actual en HTML y los textos). El cliente dice que tiene demasiado texto y que no le gusta cómo
> se ve. Respeta las reglas del apartado 3 sin excepción. Quiero: (1) tu diagnóstico en 5 puntos, (2) una propuesta de
> portada completa (estructura, qué texto se queda y cuál se va a otra página, jerarquía y tipografía, colores dentro
> de la marca, cómo se ve en el móvil) y (3) si puedes, una maqueta en un único HTML. Explícalo para alguien que no es
> diseñador y justifica cada decisión por lo que necesita el visitante (una persona asustada que vive en una casa en
> subasta), no por estética.

### Si lo retoma un diseñador/a humano

Con este documento, las capturas y los textos puede hacer la maqueta en Figma (portada en ordenador y móvil, y una
página interior). Después se pasa al código respetando la estructura y los textos de `contenido/`.
