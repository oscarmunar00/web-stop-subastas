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
- **Hero**: TRES BOCETOS de portada distintos (cambio del 6 dic 2026: no tres subtítulos, sino tres portadas con su propio
  titular y su propio diseño), para que el cliente elija. Selector temporal en la vista previa, o `/`, `/?v=2`, `/?v=3`:
    1. «Que gane ~~el banco~~ quien vive en la vivienda» (la palabra tachada, efecto visual), con el subtítulo
       "Mientras los fondos buitre negocian con tu casa, nosotros negociamos por ti."
    2. «Te están acosando»: "¿Te están acosando el banco, los fondos buitre o los inversores?" + "Aquí empieza tu defensa."
       (idea del cliente; redacción abierta a cambios). Fondo gris oscuro con la señal de STOP.
    3. «Notificación judicial»: la portada se ve como una notificación en papel: "Fondos buitre, inversores oportunistas,
       empresas de desocupación. Ellos ya tienen a sus expertos." y un sello de STOP Subastas: "Ahora tú también."
  Botones: "Analiza tu situación" y "Pide tu cita gratuita".
- **Quiénes somos en breve**: qué hacemos y de qué lado estamos (3-4 líneas). Enlace a Quiénes somos.
- **Tu situación**: los 6 perfiles como tarjetas grandes clicables (ver página 2).
- **Datos de confianza**: +15 despachos colaboradores · abogados con +25 años de ejercicio · toda España · respuesta en menos de 24 h.
- **Cómo trabajamos**: 3-4 pasos en una línea. Enlace a la página.
- **Preguntas frecuentes**: las 5 principales, desplegables. Enlace a la página.
- **Cierre**: llamada a la cita gratuita.
- **Aviso discreto** (pie o cerca del cierre): no defendemos la ocupación ilegal ni a quien no quiere regularizar su situación.

## 2. Tu situación (`/tu-situacion/`)
Objetivo: portal de ayuda. El visitante entiende su situación y sus salidas ANTES de llamar.
Se vive como una sola herramienta:
1. Elige tu caso (6 perfiles).
2. Responde entre 6 y 9 preguntas sencillas por perfil (una por pantalla, barra de progreso, sin pedir datos personales).
3. Resultado: qué te está pasando, qué plazos corren, qué te va a llegar y qué salidas existen (siempre orientativo).
4. Cierre: "Cada caso tiene números distintos. Pide tu cita gratuita y lo vemos con los tuyos." + formulario corto.

Las preguntas, respuestas y resultados van en un archivo de datos (no en el código). Contenido: PENDIENTE.

Además, cada perfil tiene su página completa (para Google y para quien prefiere leer). Perfiles (actualizado 6 dic 2026):
- `/tu-situacion/propietario/` — Soy el propietario (firmé la hipoteca).
- `/tu-situacion/ex-propietario/` — Soy el ex propietario (la vivienda ya es del banco o de un fondo).
- `/tu-situacion/avalista/` — Soy avalista.
- `/tu-situacion/familiar-del-propietario/` — Soy familiar del propietario y vivo en la casa.
- `/tu-situacion/inquilino/` — Soy inquilino.
- `/tu-situacion/vivo-sin-contrato/` — Vivo en la vivienda sin contrato y quiero regularizar mi situación.
Estructura de cada una: qué te está pasando · plazos · qué esperar · posibles salidas · cómo te ayudamos · botón al diagnóstico · cita gratuita.

## 3. Cómo trabajamos (`/como-trabajamos/`)
Objetivo: quitar miedo e incertidumbre. Proceso paso a paso desde la cita gratuita hasta el acuerdo.
Sin honorarios ni forma de cobro. Textos: PENDIENTE.

## 4. Preguntas frecuentes (`/preguntas-frecuentes/`)
Objetivo: resolver dudas y dar confianza. Agrupadas por tema, desplegables, con buscador simple si es fácil.
Cada pregunta con un hueco preparado para un vídeo corto vertical de Óscar (oculto si no hay vídeo).
Para el lanzamiento: solo texto. Textos: PENDIENTE.

## 5. Quiénes somos (`/quienes-somos/`)
Objetivo: confianza y posicionamiento (100% del lado de los afectados).
- Por qué existe STOP Subastas.
- Fichas de equipo: Óscar y su socio (foto, nombre, cargo, 2 líneas). Preparado para añadir 2-3 colaboradores más adelante.
- Red de abogados colaboradores, sin nombres ni fotos (datos permitidos en CLAUDE.md).
- Aviso discreto sobre la ocupación ilegal.
Textos y fotos: PENDIENTE.

## 6. Contacto (`/contacto/`)
Formulario corto (nombre, teléfono, perfil, mensaje opcional, consentimiento de privacidad), teléfono, WhatsApp,
correo contacto＠stopsubastas.com, "te contactamos en menos de 24 h". Teléfono y WhatsApp: 603 67 80 93.
Los formularios (contacto y diagnóstico) envían los datos a contacto＠stopsubastas.com con un script PHP propio en Hostinger,
con antispam propio (campo trampa oculto y límite de envíos por IP), aviso breve de privacidad y casilla de aceptación sin marcar.

## Pie (todas las páginas)
Titular AyM Amana Abogados S.L., enlaces a aviso legal, privacidad y cookies (ya hechos, no reescribir), contacto.
