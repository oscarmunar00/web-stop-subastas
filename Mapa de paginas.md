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
Objetivo: impactar en 5 segundos y llevar al visitante a "Tu situación" o a pedir cita.
Cada bloque es un resumen corto con botón a su página. La portada NO repite el contenido de las demás.
- **Hero** (elegido el 6 dic 2026, boceto 1): «Que gane ~~el banco~~ tu familia» (6 dic 2026). La palabra tachada rota en bucle:
  «el banco» → «el fondo buitre» → «el inversor» (unos 2,5 s cada una, la raya se dibuja en cada cambio; fija en «el banco»
  con «reducir movimiento»; lector de pantalla: «Que gane tu familia, no el banco»), con el subtítulo "Mientras los fondos buitre negocian con tu casa, nosotros negociamos por ti."
  Al lado del titular (debajo de los botones en móvil), en pequeño y sin competir con él, una cédula de notificación
  ilustrativa (estilo juzgado, sin órgano ni número reales: procedimiento de ejecución hipotecaria, ejecutante un fondo,
  requerimiento con "señalándose subasta pública") que termina en "Fondos buitre, inversores oportunistas, empresas de
  desocupación. Ellos ya tienen a sus expertos." y lleva encima el sello de STOP con "Ahora tú también."
  Botones: "Analiza tu situación" y "Pide tu cita gratuita".
- **Franja «Nuestro compromiso»** (justo debajo del hero, a todo el ancho, sobria pero visible): a quién ayudamos y que
  no representamos a quien ocupa ilegalmente la vivienda de un particular.
- **Quiénes somos en breve**: qué hacemos y de qué lado estamos (3-4 líneas). Enlace a Quiénes somos.
- **Tu situación**: los 6 perfiles como tarjetas grandes clicables que llevan directas al cuestionario (ver página 2).
- **Datos de confianza**: +15 despachos colaboradores · abogados con +25 años de ejercicio · toda España · respuesta en menos de 24 h.
- **Cómo trabajamos**: 3-4 pasos en una línea. Enlace a la página.
- **Preguntas frecuentes**: las 5 principales, desplegables. Enlace a la página.
- **Cierre**: llamada a la cita gratuita.
- El aviso de ocupación ya no es discreto: es la franja «Nuestro compromiso», que se repite en Quiénes somos y en el perfil 6.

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
