# Mapa de páginas — stopsubastas.com (cerrado 6 dic 2026)

Lee antes `CLAUDE.md`. Este archivo dice QUÉ páginas hay y QUÉ hace cada bloque.
Los textos definitivos llegarán en archivos aparte (`Textos - <pagina>.md`). Hasta entonces:
**no inventes copy**. Usa marcadores visibles `PENDIENTE: <qué va aquí>` y como mucho una frase de relleno neutra.

## Encargo para esta fase
Prioridad: que el cliente vea YA el diseño completo y bonito con la estructura real; los textos se afinan después.
1. Montar la estructura multipágina completa (todas las rutas de abajo), menú, pie y sistema visual.
2. Textos en archivos de contenido separados del diseño, para poder cambiarlos sin tocar código.
3. Web estática, sin WordPress, lista para subir a Hostinger. Rápida y perfecta en móvil (la mayoría entrará desde el móvil).
4. Base técnica: puedes reutilizar el sistema de build de la rama `claude/professional-web-design-r3q5ef`
   (contenido separado + generador), pero el diseño y los textos se rehacen. Trabaja en una rama nueva.
5. Al terminar cada página, deja una captura en `Documentos\Claude\Web STOP Subastas\capturas\` para revisión.

## Menú
Inicio · Quiénes somos · Cómo trabajamos · Tu situación · Preguntas frecuentes · Información y guías · Contacto (orden pedido
por el cliente, 7 dic 2026; «Información y guías» añadida el 9 dic 2026)
Botón destacado en el menú: **Pide tu cita gratuita** (lleva a Contacto).

## 1. Inicio (`/`)
Objetivo: impactar en 5 segundos, dar confianza y llevar al visitante a contar su caso, escribir por WhatsApp o pedir cita.
Web nueva «De la sombra a la luz» (7 dic 2026): empieza en grafito y se abre al blanco; poco texto y cada bloque con una sola tarea.
- **Hero** (en grafito, a pantalla completa): «Que gane ~~el banco~~ tu familia» (la palabra tachada rota: el banco → el fondo buitre → el inversor),
  «Mientras los fondos buitre negocian con tu casa, nosotros negociamos por ti para que vuelvas a vivir tranquilo.», botones «Analiza tu situación» (baja al
  cuestionario) y el teléfono, y las tres garantías. A la derecha, la hoja de juzgado de primera instancia
  (cédula de notificación y requerimiento) con un sello STOP de tinta encima, nítido y bien entintado, como un sello de goma recién puesto.
  Sin fotos del equipo en la portada.
- **Nuestro compromiso**: un gran sello STOP cae y, al bajar, se abre como una ventana a la luz; dentro, con el escudo granate, «Ayudamos a familias que necesitan
  regularizar…» y, separada por una raya granate corta, «No representamos…» en negrita y granate.
- **Quiénes somos en corto**: titular, «Conoce quiénes somos» y las 4 cifras de la red de colaboradores. La carta del
  fundador, con la foto de los dos socios al lado, y las fichas están en la página Quiénes somos.
- **Cómo trabajamos**: los 4 pasos; en ordenador pasan en horizontal mientras la sección se queda fija; en el móvil, en vertical.
- **Cuéntanos tu caso**: índice de 6 filas grandes que se entintan de granate; al pulsar uno empieza el cuestionario en la misma portada. Teléfono y WhatsApp.
- **Cierre**: a sangre en granate; «Cada día que pasa, el banco gana terreno.» se enciende palabra a palabra, y debajo, más pequeño, el resto de la frase;
  cita gratuita, WhatsApp y teléfono.
- **Preguntas frecuentes** (lo último de la portada): las 5 principales, desplegables, con «Ver todas las preguntas».
- En todas las páginas: teléfono en la cabecera y en la barra del móvil, y botón flotante de WhatsApp.

## 2. Tu situación (`/tu-situacion/`)
Objetivo: portal de ayuda. El visitante entiende su situación y sus salidas ANTES de llamar.
Se vive como una sola herramienta:
1. Elige tu caso (6 perfiles).
2. Responde entre 6 y 9 preguntas por perfil (una por pantalla, barra de progreso). Bloques comunes A-G (fase, acreedor,
   deuda, valor, quién vive, objetivo, capacidad) más preguntas propias de cada perfil. Toda pregunta tiene «No lo sé».
3. Resultado orientativo según una puntuación interna que el visitante no ve: Prioritario / Interesante / Seguimiento /
   Caso particular, cada uno con su texto, más el aviso de que es una orientación general.
4. Cierre: "Cada caso tiene números distintos. Pide tu cita gratuita y lo vemos con los tuyos." + datos de contacto
   (municipio, nombre, teléfono, mejor horario, «¿Algo más que debamos saber?»), privacidad y casilla comercial opcional.
   Las respuestas, la valoración y sus indicadores llegan por correo con enviar.php.

Todo en `contenido/diagnostico.json` (preguntas, etiquetas de puntuación, reglas y textos). Origen:
`docs/textos-cliente/Textos - Tu situacion (cuestionario).md`.

Además, cada perfil tiene su página completa (para Google y para quien prefiere leer). Perfiles (actualizado 6 dic 2026):
- `/tu-situacion/propietario/` — Soy el propietario (firmé la hipoteca).
- `/tu-situacion/ex-propietario/` — Soy el ex propietario (la vivienda ya es del banco o de un fondo).
- `/tu-situacion/avalista/` — Soy avalista.
- `/tu-situacion/familiar-del-propietario/` — Soy familiar del propietario (hasta el 2 ene 2027, «… y vivo en la casa»).
- `/tu-situacion/inquilino/` — Soy inquilino.
- `/tu-situacion/vivo-sin-contrato/` — Vivo en la vivienda sin contrato y quiero regularizar mi situación.
Estructura de cada una: qué te está pasando · plazos · qué esperar · posibles salidas · cómo te ayudamos · botón al diagnóstico · cita gratuita.
El perfil 6 lleva además la franja «Nuestro compromiso».

## 3. Cómo trabajamos (`/como-trabajamos/`)
Objetivo: quitar miedo e incertidumbre. Proceso paso a paso desde la cita gratuita hasta el acuerdo.
Sin honorarios ni forma de cobro. Textos: entregados (borrador 1, 6 dic 2026).
Pasos: Cita gratuita · Análisis y propuesta · Valoras las opciones · Negociamos hasta resolverlo (títulos 3 y 4: propuesta
de Claude del 6 dic 2026, por revisar).

## 4. Preguntas frecuentes (`/preguntas-frecuentes/`)
Objetivo: resolver dudas y dar confianza. Agrupadas por tema, desplegables, con buscador simple si es fácil.
Cada pregunta con un hueco preparado para un vídeo corto vertical de Óscar (oculto si no hay vídeo).
Para el lanzamiento: solo texto. Textos: entregados (borrador 1, 6 dic 2026): 3 temas, 9 preguntas.

## 5. Quiénes somos (`/quienes-somos/`)
Objetivo: confianza y posicionamiento (100% del lado de los afectados).
- Por qué existe STOP Subastas.
- Fichas de equipo: Óscar y Outman (foto, nombre, cargo, 2 líneas). Preparado para añadir 2-3 colaboradores más adelante.
- Red de abogados colaboradores, sin nombres ni fotos (datos permitidos en CLAUDE.md).
- Franja «Nuestro compromiso» sobre la ocupación ilegal.
Equipo: Óscar Munar Gisbert y Outman Amal, socios directores. Textos entregados (borrador 1); fotos: PENDIENTE.

## 5 bis. Información y guías (`/informacion-y-guias/`) — 9 dic 2026, pedido por el cliente
Objetivo: regalar información útil (el cliente: «estoy convencido de que luego me llamarán para implementarla»), dar
confianza y atraer visitas de Google. Contenido:
- Una guía en PDF descargable, gratis y sin dejar datos, para cada una de las 6 situaciones de «Cuéntanos tu caso».
  Cada tarjeta tiene portada de documento, situación, título, resumen, botón de descarga («Próximamente» mientras no haya
  PDF) y enlace a la página de esa situación.
- «Qué encontrarás en cada guía» (4 puntos), aviso de que es información orientativa y «¿No sabes cuál es tu guía?»
  con el cuestionario y la cita gratuita.
- En la página de cada situación, una tarjeta «Guía gratuita» que lleva a su guía.
Textos: PROPUESTA de Claude en `contenido/guias.json`. PDFs: PENDIENTES (los hace el cliente aparte).

## 6. Contacto (`/contacto/`)
Formulario corto (nombre, teléfono, perfil, mensaje opcional, consentimiento de privacidad), teléfono, WhatsApp,
correo contacto@stopsubastas.com, "te contactamos en menos de 24 h". Teléfono y WhatsApp: 603 67 80 93.
Los formularios (contacto y diagnóstico) envían los datos a contacto@stopsubastas.com con un script PHP propio en Hostinger,
con antispam propio (campo trampa oculto y límite de envíos por IP), aviso breve de privacidad y casilla de aceptación sin marcar.

Oficina: Carrer de Sant Bartomeu, 35, local 57, 03560 El Campello (Alicante). Con cita previa.
Al pie de cada formulario: primera capa de privacidad (guía AEPD), casilla de privacidad sin marcar y otra, separada y
opcional, para recibir información comercial.

## Pie (todas las páginas)
Sobrio (7 dic 2026): logo, naturaleza de la marca y aviso de ocupación; contacto (teléfono, WhatsApp, correo); abajo,
© AyM Amana Abogados S.L., CIF y domicilio, y enlaces a aviso legal, privacidad y cookies. Sin listas de páginas ni de
perfiles (el menú ya está arriba). Legales: texto aprobado de
`docs/textos-cliente/Textos legales - stopsubastas.md` (6 dic 2026), en `contenido/legal/`. No tocar sin permiso.
