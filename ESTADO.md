# Estado del proyecto — web de STOP Subastas

Última actualización: 8 dic 2026. Se actualiza en cada entrega. Antes, lee `CLAUDE.md` y `Mapa de paginas.md`.

## Dónde está todo guardado
- **Código y textos**: repositorio `oscarmunar00/web-stop-subastas`, rama `claude/magical-cray-jznwva`. Todo está subido
  a GitHub, así que no se pierde nada aunque se cierre la sesión.
  - La rama principal y la rama anterior `claude/professional-web-design-r3q5ef` no se han tocado.
- **Vista previa privada** (solo la ve el cliente con su cuenta): https://claude.ai/artifact/NF24L84vJLuWxM1JudLPqM
  - Se genera con `PREVIEW=1 node src/build.mjs` (carpeta `site-preview/`, que no se sube al repositorio).
  - Se vuelve a publicar en ese mismo enlace después de cada cambio.
- **Web lista para subir a Hostinger**: carpeta `site/` (se regenera con `npm run build`).
- **Capturas de revisión**: carpeta `capturas/`, móvil 375 px y ordenador 1440 px (`npm run capturas`).
- **Huecos pendientes de texto**: `PENDIENTES.md` (se regenera solo con cada build).

## Cómo se hace cada cambio (siempre igual)
1. Textos: se cambian en `contenido/*.json`, literales, tal como los entrega el cliente. El diseño está en `src/`.
2. `npm run check` regenera la web y comprueba que no hay enlaces internos rotos.
3. `npm run capturas` hace las capturas. Se miran antes de dar el cambio por bueno.
4. Se actualizan `Mapa de paginas.md`, este archivo y, si es una decisión del cliente, `CLAUDE.md`.
5. Commit claro en español y push a la rama.
6. Se vuelve a publicar la vista previa.

Nada se inventa:
- Si falta un texto o un dato, se deja `PENDIENTE: …` visible y se pregunta.
- No se abre ningún PR ni se publica en Hostinger sin que el cliente lo pida.

## Hecho
- **9 dic 2026 — Portada**: subtítulo nuevo, «Mientras los fondos buitre negocian con tu casa, nosotros negociamos por ti para
  que vuelvas a vivir tranquilo.» (la frase aparte «Vuelve a vivir con total tranquilidad.» se probó y se quitó).
- **9 dic 2026 — Nueva página «Información y guías»** con 6 guías en PDF (una por situación), lista para poner los
  PDF cuando estén; menú actualizado y tarjeta «Guía gratuita» en cada situación. Copia de seguridad completa:
  `sueltos/STOP Subastas - web completa 9 dic.zip`.
- **21 dic 2026 — Foto de los socios**: puesta la foto de Óscar y Outman (src/assets/fotos/socios.webp) en Quiénes somos y en «Sobre nosotros» de la portada; en la portada el nombre va debajo de la foto.
- **1 ene 2027 — Fotos del despacho**: 3 fotos del cliente, solo en Quiénes somos (cabecera y «Dónde estamos», 2 fotos). En Contacto, «Dónde estamos» ya no lleva huecos de fotos.
- **1 ene 2027 — Segundo teléfono**: 641 00 23 43 junto al 603 67 80 93 en cabecera, hero, casos, cierre, pie y Contacto. Falta el permiso del cliente para ponerlo en el aviso legal; pendiente saber si también es WhatsApp.
- **1 ene 2027 — Cifras y pie**: aplicados 3 cambios del cliente desde la vista previa (cifras +15 y Universidad de Alicante, con la cifra en granate como las demás; pregunta «¿Sois un despacho de abogados?»). Quitada del pie la frase de naturaleza de la marca.
- **1 ene 2027 — Cambios del cliente desde la vista previa**: aplicados 20 (Cómo trabajamos, Información y guías, equipo y entradilla de Quiénes somos), con tildes y comas corregidas. Sin aplicar: uno roto en Tu situación y los 3 de la nota del fundador, que se replantea con el cliente.
- **1 ene 2027 — Nuestra historia y equipo**: «Por qué existe STOP Subastas» en plural y firmada por los dos socios; equipo de 2 con fotos recortadas de la foto de los socios.
- **1 ene 2027 — Cómo trabajamos**: aplicados 5 cambios más del cliente desde la vista previa (con «no saber qué» y «cuál» corregidos).
- **1 ene 2027 — Revisión general (1.ª parte)**: fuera «despachos colaboradores» (ahora abogados colaboradores), fuera «ni por estudiar tu caso», fuera la pregunta «¿Cómo sé que sois de fiar?», fuera los números 01–06 de los casos, guías «Próximamente» sin PENDIENTE, «a vuestro favor», contraste de «Lo que haces tú», foto de Nuestra historia integrada en la hoja. Pendiente: dos puntos (el cliente las revisa), reseñas de Google (enlace y sitio), preguntas frecuentes y cuestionarios con el cliente.
- **1 ene 2027 — Reseñas de Google**: el sello pequeño se quita (al cliente le pareció cutre). Ahora, sección con formato de Google en la portada (antes del cierre) y caja resumen en Contacto. Faltan las reseñas reales para las 3 tarjetas (PENDIENTE, capturas del cliente) y confirmar el número total.
- **1 ene 2027 — Quiénes somos, cabecera**: la foto de los socios sustituye a la del sillón (nombres debajo, sin tapar a nadie); la del despacho pasa a «Nuestra historia». Textos de la cabecera: propuestas enviadas al cliente.
- **1 ene 2027 — Quiénes somos, presentación**: texto nuevo del cliente aplicado literal, en dos párrafos (el cliente quitó las negritas); titular más contenido (3 líneas) y la foto alineada arriba. Comprobado a 2131×905 (Chrome al 90 %), 1440, 1280 y móvil.
- **1 ene 2027 — Nuestra historia**: sin foto, inicial más discreta; aplicados los cambios del cliente («Descubrimos este sector hace dos años…», «No hemos estudiado Derecho…», «No es el camino fácil…», «Tu vivienda no es un activo cualquiera.»). Cómo trabajamos: 2 cambios más del cliente.
- **2 ene 2027 — Cambios del cliente desde la vista previa (18)**: Nuestra historia reescrita por el cliente (nuevo último párrafo «Gracias a nuestra ayuda, decenas de familias…», frase destacada «Una vivienda no es un activo cualquiera.»), cargos del equipo, Dónde estamos («El Campello, Alicante»), Cómo trabajamos (los abogados colaboradores ya sin cifras, «Lo que haces tú» más corto), Tu situación (fuera la línea «Leer la página completa»), pie de la foto de la portada «Óscar Munar y Outman Amal». Carpeta para revisión externa entregada (copia sin el editor).
- **2 ene 2027 — Quiénes somos, abogados**: el cliente acortó el texto junto a las cifras (ya no repite los 15, los 25 años ni la Universidad; lo dicen los recuadros); equipo «vuelvan a vivir con tranquilidad».
- **2 ene 2027 — Dónde estamos**: el texto ya no repite «El Campello, Alicante» («en nuestra oficina»); la tarjeta del mapa solo lleva «STOP Subastas» (la dirección ya está al lado); aviso del mapa sin dos puntos.
- **2 ene 2027 — Banda granate de cita (páginas interiores)**: por decisión del cliente solo lleva el título «¿Hablamos de tu caso?», el botón «Pide tu cita gratuita» y debajo «o llámanos al» con los dos teléfonos (sitio.json → banda; sin lista de garantías).
- **2 ene 2027 — Portada**: el cierre granate ya no repite «Cuéntanos tu caso» y lleva los dos teléfonos en una línea. La cifra «Toda España» sigue con «Alicante» (el cliente prefiere Alicante a El Campello; ver CLAUDE.md).
- **2 ene 2027 — Reseñas**: el cliente pidió quitar las 3 tarjetas PENDIENTE hasta tener reseñas reales; la sección deja solo el recuadro de Google, en horizontal en ordenador (sitio.json → resenas.lista vacía).
- **2 ene 2027 — Reseñas fuera**: el cliente pidió quitar el apartado de reseñas de toda la web (portada y caja de Contacto). sitio.json → resenas.mostrar false; se recupera poniéndolo en true.
- **2 ene 2027 — Apertura de la portada con el logo original**: el logo tal cual (colores de las tarjetas) sobre blanco; al deslizar, la vista entra por la señal STOP y la portada aparece a través del octógono. Sin borrosidad al crecer; probado con rueda (ordenador) y toque (móvil).
- **2 ene 2027 — Pie**: logo en versión para fondo oscuro sin recuadro blanco (la palabra «STOP» en el granate de la señal, pedido por el cliente), columna «Dónde atendemos» (Alicante, «Cómo llegar (enlace a Google Maps)») y móvil más compacto.
- **2 ene 2027 — Contacto**: entradilla sin la coma sobrante, garantías propias en el recuadro granate (contacto.json → garantias, con «Cita online en toda España o presencial en Alicante») y fuera la línea repetida de titular, CIF y domicilio bajo el recuadro.
- **2 ene 2027 — Contacto (2)**: aviso de privacidad en una frase corta (también en los cuestionarios) y «Otras formas de contactar» rehecho: cada teléfono con botones Llamar y WhatsApp (los dos números tienen WhatsApp, sitio.json → whatsapp2Enlace) y el correo debajo.
- **2 ene 2027 — Contacto (3)**: nombre al lado de cada teléfono en «Otras formas de contactar» (603 Óscar Munar, 641 Outman Amal), con el mismo formato que el número (el nombre encima).
- **2 ene 2027 — Cómo trabajamos**: paso 2 sin repetir «documentación», «enfrentarte solo al problema» y «Cita online en toda España o presencial en Alicante.» en Lo que puedes esperar.
- **2 ene 2027 — Tu situación**: rellenados los 2 PENDIENTE de las 6 páginas (nota orientativa y «¿Quieres saber qué opciones tienes tú?», PROPUESTA), garantías con Alicante en el recuadro de la cita, botón de la guía «Próximamente» sin enlace mientras no haya PDF y tarjetas de casos sin la frase de debajo (también en la portada). Ya no queda ningún PENDIENTE visible.
- **2 ene 2027 — Casos**: una línea debajo de cada caso (menos el 6), en Tu situación, la portada y la cabecera de cada situación; el caso 4 se llama ahora «Soy familiar del propietario».
- **8 dic 2026 — Quiénes somos rehecha**: foto del despacho en la cabecera, nota del fundador, equipo de 4 (2 fichas
  PENDIENTES) y mapa de Google directo en la vista previa en Chrome. Fotos nuevas que se pueden subir desde la vista
  previa: cabecera, 4 del equipo. HTML suelto: `sueltos/STOP Subastas - quienes somos.html`.
- **8 dic 2026 — Revisión de Quiénes somos con el cliente (en curso)**: titular «Expertos en defenderte frente a quien
  abusa de ti.» (del cliente); la entradilla nombra a bancos, fondos buitre, inversores y empresas de desocupación
  (segunda frase PROPUESTA).
- **8 dic 2026 — La hoja del juzgado también se amplía en el ordenador** al hacer clic (y vuelve con otro clic o Esc).
- **8 dic 2026 — Mapa de Google en «Dónde estamos»** (Contacto y Quiénes somos): se carga al pulsar «Ver el mapa»,
  para cumplir la Política de cookies. HTML suelto de Contacto: `sueltos/STOP Subastas - contacto.html`.
- **8 dic 2026 — «Dónde estamos»** en Contacto y en Quiénes somos: dirección, enlace «Cómo llegar» (Google Maps) y 3
  huecos para fotos del despacho que el cliente sube desde la vista previa. Textos PROPUESTA.
- **8 dic 2026 — «Toda España» aclarado**: «con cita online en toda España y de forma presencial en Alicante» (cifras de
  Quiénes somos, Dónde estamos y la pregunta «¿Atendéis fuera de Alicante?»).
- **8 dic 2026 — En el móvil, la hoja del juzgado se amplía al tocarla** y vuelve a su sitio al tocar otra vez.
- **8 dic 2026 — «Estudio gratuito» sustituido por «Primera cita gratuita»** en toda la web (garantías, Cómo trabajamos,
  Contacto, preguntas frecuentes, cierre y descripciones para Google), pedido por el cliente. Páginas legales sin tocar.
- **8 dic 2026 — Hoja del juzgado en el móvil, solo decoración**: miniatura ladeada de la hoja de ordenador.
- **8 dic 2026 — Menú arriba a la derecha y titular más grande y centrado** (pedido por el cliente).
- **8 dic 2026 — Primeros cambios de texto del cliente desde la vista previa aplicados** (14, todos de la portada;
  los que son textos comunes —garantías, pasos de Cómo trabajamos, pie— cambian en toda la web).
- **8 dic 2026 — Foto de los socios en la portada**: «Quiénes somos» de la portada rehecho con la foto a la
  izquierda y titular + cifras a la derecha. Se puede subir la foto desde la vista previa (botón «📷 Subir foto de los socios»).
- **8 dic 2026 — Menú desplegable y portada centrada**: la barra superior ya no muestra las pestañas; botón «Menú»
  arriba a la izquierda con todas las páginas, logo centrado, teléfono y cita a la derecha. La portada cabe entera y
  centrada en la primera pantalla del ordenador (probado en 1280×585, 1366×657, 1440×800 y 1920×960).
- Estructura multipágina completa (16 páginas), menú, pie, logo vectorizado y colores de marca.
- **Textos del cliente aplicados literalmente** (borrador 1, 6 dic 2026), en todas las páginas: portada, Quiénes somos,
  Cómo trabajamos, Tu situación y sus 6 perfiles, Preguntas frecuentes y Contacto. Los originales están en `docs/textos-cliente/`.
- Portada:
  - titular «Que gane ~~el banco~~ tu familia», con la palabra tachada rotando entre el banco, el fondo buitre y el inversor;
  - cédula del juzgado pequeña, en segundo plano;
  - franja «Nuestro compromiso», que se repite en Quiénes somos y en el perfil 6.
- **2 ene 2027 — Sin cuestionario**: a petición del cliente, Tu situación pasa a mostrar los 6 casos con «Lo que suele
  pasar» y «Posibles salidas» y el formulario de cita al final; la portada lleva cada caso a su página. El formulario de
  cita pregunta (opcional) «¿Qué es lo último que te ha llegado?» y marca el correo como [URGENTE] si es juzgado, fecha o
  embargo. El cuestionario queda sin usar en diagnostico.json.
- **2 ene 2027 — Cuestionario corto (sustituido el mismo día)**: de 3 a 4 preguntas por caso, resultado con resumen de lo contado y 4 mensajes
  (Urgente, Hay que verlo, A tiempo, Particular); formulario con nombre y teléfono. Probados los 6 casos. Pendiente: que
  el cliente revise preguntas y textos.
- Cuestionario «Tu situación» completo (versión anterior, sustituida el 2 ene 2027):
  - 6 perfiles, bloques comunes, una pregunta por pantalla, «No lo sé» en todas;
  - resultado según la puntuación interna;
  - datos de contacto al final;
  - envío de respuestas y valoración por correo. Probado en local con el PHP real.
- Legales sustituidos por el texto aprobado (fecha 6 de diciembre de 2026). Primera capa de privacidad y casilla comercial
  opcional en los formularios. Sin recursos de terceros ni enlace a la plataforma de litigios.
- **Revisión de la portada de Óscar (6 dic 2026), segunda vuelta**:
  - cédula del juzgado otra vez como al principio, con el sello STOP encima de «Fondos buitre…»;
  - «Nuestro compromiso» con la frase completa, en una tarjeta visible;
  - diseño más homogéneo (sin bandas oscuras en medio);
  - Quiénes somos y «Por qué existe» rehechos;
  - «Cuéntanos tu caso» con mucho menos texto;
  - pasos animados, preguntas con ayuda directa, cierre con la frase entera;
  - WhatsApp directo en todas las páginas.
- **Diseño final de la portada (7 dic 2026)**, elegido por el cliente mezclando A y B (detalle en CLAUDE.md y el mapa):
  hero del A con el título centrado y la cédula pequeña y sin lista ni sello; compromiso, Quiénes somos, Cómo trabajamos
  y cierre del B; caso y preguntas del A (preguntas centradas, sin recuadro de ayuda); cierre antes de las preguntas;
  teléfono visible en toda la web; línea del tachado centrada. La propuesta B y la página de comparar se han quitado.
- **Rediseño profesional (7 dic 2026)**: el cliente pidió que Claude decida el diseño como un profesional. Portada de
  ~300 palabras (antes ~720) y de 5.000 px de alto en ordenador (antes 6.900): hero con foto de los socios (hueco
  PENDIENTE), Quiénes somos en corto con una cita de Óscar y las cifras, 6 botones grandes que empiezan el cuestionario,
  preguntas en dos columnas y cierre en panel granate. Páginas interiores con el mismo lenguaje: cabecera blanca, sin
  «01, 02…», cierre en panel y oscuro solo en el pie. Detalle en CLAUDE.md.
- **Revisión del cliente al rediseño (7 dic 2026)**: vuelve la hoja de juzgado a la portada y sin fotos del equipo allí;
  «No representamos…» en negrita y granate; Quiénes somos en la portada queda en titular + cifras; la carta del fundador
  va en Quiénes somos con el hueco de la foto de los dos socios al lado.
- **Sello STOP sobre la hoja del juzgado (7 dic 2026)**: rehecho tras la revisión del cliente: nítido y bien entintado (octógono con doble borde), granate algo transparente, abajo a la derecha sobre la firma (pedido por el cliente); cae al cargar. «señalándose subasta pública» va con subrayador amarillo bien centrado en la línea.
- **Nuestro compromiso (7 dic 2026)**: «quieren» → «necesitan» y fuera «y residentes»; nuevo diseño de la franja (sello, frase en dos niveles).
- **Nuestro compromiso (9 dic 2026)**: rediseño pedido por el cliente. Tarjeta blanca con marco fino granate, sello octogonal STOP con escudo sobre el borde y las dos frases enfrentadas (visto / equis). Mismo texto literal. Afecta a la portada, Quiénes somos y el perfil 6.
- **Archivo suelto para el cliente** (`npm run sueltos` → carpeta `sueltos/`, no se sube): «STOP Subastas - portada.html»,
  un solo HTML con todo dentro que se abre con doble clic aunque no se descomprima nada (abrir el `index.html` desde
  dentro del zip sin descomprimir lo enseña sin diseño).
- Formularios con script PHP propio (`enviar.php`), con antispam: campo trampa, tiempo mínimo y límite por IP.

- **Traspaso del diseño (7 dic 2026)**: al cliente la portada final le parece que tiene demasiado texto y no le convence
  cómo se ve. Pide un documento para retomar el diseño con otra persona, otra IA u otra sesión:
  `docs/TRASPASO-DISENO.md` (contexto, reglas, historial de decisiones, diagnóstico sincero y propuesta de dirección).
  Las capturas, el PDF y el zip se generan aparte (no se suben). Hecho el mismo día (ver «Rediseño profesional»).

- **Portada y pie (7 dic 2026)**: titular y hoja centrados como una sola pieza; subrayador amarillo en la hoja y sello
  abajo a la derecha; el cierre granate va antes de las preguntas, que pasan a ser lo último; pie nuevo, sobrio, sin
  listas de páginas ni de perfiles. Orden del menú y de la portada: Quiénes somos → Cómo trabajamos → Tu situación →
  (portada: cierre) → Preguntas → Contacto.

- **Portada como obra, «papel y tinta» (7 dic 2026)**: escena de entrada del hero, entradas por sección, cifras que
  cuentan, sello en relieve en el cierre, preguntas suaves, línea de lectura, fundido entre páginas. Plan y criterios en
  `docs/PLAN-PORTADA-OBRA.md`. Medido en móvil lento simulado: 1,4 s hasta verse (igual que antes), 0 saltos, +3,7 kB.
  Comprobado: sin JavaScript y con «reducir movimiento» se ve todo; 0 errores; sin desbordes de 320 a 1920 px
  (de paso se arregló la cabecera a 320 px).

- **Web nueva «De la sombra a la luz» (7 dic 2026)**: hoja de estilos escrita desde cero para todas las páginas,
  cabecera y pie nuevos, portada con escenas ligadas al scroll (sello que se abre a la luz, pasos en horizontal,
  cierre que se enciende palabra a palabra). Criterios en CLAUDE.md y `docs/PLAN-PORTADA-OBRA.md`. Comprobado:
  0 errores, 0 enlaces rotos, sin desbordes de 320 a 1920 px, sin JavaScript y con «reducir movimiento» se ve todo,
  el cuestionario de la portada funciona. Móvil lento simulado: 1,7–1,8 s hasta verse, 0 saltos.
  La versión anterior («papel y tinta») sigue en el historial (commit e0f7355).

- **8 dic 2026: vuelta a la versión del traspaso del 7 dic con la apertura STOP.** El diseño es el de la versión enviada
  al tercero (commit 02603da); la única novedad es la apertura de la portada (sello STOP en grafito que se abre como
  ventana al deslizar). Las versiones «papel y tinta» y «web nueva» quedan en el historial. Comprobado en ordenador
  (rueda) y móvil (dedo): 0 errores, 0 enlaces rotos; sin apertura con «reducir movimiento» o al entrar por un ancla.

- **8 dic 2026: modo edición en la vista previa.** Botón «Editar textos» para cambiar textos en la propia página y
  botón para subir la foto de los socios en Quiénes somos. Los cambios quedan guardados en el artefacto hasta que el
  cliente pide «aplica mis cambios»; entonces Claude los pasa a `contenido/` y a la web (detalle en CLAUDE.md).
  La foto real, cuando está, se ve entera (sin recorte) con el pie debajo.

## Falta (lo tiene que pasar o confirmar el cliente)
0. **Guías en PDF** (6, una por situación) y revisar los títulos y resúmenes de `contenido/guias.json`.
0. **Cookies, lo último (9 dic 2026, decisión del cliente)**: la Política de cookies y el aviso de cookies se
   revisan al final, junto con el formulario y el mapa de Google. Hasta entonces, en la web de Hostinger el mapa se carga
   al pulsar «Ver el mapa» (`mapaDirecto: false`); en la vista previa en Chrome ya sale directo.
1. **Fotos** de Óscar y Outman: una de los dos juntos (junto a la carta) y una de cada uno (fichas), todas en Quiénes somos. Es lo último; el hueco está listo.
2. **Páginas de perfil**: la nota de que la información es orientativa y el titular de la tarjeta que invita al cuestionario
   (no venían en el borrador 1).
3. **Descripciones para Google de las 6 páginas de perfil**: no venían; de momento se usa su entradilla.
4. **Confirmar**:
   - la pregunta frecuente «¿Cómo sé que sois de fiar?» habla de «opiniones de nuestros clientes en Google»: ¿hay ya ficha de Google con opiniones?
   - el texto de la casilla comercial («Quiero recibir información sobre los servicios de STOP Subastas.»), que no venía en los textos;
   - qué 5 preguntas salen en la portada (elegidas: 1, 2, 4, 5 y 6);
   - la puntuación interna (pesos en `contenido/diagnostico.json` → «puntuacion»).
5. **Textos de resultado detallados** del cuestionario («Tu situación en una frase», «lo que juega a tu favor / lo que hay
   que vigilar»): el archivo del cuestionario los deja PENDIENTE; ahora se muestran los 4 textos de resultado del borrador 1.
6. **Revisar con calma las propuestas de texto de Claude** (6 dic 2026):
   - los nombres cortos de los casos, «Rellena tu formulario», «Pulsa tu caso…», «Empezar: N preguntas» y «¿Prefieres hablar con nosotros?»;
   - «Escríbenos por WhatsApp» y «Llámanos»;
   - «Quién está detrás»;
   - los títulos de los pasos 3 y 4 («Valoras las opciones», «Negociamos hasta resolverlo»).
7. **Descripción más larga de Óscar y Outman** y, si se quiere, una foto de los dos juntos (ahora se usa el texto de sus fichas).
8. **Revisión final de Óscar** de toda la web montada.

## Antes de publicar en Hostinger (lo comprueba el cliente)
- PHP 8 activo y la función `mail()` habilitada.
- El buzón contacto@stopsubastas.com creado.
- SPF y DKIM del dominio activos, para que los correos no lleguen a spam.
- Subir el contenido de `site/` a `public_html`, incluidos `enviar.php` y `.htaccess`.
- Enviar un formulario de prueba y comprobar que llega, mirando también la carpeta de spam.
  Si `mail()` falla, se cambia a envío por SMTP.
- **2 ene 2027 — Cuestionario del propietario** rehecho con Óscar (5 preguntas, 5 resultados propios) dentro de la
  página del caso; simuladas las 194 formas de contestar, 0 fallos. Horario de atención en Contacto y en el pie.
  Faltan los cuestionarios de los otros 5 casos.
- **2 ene 2027 — Vuelta al cuestionario** (pedido por el cliente): cuestionario en la portada, arriba en Tu situación y
  en la página de cada caso. Propietario con el cuestionario nuevo; los otros 5, con el corto anterior hasta rehacerlos.
  Simuladas las 856 formas de contestar en Tu situación, 0 fallos; portada y páginas de caso comprobadas.
- **2 ene 2027 — Cuestionarios terminados** (los 6 casos con el cliente, urgencias, párrafo común, solo Ley 1/2013 y
  Segunda Oportunidad) y **Preguntas frecuentes** al día con lo que contó el cliente (5 respuestas corregidas y 3 nuevas:
  qué hacer si llaman a la puerta, vivienda sin contrato y horario).
- **2 ene 2027 — SEO básico**: títulos y descripciones pensados en lo que busca la gente (perfiles.json → seoTitulo y
  seoDescripcion; seo de cada página), datos para Google de las preguntas frecuentes (FAQPage, se actualiza solo), de
  cada caso (Service) y horario y teléfonos en la ficha de la portada. Pendiente del cliente: ficha de Google con la web
  y el horario, y Search Console cuando esté en Hostinger.
- **2 ene 2027 — Prueba oficial de Google (Lighthouse)** en 6 páginas: velocidad 89–98, accesibilidad 95–100, buenas
  prácticas 100, SEO 100. Corregido el contraste de textos grises (pasos, pie, tachado del titular). El tachado del
  titular puede seguir saliendo en la prueba porque se mide mientras la palabra cambia.
- **2 ene 2027 — Revisión de ChatGPT aplicada (con el permiso del cliente)**: aviso urgente también para inquilino y
  vivo sin contrato (fecha para dejar la vivienda); en «sin contrato», quien paga alquiler a un particular ya no queda
  descartado (solo quien no paga nada); frase de plazos para quien recibe una demanda (no pasa a urgente, decisión del
  cliente); «lo mismo o más» en el resultado del propietario; frases más exactas («casi nadie compra ni alquila una
  vivienda con alguien viviendo dentro», «puede ser una opción», «la mejor compensación posible»); límite del nombre
  del resultado en enviar.php. Ideas para más adelante: pregunta de capacidad de pago, volver atrás desde el resultado,
  enlace «¿No sabes cuál es tu caso?».
- **2 ene 2027 — Segunda revisión externa**: pregunta «¿Cuándo es?» para quien tiene fecha (7 respuestas en los 6 casos),
  «compensación» en vez de «indemnización», frases del contrato de alquiler y de la Ley 1/2013 ajustadas a la ley, y
  «sin contrato» solo descarta a quien entró sin permiso. Probadas todas las combinaciones de los 6 casos sin fallos.
- **2 ene 2027 — Tercera y cuarta revisión externa (ChatGPT y otra sesión de Claude)**: aplicado lo comprobado en el BOE
  (ver CLAUDE.md). Formulario probado en local con PHP: el correo llega con [FECHA: 48 HORAS] en el asunto. Pendiente
  del cliente: confirmar «+15 abogados especialistas…», «más de 20 familias al mes» y «rechazamos trabajar para bancos y
  fondos» (que AyM Amana no trabaje con inversores con otra marca); si se cita el Real Decreto-ley 29/2026; qué abogado
  colaborador revisa los textos. Ideas para después: «¿Cómo nos has conocido?» en los formularios.
