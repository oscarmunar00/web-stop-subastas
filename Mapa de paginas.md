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
Inicio · Tu situación · Cómo trabajamos · Preguntas frecuentes · Quiénes somos · Contacto
Botón destacado en el menú: **Pide tu cita gratuita** (lleva a Contacto).

## 1. Inicio (`/`)
Objetivo: impactar en 5 segundos, dar confianza y llevar al visitante a contar su caso o a pedir cita.
Revisión de Óscar (6 dic 2026): la portada es más completa y el cuestionario se rellena en la misma página.
Orden por sentido: primero para qué existe STOP Subastas, después se valora el caso y se explica el proceso.
- **Hero**: «Que gane ~~el banco~~ tu familia» (la palabra tachada rota: el banco → el fondo buitre → el inversor; fija
  con «reducir movimiento»; lector de pantalla: «Que gane tu familia, no el banco») y el subtítulo «Mientras los fondos
  buitre negocian con tu casa, nosotros negociamos por ti.». Botones: «Analiza tu situación» (baja al cuestionario) y
  «Pide tu cita gratuita». Al lado (debajo en móvil), una cédula ilustrativa más legible: dentro del papel, la lista
  «Fondos buitre, inversores oportunistas, empresas de desocupación.» y justo después un sello STOP en granate y
  mayúsculas. Fuera del papel, con animación: «Ellos ya tienen a sus expertos. Ahora tú también tienes a STOP Subastas.»
- **Aviso de ocupación** (cambio del cliente, 6 dic 2026): franja oscura justo bajo el hero con una sola frase, bien
  grande: «No representamos a quien ocupa ilegalmente la vivienda de un particular.». La franja «Nuestro compromiso»
  completa queda en Quiénes somos y en el perfil 6.
- **Quiénes somos**: titular y texto, quién está detrás (Óscar y Outman, socios directores) y la carta del fundador
  entera («Por qué existe STOP Subastas», con firma), dibujada como una hoja de libreta. Enlace a Quiénes somos.
- **Red de colaboradores** (igual que en Quiénes somos): «Cuando hay que ir al juzgado, no vas solo.» y 4 datos.
- **Cuéntanos tu caso** + distintivo «Rellena tu formulario»: 6 casillas pequeñas en una fila (2 por fila en móvil),
  cada una con una frase corta (propuesta, por revisar), vista previa de lo que se pregunta y el cuestionario completo
  dentro de la propia portada (preguntas, resultado y datos de contacto).
- **Cómo trabajamos**: los 4 pasos. Enlace a la página.
- **Preguntas frecuentes**: las 5 principales, desplegables. Enlace a la página.
- **Cierre granate**: «Cada día que pasa, el banco gana terreno.» en grande y el resto de la frase debajo; al lado,
  «Pide tu cita gratuita» con los botones y las garantías. Sin círculo decorativo.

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
- `/tu-situacion/familiar-del-propietario/` — Soy familiar del propietario y vivo en la casa.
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

## 6. Contacto (`/contacto/`)
Formulario corto (nombre, teléfono, perfil, mensaje opcional, consentimiento de privacidad), teléfono, WhatsApp,
correo contacto@stopsubastas.com, "te contactamos en menos de 24 h". Teléfono y WhatsApp: 603 67 80 93.
Los formularios (contacto y diagnóstico) envían los datos a contacto@stopsubastas.com con un script PHP propio en Hostinger,
con antispam propio (campo trampa oculto y límite de envíos por IP), aviso breve de privacidad y casilla de aceptación sin marcar.

Oficina: Carrer de Sant Bartomeu, 35, local 57, 03560 El Campello (Alicante). Con cita previa.
Al pie de cada formulario: primera capa de privacidad (guía AEPD), casilla de privacidad sin marcar y otra, separada y
opcional, para recibir información comercial.

## Pie (todas las páginas)
Titular AyM Amana Abogados S.L., enlaces a aviso legal, privacidad y cookies, contacto. Legales: texto aprobado de
`docs/textos-cliente/Textos legales - stopsubastas.md` (6 dic 2026), en `contenido/legal/`. No tocar sin permiso.
