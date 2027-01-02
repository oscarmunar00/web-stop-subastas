# CLAUDE.md — Web de STOP Subastas (stopsubastas.com)

Lee este archivo entero antes de tocar nada. Es el contexto de negocio que no está en el código.
Si algo de la web contradice este archivo, manda este archivo.

## Quién es el cliente (el dueño de la web)
- Óscar Munar Gisbert ("Tito Paco"), director de STOP Subastas. No sabe editar webs: tú construyes y mantienes.
- STOP Subastas es una marca comercial. **Titular de la web: AyM Amana Abogados S.L.** (SL, no SLP), CIF B88655519,
  domicilio social Carrer Sant Bartomeu 35, local 57, 03560 El Campello (Alicante). Correo: contacto@stopsubastas.com.
- Teléfono y WhatsApp (confirmados por el cliente, 6 dic 2026): 603 67 80 93. Van en la web y en el aviso legal.
- Segundo teléfono (1 ene 2027, pedido por el cliente): 641 00 23 43 (`sitio.json` → telefono2). Sale junto al 603 en
  todos los sitios donde aparece el teléfono (cabecera en pantallas anchas, hero, casos, cierre, pie y Contacto). Los dos
  tienen WhatsApp (2 ene 2027, el cliente): en Contacto cada número lleva «Llamar» y «WhatsApp»; el botón flotante y el
  pie siguen con el 603. En Contacto cada número lleva al lado el nombre (pedido por el cliente): 603 Óscar Munar, 641 Outman Amal,
  con el mismo formato que el número (sitio.json → telefonoNombre, telefono2Nombre). La barra inferior del móvil («Llamar») y el aviso legal siguen solo con el 603: el aviso legal
  no se toca sin permiso del cliente.
- Nunca pongas a Óscar Munar como titular ni datos personales suyos en aviso legal, privacidad o pie.
- Hosting: Hostinger. Sin WordPress. Web estática. Solo en español.

## Qué hace STOP Subastas
- Intermediación entre deudores hipotecarios y entidades financieras o fondos, cobrando a éxito.
- Trabaja **de parte de quien vive en la vivienda en subasta o en ejecución** (propietario, inquilino, familiar u ocupante
  que quiera regularizar su situación) frente a fondos, inversores y subasteros.
- **No es un despacho de abogados**: se presenta como asesoría jurídica y financiera. La tramitación judicial la llevan
  despachos de abogados colaboradores.
- Posicionamiento decidido (23 nov 2026): **portal de ayuda para personas afectadas (tono de fundación) que a la vez se
  presenta como un despacho serio con servicios**.

## Equipo
- Equipo (6 dic 2026): **Óscar Munar Gisbert y Outman Amal, socios directores.**
- Óscar y Outman son juristas graduados en Derecho, ambos cursando el máster de abogacía. **Ninguno es abogado
  colegiado**: nunca presentarlos como abogados ni a STOP Subastas como despacho de abogados.
- Outman tiene amplia experiencia en el sector inmobiliario y la pone al servicio de los afectados, no de los
  inversores. Punto fuerte de la marca: están 100% del lado de las personas afectadas.

## Datos que SÍ se pueden afirmar (confirmados por el cliente)
- Más de 15 abogados colaboradores (no 50). **Nunca «despachos colaboradores»** (1 ene 2027, el cliente): STOP Subastas
  es a quien se dirige el cliente y trabaja con abogados colaboradores, no deriva a otros despachos. Evitar la palabra
  «despacho» para los colaboradores en toda la web (sí se puede usar para la oficina de STOP Subastas).
- Reseñas en Google (1 ene 2027, el cliente): tienen ficha de Google con unas 50 reseñas de 5 estrellas. Quiere que se vea
  en la web con el formato típico de Google (el cliente rechazó un primer sello pequeño en el hero y el pie por «cutre»).
  Hecho: sección «Reseñas de Google» en la portada, entre «Cuéntanos tu caso» y el cierre granate (caja con logo G,
  «Excelente», 5,0, estrellas doradas de Google, total y «Ver todas las reseñas en Google») y 3 tarjetas de reseñas; en
  Contacto, solo la caja resumen. Las estrellas doradas son otra excepción a los colores de marca (formato de Google).
  Las reseñas de las tarjetas son REALES y literales (las manda el cliente en capturas); 2 ene 2027: mientras no
  lleguen, sin tarjetas (solo el recuadro de Google, en horizontal), por decisión del cliente.
  **2 ene 2027 (después): el cliente pidió quitar el apartado de reseñas entero** (portada y Contacto); sitio.json →
  resenas.mostrar false. Los datos y el diseño se conservan por si lo quiere recuperar.
  Datos en `sitio.json` → resenas. «Cómo llegar» abre también la ficha.
- Cifras de la red (1 ene 2027, textos del cliente): en granate «+15 abogados colaboradores» (debajo «especialistas en
  ejecuciones hipotecarias, subastas BOE y desahucios») y «+25 años de ejercicio» (debajo «de los abogados senior que
  colaboran con nosotros»); «Universidad de Alicante» (debajo «colaboramos con abogados y docentes de la Universidad de
  Alicante»). La pregunta frecuente es «¿Sois un despacho de abogados?».
- Abogados colaboradores con más de 25 años de ejercicio (sin explicar el reparto económico).
- Colabora con abogados que son profesores de la Universidad de Alicante.
- Atiende en toda España: con cita online en toda España y de forma presencial en Alicante (8 dic 2026, palabras del
  cliente).
- Dónde se atiende (2 ene 2027, el cliente): prefiere decir «Alicante» antes que «El Campello» (también atienden en
  oficinas de Alicante). El Campello solo para la dirección de la oficina y su sección «Dónde estamos».
- Contacta en menos de 24 h.
- Datos de la práctica (2 ene 2027, el cliente, para las preguntas frecuentes): los procedimientos suelen durar de 2 a 4
  años; clientes que llevan más de 12 años en la vivienda gracias a la Ley 1/2013; indemnizaciones desde 5.000 hasta
  150.000 euros en los casos que han llevado.
- Preguntas de la portada (2 ene 2027, elegidas con el cliente, en este orden): ¿Por qué vinisteis a mi casa? · No puedo
  pagar la hipoteca, ¿voy a perder mi casa? · Mi casa ya se ha subastado, ¿todavía se puede hacer algo? · ¿Me pueden
  echar sin orden judicial? · ¿Cuánto cuesta la primera cita? (preguntas-frecuentes.json → principal 1 a 5).
- Preguntas frecuentes (2 ene 2027): 41, en 7 temas, con las respuestas dictadas por el cliente. Las normas citadas se
  comprobaron en el BOE (Ley 5/2019 art. 24; Ley 1/2013 art. 1, suspensión hasta el 15 de mayo de 2028; LAU arts. 13 y
  25; LEC arts. 607 y 695; Código Penal art. 172). Aprobadas por el cliente, incluida la preferencia del inquilino
  (art. 25 LAU) y «¿Por qué vinisteis a mi casa?» sin hablar de listados que venden los fondos (conviene que la lea un abogado).
- Más de 20 familias al mes (1 ene 2027: lo escribió el cliente en Quiénes somos, «damos servicio a más de 20 familias
  mensualmente»; el mismo texto dice que el equipo lo forman solo los dos socios fundadores).
- **Primera cita gratuita** (8 dic 2026: el cliente ya no ofrece «estudio del caso gratuito»; no quiere comprometerse a
  revisar gratis toda la documentación de un caso. Lo gratis es solo la primera cita. No volver a escribir «estudio
  gratuito» ni «valoración gratuita»). 1 ene 2027: después de la primera cita normalmente se pide una provisión de fondos
  para terminar de estudiar el caso; eso NO se explica en la web (no hablar de honorarios), pero ningún texto puede
  decir que estudiar el caso es gratis.

## Prohibido inventar
- Nada de cifras, años de experiencia, número de casos, testimonios, reseñas o casos de éxito que no estén en la lista
  anterior. (Ejemplos de lo que NO: "15 años protegiendo…", "familias que recuperaron…" con testimonios inventados.)
- Si falta un dato, deja un hueco visible marcado como PENDIENTE y pregúntalo.
- No poner precios ni honorarios en la web (de momento).

## Mensajes obligatorios
- Aviso de ocupación (6 dic 2026): ya no es discreto. Va en la franja «Nuestro compromiso» (9 dic 2026: tarjeta blanca con marco fino
  granate y un sello octogonal STOP con escudo sobre el borde; las dos frases enfrentadas, «Ayudamos…» con un visto y
  «No representamos…» en negrita granate con una equis; en columnas en ordenador, una sobre otra en el móvil) justo bajo el hero, y se repite en Quiénes somos y en el perfil 6. El cliente quiere la frase completa (probó
  a dejar solo la segunda y no le gustó; el 7 dic 2026 cambió «quieren» por «necesitan» y quitó «y residentes»): «Ayudamos a familias que necesitan regularizar su situación
  frente a bancos, fondos e inversores. No representamos a quien ocupa ilegalmente la vivienda de un particular.»
  No confundir con plataformas tipo "Stop Desahucios".
- Tono: combativo y claro, del lado de quien vive en la vivienda. El cliente decide usar expresiones como "fondos buitre"
  y hablar del acoso que sufren sus clientes.
- Titular de referencia: «Que gane ~~el banco~~ tu familia». La palabra tachada rota entre «el banco», «el fondo buitre»
  y «el inversor».
- Llamada a la acción: **primera cita gratuita**. No explicar honorarios ni forma de cobro en la web.
- NO hay página de "Comprueba que somos nosotros" (descartada). Tampoco la pregunta frecuente «¿Cómo sé que sois de fiar?»
  (quitada el 1 ene 2027: el cliente cree que genera más inseguridad).

## Cliente objetivo (el visitante)
- Persona que vive en una vivienda con préstamo hipotecario impagado, en ejecución o en subasta, a menudo tras recibir una
  visita en persona del equipo. Llega con miedo y desconfianza: la web debe dar confianza y valor solo por leerla.
- Otros llegan por publicidad y llaman directamente. Más adelante: Google Ads y contenido orgánico.

## Estructura que pide el cliente
- Multipágina de verdad. **No una landing**: la portada no puede ser un único scroll largo que lo cuente todo.
  Reglas para que no acabe siendo una landing:
  - Cada página es un archivo/ruta propia con un solo objetivo. Nada de secciones con anclas (#) en una sola página.
  - La portada hace de recibidor y reparte al visitante hacia la página que le toca. **Cambio pedido por el cliente
    (6 dic 2026, revisión de la portada)**: la portada ya no es corta. Lleva el cuestionario dentro (se abre en la misma
    página) y un Quiénes somos en corto (solo el titular y las cifras de la red de colaboradores; la carta del fundador
    y la foto de los socios viven en Quiénes somos, 7 dic 2026). Cada bloque sigue enlazando a su página. El botón «Analiza tu situación» del hero baja a «Cuéntanos tu caso» (#tu-caso).
  - Menú de navegación real con las páginas; cada página interior tiene contenido propio y suficiente.
  - Antes de diseñar nada, presenta el mapa de páginas (ruta, para quién, objetivo, contenido) y espera aprobación.
- Mapa de páginas (cerrado el 6 dic 2026; detalle en `Mapa de paginas.md`):
  1. Inicio: hero impactante, breve presentación (qué hacemos, quiénes somos), acceso a "Tu situación", resumen de
     cómo trabajamos, preguntas más frecuentes y llamada a la cita gratuita. Cada bloque resume y enlaza a su página.
  2. Tu situación: portal de ayuda. El visitante elige su perfil y ve lo que suele pasar y las posibles salidas (siempre
     orientativas), y cierra pidiendo cita gratuita (2 ene 2027: sin cuestionario). Cada
     perfil tiene también su propia página con contenido completo. Perfiles (6, actualizado 6 dic 2026):
     1. Soy el propietario (firmé la hipoteca)
     2. Soy el ex propietario (la vivienda ya es del banco o de un fondo)
     3. Soy avalista
     4. Soy familiar del propietario (2 ene 2027, el cliente; antes «… y vivo en la casa»)
     5. Soy inquilino
     6. Vivo en la vivienda sin contrato y quiero regularizar mi situación
     Debajo de cada caso, una línea (2 ene 2027, pedido por el cliente; perfiles.json → resumen): 1 «Firmé la hipoteca y
     tengo cuotas sin pagar.», 2 «La vivienda ya es del banco o de un fondo.», 3 «Avalé la hipoteca de otra persona y me
     reclaman la deuda.», 4 «La vivienda es de un familiar y vivo en ella.», 5 «Vivo de alquiler en una vivienda que va a
     ser subastada.», 6 sin frase.
  3. Cómo trabajamos.
  4. Preguntas frecuentes: en texto para el lanzamiento, con hueco por pregunta para un vídeo corto de Óscar.
  5. Quiénes somos: equipo con fichas (lanzamiento: Óscar y Outman; quizá 2-3 colaboradores más adelante). Abogados
     colaboradores mencionados sin nombres ni fotos; franja «Nuestro compromiso» sobre la ocupación ilegal.
  6. Contacto y páginas legales en el pie. Los formularios (contacto y diagnóstico) envían los datos de verdad a
     contacto@stopsubastas.com con un script PHP propio alojado en Hostinger (`enviar.php`), sin servicios externos.
     Antispam propio: campo trampa oculto y límite de envíos por IP. Al pie de cada formulario, aviso breve de
     privacidad y casilla de aceptación sin marcar.
- Sin blog de artículos por ahora, pero sí la página «Información y guías» (9 dic 2026, ver Decisiones). Vídeos solo en
  la web (no redes de momento).
- El cliente quiere poder cambiar él mismo frases pequeñas: los textos deben vivir en archivos de contenido sencillos,
  separados del diseño.

## Decisiones ya tomadas (no volver a plantearlas salvo que el cliente lo pida)
- Portada (6 dic 2026): titular "Que gane ~~el banco~~ tu familia" (el banco tachado, "tu familia" en granate cursiva),
  subtítulo (9 dic 2026, elegido por el cliente) "Mientras los fondos buitre negocian con tu casa, nosotros negociamos por ti." (acortado
  por el cliente desde la vista previa el 9 dic; antes terminaba en «para que vuelvas a vivir tranquilo».) (se probó «Vuelve a vivir con total tranquilidad.» como frase aparte y el cliente vio
  demasiado mensaje; queda integrada en el subtítulo. Una sola promesa en el hero: el titular). Al lado, la hoja de juzgado de primera
  instancia (cédula de notificación y requerimiento ilustrativa, sin juzgado ni número reales) con un sello STOP de tinta
  encima: granate algo transparente pero nítido y bien entintado, como un sello de goma recién puesto (octógono con doble
  borde y STOP; no con la intensidad del logo), algo girado abajo a la derecha del todo, sobre la firma, y cae sobre el papel
  al cargar la página (7 dic 2026; el cliente rechazó la primera versión con grano por parecer vieja y sin tinta). En la hoja, «señalándose subasta pública» va con subrayador
  amarillo bien centrado en la línea (pedido por el cliente; es la única excepción a los colores de marca). Debajo del hero,
  «Nuestro compromiso». El 7 dic el cliente no quería fotos del equipo en la portada; el 8 dic pidió la foto de los dos socios en «Quiénes somos en corto». Descartados los bocetos "Te están acosando" y "Notificación" como portada completa.
- Textos de la portada: entregados por el cliente el 6 dic 2026 y aplicados literales en `contenido/inicio.json`.
  Los textos que entrega el cliente se ponen tal cual, sin cambiar palabras.
- Los 4 pasos de "Cómo trabajamos": Cita gratuita · Análisis y propuesta · Valoras las opciones · Negociamos hasta resolverlo
  (6 dic 2026: el cliente pidió que los títulos se entiendan solos; los títulos 3 y 4 son propuesta de Claude, por revisar).
- Rediseño profesional (7 dic 2026; su parte visual la sustituye la «web nueva» de más abajo). El cliente dijo que la portada tenía demasiado texto y no le gustaba cómo se veía, y
  pidió expresamente que Claude decida el diseño como lo haría un profesional, sin seguir al pie de la letra sus
  indicaciones de diseño (el contenido y las reglas de negocio sí mandan). Criterios, para toda la web:
  - Poco texto en la portada (unas 300 palabras): cada bloque con una sola tarea; lo largo vive en su página.
  - Un solo eje: contenido alineado a la izquierda; centrado solo en «Nuestro compromiso».
  - Fondos blanco y gris muy claro alternos; el granate para subrayar y para el panel de cierre (redondeado, con un
    degradado suave). Oscuro solo en el pie. Sin numeración «01, 02…» ni raya lateral en las cabeceras.
  - Fotos reales del equipo: solo en Quiénes somos (junto a la carta y en las fichas); el hueco está preparado y se
    ponen al final. En la portada no van fotos del equipo.
  Orden (7 dic 2026, pedido por el cliente). Menú (desplegable desde el 8 dic): Inicio · Quiénes somos · Cómo trabajamos · Tu situación · Preguntas
  frecuentes · Información y guías (9 dic) · Contacto. Portada, en el mismo orden salvo que el contacto (cierre granate) va antes de las preguntas:
  hero → Nuestro compromiso → Quiénes somos en corto → Cómo trabajamos → Cuéntanos tu caso → cierre granate → Preguntas.
  - Pie (7 dic 2026, el cliente pidió quitar las listas de páginas y de perfiles): sobrio, de despacho. Arriba, logo
    y aviso de ocupación a la izquierda (1 ene 2027: el cliente quitó la frase «STOP Subastas es una marca comercial de
    AyM Amana Abogados… no un despacho de abogados…»; `sitio.json` → pie.naturaleza vacío); contacto a la derecha (teléfono grande, WhatsApp, correo).
    Abajo, una línea con © titular, CIF y domicilio, y los enlaces legales. Sin menú repetido.
    2 ene 2027 (pedido por el cliente): logo en su versión para fondo oscuro (`marca/logo-horizontal-claro.svg`: casa y
    «Subastas» en blanco, señal STOP granate con letras blancas y la palabra «STOP» en el mismo granate de la señal (algo más claro que el del
    logo, #a61e22, para leerse sobre el gris oscuro),
    pedido por el cliente), sin recuadro blanco; en el centro, columna «Dónde
    atendemos» («Con cita online en toda España y de forma presencial en Alicante.» y «Cómo llegar»; sitio.json → pie).
  - Hero: titular y hoja forman una sola pieza centrada en la pantalla (7 dic 2026, pedido por el cliente; el texto
    sigue alineado a la izquierda y «Asesoría jurídica y financiera» se queda encima del titular). Titular (con el tachado que rota y la raya centrada en la palabra), subtítulo, «Analiza tu situación» y el
    teléfono como segundo botón, garantías; a la derecha (debajo en móvil) la hoja de juzgado de primera instancia.
  - Quiénes somos en corto: solo el titular, «Conoce quiénes somos» y las 4 cifras de la red de colaboradores. Nada de
    carta ni párrafos: eso está en la página Quiénes somos, con la foto de los dos socios al lado de la carta.
  - Cuéntanos tu caso: 6 botones grandes con el nombre completo de cada caso; cada uno lleva a la página de su caso
    (2 ene 2027: sin cuestionario). Debajo, «¿Prefieres hablar con nosotros?» con teléfono y WhatsApp.
  - Cómo trabajamos: la barra avanza con el scroll y enciende los pasos 1 → 4.
  - Preguntas: título a la izquierda y desplegables a la derecha.
  - Cierre: panel granate; «Cada día que pasa, el banco gana terreno.» en grande y el resto de la frase más pequeño;
    al lado, cita gratuita, WhatsApp y teléfono.
- Portada como obra, «papel y tinta» (DESCARTADA el 8 dic; 7 dic 2026, el cliente pidió «una obra de arte» y que vaya fluida): plan en
  `docs/PLAN-PORTADA-OBRA.md`. Todo lo que se mueve es tinta sobre papel: el titular sube por líneas, la hoja del juzgado
  se posa sobre otra hoja, pasa el subrayador, cae el sello y el papel acusa el golpe (en el móvil, cuando la hoja se ve);
  en ordenador la hoja se inclina con el ratón. Cada sección entra al verse (encabezados con máscara, escudo que se
  estampa, cifras reales que cuentan, pasos que se sellan, casos escalonados, sello en relieve que gira en el panel
  granate, preguntas que se abren con suavidad), línea de lectura en la cabecera y fundido entre páginas. Reglas: sin
  librerías, solo transform/opacity/clip-path, todo visible sin JavaScript y quieto con «reducir movimiento»; no empeorar
  la carga (medido: 1,4 s en móvil lento, 0 saltos; lo nuevo pesa 3,7 kB comprimido).
- **Web nueva «De la sombra a la luz» (7 dic 2026; DESCARTADA el 8 dic, ver la entrada siguiente)**. El cliente pidió «una revisión de 0»: coger la web como base
  mínima y crear una nueva, «una pedazo de obra de arte digital», muy superior, aunque no se parezca a la anterior.
  Plan y criterios en `docs/PLAN-PORTADA-OBRA.md`. Sustituye a los criterios visuales del rediseño anterior (fondos
  claros alternos, «oscuro solo en el pie», panel de cierre redondeado); el contenido, el orden y las reglas de negocio
  no cambian. La idea: la web arranca en grafito (el miedo del visitante) y se abre al blanco del papel (nosotros);
  el granate es la tinta.
  - Cabecera siempre sobre grafito (logo en versión clara: casa blanca, octógono granate, letras blancas); transparente
    sobre el hero y sólida al bajar; menú de móvil a pantalla completa.
  - Portada: hero en grafito a pantalla completa (titular enorme; «tu familia» en blanco cursiva con tinta granate
    debajo; la hoja del juzgado bajo un foco) → un gran sello STOP cae y, al bajar, se abre como una ventana octogonal a
    la luz con «Nuestro compromiso» → Quiénes somos con una frase grande y las cifras reales enormes → Cómo trabajamos
    con los 4 pasos en horizontal en ordenador (la sección se queda fija) y en vertical en el móvil → «Cuéntanos tu
    caso» como índice de 6 filas grandes que se entintan de granate (el cuestionario sigue empezando ahí) → cierre a
    sangre en granate con la frase que se enciende palabra a palabra → preguntas.
  - Páginas interiores: cabecera en grafito con titular grande y el octógono de marca de agua; contenido en blanco;
    banda granate a sangre antes del pie. Pie en grafito con el teléfono enorme.
  - Sin numeración «01, 02…» en tarjetas ni bloques (sí los números 1–4 de los pasos).
  - Reglas técnicas: sin librerías, solo transform/opacity/clip-path; sin JavaScript o con «reducir movimiento» todo se
    ve quieto y completo. Medido: 1,7–1,8 s hasta verse en móvil lento simulado, 0 saltos.
- **Vuelta a la versión del 7 dic + apertura STOP (8 dic 2026, pedido por el cliente)**. El cliente prefiere el diseño
  de la versión que se envió en el traspaso del 7 dic (commit 02603da) y pidió quedarse con ese diseño tal cual y
  añadirle solo el efecto del sello de la «web nueva» como forma de abrir la portada. Se descartan la «web nueva» y
  «papel y tinta» (siguen en el historial: commits 4b52b42 y e0f7355). La apertura: al entrar en la portada la pantalla
  está en grafito y cae un gran sello STOP; al deslizar (rueda, dedo o teclado), el sello crece y se abre como una
  ventana octogonal que deja ver la portada, que no se mueve mientras tanto; después el sello de la hoja del juzgado
  cae sobre el papel. Un gesto corto basta: pasado un poco, se abre sola. No aparece si se prefiere sin movimiento,
  si se entra a un punto concreto de la portada (#…) ni sin JavaScript. Solo en la portada.
  2 ene 2027 (pedido por el cliente, segunda versión del día): la apertura usa el logo original TAL CUAL, con sus
  colores (casa gris oscuro, STOP granate, «STOP» granate y «Subastas» gris, `marca/logo-completo.svg`) sobre fondo
  blanco, como en sus tarjetas (el cliente rechazó la versión en blanco sobre grafito). El logo aparece con un fundido
  suave; al deslizar, la vista se acerca a la señal STOP y, a partir de un tercio del recorrido, la portada aparece a
  través del octógono, que crece hasta cubrir la pantalla.
- **Modo edición en la vista previa (8 dic 2026, pedido por el cliente)**. En el artefacto de vista previa
  (slug ac04f9ee-327a-4215-8822-ccd20cf79004) hay un botón «Editar textos»: el cliente cambia cualquier texto en la
  propia página y se guarda solo en la base de datos del artefacto (colección `cambios`: pagina, original, nuevo,
  estado «pendiente»). En Quiénes somos puede subir la foto de los socios en el despacho (documento `fotos/socios`,
  con el id del archivo subido). El modo edición solo existe en la vista previa: se genera con `npm run artefacto`
  (EDITOR=1 PREVIEW=1, añade `assets/editor.js`); nunca va en la web de Hostinger. Cuando el cliente diga «aplica mis
  cambios»: leer `cambios` y `fotos` con las herramientas del artefacto, pasar cada texto a `contenido/*.json`
  (respetando las marcas ** ~~ * que el editor no muestra; las páginas legales no se tocan sin permiso), guardar la
  foto en `src/assets/fotos/` y ponerla en `quienes-somos.json` → porQue.foto.src, compilar, comprobar, publicar la
  vista previa con `npm run artefacto` y marcar cada cambio como «aplicado» (o borrarlo). Después, poner la hora en
  `src/editor/editor.js` → APLICADOS_HASTA (2 ene 2027): el editor no vuelve a pintar cambios anteriores a esa hora,
  porque la app de Claude puede guardar copias antiguas de la base de datos.
- **Cabecera y encuadre de la portada (8 dic 2026, pedido por el cliente)**. Sin pestañas en la barra superior: botón
  «Menú» que despliega todas las páginas (y la cita gratuita). Desde la segunda petición del 8 dic: logo a la izquierda
  y, arriba a la derecha, teléfono, «Pide tu cita gratuita» y «Menú» (el desplegable se abre hacia la derecha). El
  titular «Que gane tu familia» algo más grande; la columna del texto mide lo que el titular, para que titular y hoja
  queden como una pieza centrada. En ordenador el hero (titular + hoja) cabe entero en la primera pantalla y queda
  centrado en vertical y horizontal; el titular y la hoja se ajustan también al alto de la ventana.
- **Quiénes somos en corto con foto (8 dic 2026, pedido por el cliente)**: en la portada, la foto de Óscar y Outman a
  la izquierda (formato apaisado, con sus nombres y «Socios directores» encima) y a la derecha titular, «Cuando hay que
  ir al juzgado, no vas solo.», las 4 cifras reales y «Conoce quiénes somos». La foto se sube desde la vista previa
  (documento `fotos/portada`; si no hay, se usa `fotos/socios`) y en la web real va en `inicio.json` →
  quienesSomos.foto.src (vacío = la misma foto que en Quiénes somos).
- **Hoja del juzgado en el móvil (8 dic 2026, pedido por el cliente)**: es solo decoración, sin pregunta ni texto
  alrededor (el cliente rechazó convertirla en una sección). Por debajo de 1000 px se ve como una miniatura de la misma
  hoja del ordenador (misma maqueta, reducida), pequeñita a la derecha del titular y por detrás de él, como fondo,
  ladeada (segunda petición del 8 dic). Al tocarla se amplía en el centro de la pantalla sobre un velo gris y al tocar
  otra vez (o deslizar) vuelve a su sitio (tercera petición: «no quiero que se modifique nada más»). Desde la cuarta
  petición del 8 dic, también en ordenador: clic en la hoja la amplía en el centro (unos 700 px) y clic o Esc la devuelve.
- **Dónde estamos (8 dic 2026, pedido por el cliente)**: en Contacto y en Quiénes somos, sección con la dirección
  de la oficina (domicilio de sitio.json), enlace «Cómo llegar» a Google Maps (solo enlace, sin mapa incrustado, para no
  meter cookies de terceros) y 3 huecos de fotos del despacho que el cliente sube desde la vista previa (documentos
  `fotos/despacho-1..3`); en la web real van en `contacto.json` → ubicacion.fotos[i].src. Textos: PROPUESTA.
  Mapa de Google (segunda petición del 8 dic: «quiero que se vea el mapa»): va al lado del texto. La Política de cookies
  dice que la web no usa cookies de terceros sin pedir permiso, así que el mapa se carga al pulsar «Ver el mapa» (con un
  aviso de una línea) y se recuerda durante la visita. Tercera petición del 8 dic: el cliente quiere «el típico mapita
  de Google Maps que te sale directamente». Ya sale directo en la vista previa en Chrome (PREVIEW=1, los HTML sueltos);
  en la web de Hostinger sale directo cuando `contacto.json` → ubicacion.mapaDirecto sea true, y eso exige cambiar antes
  la Política de cookies (pendiente del permiso del cliente). En el artefacto no se puede ver ningún mapa (no deja
  cargar otras webs): se muestra un aviso.
- **Quiénes somos rehecha (8 dic 2026, pedido por el cliente)**: cabecera con titular a la izquierda y foto del
  despacho a la derecha (`quienes-somos.json` → cabecera.src; desde la vista previa, documento `fotos/qs-cabecera`);
  «Por qué existe STOP Subastas» como nota del fundador (hoja blanca, capitular, la frase «Una casa no es un activo
  más.» en grande y firma), con la foto de los dos socios al lado; texto sin dos puntos (al cliente no le gustan en sus
  redacciones). Equipo de 4 personas: Óscar, Outman y 2 fichas PENDIENTES (nombre, cargo, texto y foto); fotos de
  ficha en equipo.fichas[i].foto o desde la vista previa (`fotos/equipo-1..4`). Después, la red de abogados, Dónde
  estamos (con mapa) y Nuestro compromiso.
- **Por qué existe STOP Subastas y equipo (1 ene 2027, pedido por el cliente)**: ya no es «Nota del fundador». Es la
  historia de los dos socios (empezaron los dos igual), en plural, con la etiqueta «Nuestra historia» y firmada por
  «Óscar Munar Gisbert y Outman Amal · Socios fundadores y directores»; en ordenador, la foto de los dos va en vertical
  al lado, sin pie. Segunda versión del mismo día (el cliente: la foto fija al lado «no está integrada»): la foto va
  a lo ancho como cabecera de la propia hoja y la historia debajo, en una columna centrada. Tercera versión (1 ene 2027, el cliente):
  sin foto, solo la hoja centrada (porQue.conFoto false); la letra inicial ya no ocupa dos líneas, solo algo más grande
  en la primera. Frase destacada del cliente: «Tu vivienda no es un activo cualquiera.» Equipo: solo los dos socios (se quitan las 2 fichas PENDIENTES), con fotos individuales recortadas
  de la foto de los socios (`fotos/oscar.webp`, `fotos/outman.webp`); el texto del equipo habla de los dos socios
  graduados en Derecho junto a los abogados colaboradores. Esto sustituye al «equipo de 4» de entradas anteriores.
- **Foto de los socios (21 dic 2026, entregada por el cliente)**: Óscar y Outman delante del logo luminoso, en
  `src/assets/fotos/socios.webp` (quienes-somos.json → porQue.foto.src). Sale en Quiénes somos y en «Sobre nosotros» de la
  portada; en la portada el nombre va debajo de la foto, no encima, para no tapar a nadie.
- **Fotos del despacho (1 ene 2027, entregadas por el cliente)**: solo en Quiénes somos. Cabecera: desde la segunda
  petición del 1 ene, la foto de los dos socios bajo el letrero (`fotos/socios.webp`), apaisada y con los nombres debajo;
  la del despacho con el letrero (`fotos/despacho-cabecera.webp`) ya no sale en la cabecera; en «Dónde estamos» de Quiénes somos, las 3 fotos (la oficina con el logo,
  el despacho del letrero y la sala de espera; `contacto.json` → ubicacion.fotos). En Contacto, «Dónde estamos» va sin fotos (solo texto y mapa). La foto de
  los socios sigue en Quiénes somos junto a la nota del fundador y en la portada.
- **Información y guías (9 dic 2026, pedido por el cliente; 1 ene 2027: los PDF no se suben de momento, las guías salen
  como «Próximamente» sin marca PENDIENTE); 2 ene 2027: se publica así, con «Próximamente», y las guías se harán con calma más adelante)**: página `/informacion-y-guias/` en el menú, entre
  Preguntas frecuentes y Contacto. Una guía en PDF descargable (gratis, sin pedir datos) por cada una de las 6
  situaciones; los PDF los hace el cliente aparte. Textos en `contenido/guias.json` (PROPUESTA). Para publicar una guía:
  PDF en `src/assets/guias/` y su nombre en guias[i].pdf; vacío = «Próximamente». Cada página de situación enlaza a su
  guía. Las guías son información orientativa: conviene que las revise el cliente o un abogado colaborador.
- **Versión del amigo diseñador (10 dic 2026, repo público digitaliate/stopsubastas-web, solo HTML compilado)**: pasada
  de diseño «El expediente» (esquinas rectas, filetes en vez de sombras, octógono de marca) y repaso de copy. El cliente
  quiere mantener partes del diseño y retocar otras (lista pendiente). Decidido el 15 dic: los textos visibles de la
  portada que cambió NO se aplican (se queda «Asesoría jurídica y financiera» y los textos del cliente); los títulos de
  pestaña para Google se revisarán con el SEO. El equipo sigue siendo de 4 (él quitó las 2 fichas pendientes: no).
- **Inversión social (15 dic 2026)**: NO es una página ni un apartado del menú. Como mucho, una mención breve y
  transparente dentro de Cómo trabajamos o Quiénes somos que explique que algunas operaciones se financian. Nunca cifras
  de rentabilidad ni promesas (publicidad de inversiones regulada; que lo revise un abogado colaborador).
- **Sistema de trabajo (15 dic 2026, palabras del cliente)**: dos salidas principales. O te quedas / recuperas la
  vivienda porque te negociamos la deuda y puedes pagarla, o te conseguimos el mejor acuerdo para que te vayas con el
  dinero en el bolsillo. El cliente no quiere explicarlo en la web general: va en el resultado de cada cuestionario y en
  las guías.
- **Sin cuestionario (2 ene 2027, el cliente: los cuestionarios le parecían mediocres; propuso en su lugar explicar lo
  que suele pasar y las salidas de cada caso)**: Tu situación muestra los 6 casos, cada uno con «Lo que suele pasar»
  (perfiles.json → bloques.pasando) y «Posibles salidas» (bloques.salidas) y enlace a su página, y al final el
  formulario de cita. En la portada, «Cuéntanos tu caso» son los 6 botones, que llevan a la página de cada caso. El
  formulario de cita lleva la pregunta opcional «¿Qué es lo último que te ha llegado?» (contacto.json →
  formulario.ultimoOpciones): las respuestas de juzgado, fechas o embargo ponen [URGENTE] en el asunto del correo. Desde
  la página de un caso, «Pide tu cita» abre Contacto con la situación ya elegida. El cuestionario sigue en
  diagnostico.json y en el código, sin usar, por si se recupera. Esto sustituye a la entrada siguiente.
  2 ene 2027 (después): el cliente decide rehacer el cuestionario «bien», caso por caso, empezando por el propietario,
  con lo que cuenta en audios (se apunta en `docs/cuestionario-entrevista.md`). Método: de atrás hacia delante (primero
  los resultados, después las preguntas que llevan a ellos). **Propietario hecho (2 ene 2027)**: 5 preguntas y 5
  resultados propios (subasta señalada → «llámanos ahora»; ya subastada → respuesta del ex propietario; vale más; debe
  lo mismo o más; no sabe), con párrafos que se añaden según las respuestas y un cierre común. Va dentro de la página
  del caso (sección #analiza) y Tu situación enlaza a él. Textos en diagnostico.json → perfiles.propietario. Los demás
  casos siguen con el cuestionario corto anterior hasta rehacerlos.
- **Vuelta al cuestionario (2 ene 2027, el cliente: «volvamos a lo que era hacer el cuestionario completo», no solo
  información genérica)**: en la portada, los 6 botones de «Cuéntanos tu caso» abren el cuestionario ahí mismo; en Tu
  situación, arriba el cuestionario (eliges caso y respondes) y debajo «Lo que suele pasar en cada caso» con «Analiza tu
  caso» (abre el cuestionario de ese caso) y «Todo sobre tu caso»; en la página de cada caso, la sección «Analiza tu caso»
  con su cuestionario. Todos terminan en el resultado y el formulario. Esto sustituye a «Sin cuestionario».
- **Ex propietario hecho (2 ene 2027)**: se da por hecho que vive en la casa (no se pregunta). 4 preguntas (lo último que
  ha llegado, qué quiere, si le reclaman deuda, si hay personas vulnerables o ingresos bajos) y 4 resultados (fecha de
  lanzamiento → «llámanos ahora»; quedarse; irse; no lo tiene claro). Idea clave del cliente: vivir en la casa (la
  posesión) tiene valor económico; da igual quién se quedó la casa. Se citan normas reales (Ley 1/2013, Segunda
  Oportunidad); el cliente quiere ir mencionando la normativa que les protege.
- **Propietario, ajustes aprobados (2 ene 2027)**: «Cartas, llamadas o visitas del banco»; pregunta del valor «Si vendieras
  hoy tu casa, ¿te llegaría para pagar toda la hipoteca?»; el texto de «otras deudas» cambia según el resultado
  (respuesta → añadePor). El cliente aprobó todos los textos del propietario.
- **Avalista hecho (2 ene 2027)**: 3 preguntas (pedido por el cliente: relación con quien firmó la hipoteca, si sigue
  teniendo relación, si tiene patrimonio que proteger; no se pregunta lo último que ha llegado) y 3 resultados (con contacto → reunión con el propietario; sin contacto → proteger su
  patrimonio con un abogado colaborador senior; sin bienes → Segunda Oportunidad). Cierre: la cláusula abusiva que
  puede liberar al avalista.
- **Familiar del propietario hecho (2 ene 2027)**: 3 preguntas (relación, si el propietario sigue en vida, qué acuerdo
  tienen para vivir en la casa) y 2 resultados (en vida → dejarlo todo documentado con el propietario; fallecido → reunir
  a los herederos, y normativa de vivienda habitual frente a desahucios).
- **Inquilino hecho (2 ene 2027)**: 4 preguntas (qué quiere hacer, contacto con el propietario, cuándo firmó el contrato,
  si tiene copia) y 4 resultados (comprar con descuento; seguir de alquiler, la subasta no acaba con un contrato bien
  hecho; irse con indemnización; no lo tiene claro). Idea clave: el contrato de alquiler tiene valor económico.
- **Vivo sin contrato hecho (2 ene 2027)**: 3 preguntas (de quién es la vivienda, qué quiere, si se han puesto en contacto)
  y 5 resultados (particular → «Este caso no lo llevamos», sin formulario; alquiler; comprar; irse; no lo tiene claro).
  Empieza por el porqué: la vivienda es un bien de primera necesidad, no juzgamos a nadie. Realismo: no pagar nada y que
  nadie moleste no es viable.
- **Urgencias del avalista y del familiar (2 ene 2027, aprobado por el cliente)**: última pregunta (avalista: fecha de
  subasta o embargo; familiar: fecha de subasta o para dejar la vivienda). Si la hay, termina en «Hay que moverse ya»
  con el horario y «llámanos ahora».
- **Revisión externa del cuestionario (2 ene 2027, aprobada por el cliente)**: inquilino y vivo sin contrato tienen aviso
  urgente (fecha para dejar la vivienda); en vivo sin contrato, «De un particular, y le pago un alquiler» sigue el
  cuestionario y solo «…y no le pago nada» termina en «Este caso no lo llevamos»; una demanda no es urgente, pero se
  añade que tiene plazos. No se suavizan los títulos ni se quita el párrafo común (decisión del cliente).
- **Segunda revisión externa (2 ene 2027; el cliente deja que decida Claude)**: quien tiene fecha de subasta o de
  lanzamiento responde además «¿Cuándo es?» (48 horas · esta semana · este mes · más de un mes · no lo recuerda; va en
  el correo); «compensación» en vez de «indemnización» en toda la web (no promete un derecho); el inquilino ya no oye
  que la subasta «no acaba con tu contrato» (art. 13 LAU: 5 o 7 años en contratos desde marzo de 2019); Ley 1/2013 →
  «Comprobamos si cumples los requisitos y lo pedimos a tiempo»; en vivo sin contrato solo «…y entré sin su permiso»
  queda fuera («…que me deja vivir aquí» sigue). No se cambian avalista, títulos ni «¿Qué te gustaría?» del propietario.
- **Tercera revisión externa (2 ene 2027; el cliente deja que decida Claude)**: formulario (un envío rápido ya no se
  descarta en silencio, va con [REVISAR: POSIBLE SPAM]; el tiempo se mide en el navegador; el formulario se puede volver a
  usar tras «Empezar de nuevo»); «¿Cuándo es?» con 48 h · 3-7 · 8-15 · 16-30 · +30 días · no lo recuerda, y [FECHA: …] o
  [FECHA: PLAZO JUDICIAL] en el asunto; diez días hábiles para oponerse (LEC 556 y 557) y diez días para presentar
  títulos (LEC 661) en las respuestas de papeles del juzgado (también avalista y familiar); propietario pregunta «¿Vives
  en esta casa?» (en lugar de «otra vivienda»); avalista pregunta primero «¿Qué firmaste?» (su casa como garantía);
  inquilino: la fecha del contrato cambia el texto (5 y 7 años, art. 13 LAU); vivo sin contrato: «De un inversor o de
  alguien que la compró en una subasta» y solo «De una familia o un particular, y entré sin su permiso» queda fuera; el
  discurso contra bancos y fondos solo sale si la casa es suya; títulos que prometían un resultado, cambiados; nada de
  «tramitamos»: con abogados colaboradores; ex propietario sin preguntar por discapacidad; debajo de cada resultado,
  cita, teléfono y WhatsApp (urgentes: teléfono primero); «¿Tu caso es otro…?» bajo los 6 casos; botón «Analiza tu
  caso» en la cabecera de cada caso. Los urgentes citan el Real Decreto-ley 29/2026
  (ver «Normas que se citan»). FAQ corregidas (Segunda Oportunidad como pidió
  el cliente, nómina con el RDL 8/2011, subida del alquiler art. 18 LAU, preferencia de compra, parar la subasta sin el
  art. 655 bis anulado, papel del juzgado con sus plazos, «¿Por qué vinisteis?» igual que la política de privacidad).
- **Normas que se citan (2 ene 2027, el cliente: «solo esas dos»)**: la Ley 1/2013, de protección a los deudores
  hipotecarios (suspensión de lanzamientos de familias vulnerables; sin fechas de vigencia), y la Ley de Segunda
  Oportunidad. No citar otras sin permiso.
  2 ene 2027 (el cliente: «sí citarlo»): también el Real Decreto-ley 29/2026 (art. 2, suspensión de desahucios de
  personas vulnerables sin otra vivienda, sobre todo si demanda un fondo; convalidado, BOE-A-2026-23755), solo en los
  resultados urgentes de ex propietario, familiar, inquilino y vivo sin contrato.
- **Párrafo común a los 6 casos (2 ene 2027, el cliente)**: diagnostico.json → cierreComun (cómo actuar cuando llaman a
  la puerta, con quién hablar, qué información dar). Los 6 casos tienen ya su cuestionario propio; los resultados
  generales de diagnostico.json quedan sin usar.
- **Horario de atención (2 ene 2027, el cliente)**: lunes a viernes de 9:00 a 20:00, sábados de 10:00 a 14:00; WhatsApp
  abierto las 24 horas (sin garantizar respuesta inmediata). sitio.json → empresa.horario. Sale en Contacto y en el pie.
- **Cuestionario corto (2 ene 2027, SUSTITUIDO el mismo día por la entrada anterior)**:
  de 3 a 4 preguntas por caso, una por pantalla, sin datos personales ni cantidades. El resultado no adivina la solución:
  repite lo que ha contado («Nos cuentas que…») y da uno de 4 mensajes (Urgente si hay fecha de subasta, de lanzamiento
  o embargo; Hay que verlo si no sabe el último papel o contesta «No lo sé» 2 veces; A tiempo; y Particular si en el caso
  6 la vivienda es de un particular: aviso de ocupación, sin formulario). Formulario: nombre, teléfono y mensaje opcional.
  El correo llega con la etiqueta del resultado en el asunto. Textos en `contenido/diagnostico.json` (PROPUESTA; el
  cliente los está revisando). Lo que contó Óscar del propietario (deber más de lo que vale, Segunda Oportunidad…) va a
  las guías y a las páginas de cada situación, no al cuestionario.
- WhatsApp (6 dic 2026): enlace directo (wa.me) en un botón flotante en todas las páginas, en el pie y junto a los
  formularios. Número de la empresa, sin datos personales de Óscar.
- Teléfono visible en toda la web (7 dic 2026): en la cabecera (número en pantallas anchas, icono en las demás), en la
  barra inferior del móvil («Llámanos») y en el pie.
- Tipografía: serif (Source Serif) para títulos y frases destacadas; Arial para el texto, etiquetas y botones.
- Formularios: script PHP propio (`enviar.php`); nada de Web3Forms ni servicios externos.
- Aviso de privacidad de los formularios (2 ene 2027): una frase corta sin dos puntos (contacto.json → rgpd.texto) con
  responsable, finalidad y derechos, y enlace a la Política de privacidad. No quitarlo del todo (primera capa, AEPD).
- Estado del trabajo, lo que falta y cómo se trabaja: `ESTADO.md` (mantenerlo al día en cada entrega).

## Marca
- Colores de la empresa: **granate, gris oscuro neutro (no verdoso) y blanco**. No usar otros colores principales
  (tampoco rojo genérico). Referencia: el logo de sus tarjetas de visita.
- Tipografía de referencia en documentos: serif para títulos/marca, Arial para texto.
- Nivel exigido: muy alto. La versión multipágina anterior le pareció una landing.

## Método de dirección (consejos de Alex Hormozi)
- El copy y el marketing los dirige Claude siguiendo a Hormozi: oferta clara, cliente bien seleccionado, reducir riesgo
  percibido (primera cita gratis, contacto <24 h), prueba solo con datos reales.
- Cada decisión de diseño o texto se justifica por lo que necesita el visitante, no por estética.

## Páginas legales
- Aviso legal, privacidad y cookies se sustituyen (6 dic 2026) por el texto aprobado de «Textos legales - stopsubastas.md»,
  a nombre de AyM Amana Abogados S.L. A partir de ahí, **no tocarlas sin permiso del cliente**.
