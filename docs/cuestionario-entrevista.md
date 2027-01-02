# Cuestionarios «Tu situación»: entrevista con Óscar (desde el 23 dic 2026)

Aquí se apunta lo que cuenta el cliente situación por situación y el cuestionario que sale de ello.
Cuando estén las 6 situaciones cerradas, se pasa todo a `contenido/diagnostico.json` de una vez.

## Criterio general (sale de lo que dice Óscar)

- **La web no es la consulta.** En la web solo van preguntas fáciles, de sí/no o de elegir una opción, que sirvan para
  saber la urgencia y por qué salida va el caso. Lo personal (edad, quién vive, otras propiedades, patrimonio, ahorros,
  familia) se pregunta en la primera cita.
- **Las dos salidas** (palabras del cliente): o te quedas / recuperas la vivienda porque te negociamos la deuda y puedes
  pagarla, o te conseguimos el mejor acuerdo para que te vayas con el dinero en el bolsillo.

## 1. Propietario

### Lo que cuenta Óscar (23 dic)

- Primero confirma que es el propietario y que vive ahí (vivienda habitual).
- Quiere saber si debe más, menos o lo mismo de lo que vale la vivienda.
- Cuánto tiempo lleva sin pagar: no es lo mismo 10 años que un año o dos, o que acabe de empezar.
- Si hay procedimiento en curso y cuál es el último papel que le ha llegado (requerimiento de pago, demanda,
  señalamiento de subasta…), para saber si está cerca de la subasta.
- Si le reclama el banco o un fondo, y si sabe qué fondo es (algún papel o llamada), para saber a quién dirigirse.
- Si tiene otras deudas aparte de la hipoteca (sin detallarlas).
- Si puede pagar lo que se debe a día de hoy: aunque den el préstamo por vencido y reclamen todo, si paga las cuotas
  vencidas, los intereses y las costas puede ponerse al día y reactivar la hipoteca.
- Si tiene familia o alguien que le pueda echar un cable.
- En consulta, no en la web: otras residencias o propiedades, activos, dinero, edad, hijos, pareja, quién vive en la
  casa.

### Propuesta de cuestionario (PROPUESTA de Claude, por revisar)

1. ¿Es tu vivienda habitual? — Sí · No
2. ¿Cuál es el último papel que te ha llegado? — Nada del juzgado, solo cartas o llamadas · Un requerimiento de pago ·
   Una demanda del juzgado · Una fecha de subasta · La vivienda ya se ha subastado · No lo sé
3. ¿Desde cuándo no puedes pagar la hipoteca? — Menos de un año · Entre uno y tres años · Más de tres años · No lo sé
4. ¿Quién te reclama la deuda? — El banco con el que firmé · Un fondo u otra empresa · No lo sé
5. Comparado con lo que vale tu casa hoy, lo que debes es… — Bastante menos · Más o menos lo mismo · Más · No lo sé
6. ¿Tienes otras deudas aparte de la hipoteca? — Sí · No
7. Si te ayudamos a negociarlo, ¿podrías pagar lo atrasado para ponerte al día? — Sí · Sí, con ayuda de mi familia ·
   Ahora mismo no · No lo sé
8. ¿Qué te gustaría? — Quedarme en mi casa · Salir con el mejor acuerdo posible · No lo sé, quiero que me orientéis

En el formulario final, un campo opcional: «Nombre de la entidad que te reclama, si lo sabes».

### Resultados (borrador, por revisar)

- Fecha de subasta o ya subastada → urgente.
- Vivienda habitual + puede ponerse al día (solo o con ayuda) → salida «quedarte».
- Debe menos de lo que vale + no puede pagar o prefiere salir → salida «salir con dinero».
- Debe más de lo que vale + no puede pagar → PENDIENTE (qué le dice Óscar).
- Muchos «No lo sé» → hay que verlo en la cita.

### Preguntas abiertas a Óscar

- PENDIENTE: qué se le dice a quien debe más de lo que vale la casa y no puede pagar.
- PENDIENTE: qué indica llevar muchos años sin pagar (¿mejor o peor para el caso?).
- PENDIENTE: qué cambia que tenga otras deudas.
- PENDIENTE: si se puede explicar en el resultado lo de «ponerte al día y reactivar la hipoteca», y con qué palabras.

### Respuestas de Óscar a las dudas (23 dic)

- **Debe más de lo que vale y no puede pagar**: no es problema. Defensa con los abogados, demostrar vulnerabilidad,
  negociar fuerte. Los fondos e inversores ofertan por el valor de realización, no por lo que se debe, así que se
  consiguen indemnizaciones aunque se deba más. Se le limpia de deuda (Ley de Segunda Oportunidad si hace falta). Si no
  tiene alternativa habitacional, la normativa le protege: no se puede garantizar que nadie le eche, pero se pelea mucho.
  Datos que da (NO publicar sin su permiso expreso): a ningún cliente le han echado; un cliente lleva más de 15 años en
  su vivienda; caso de una clienta con 406.000 € reclamados, propuesta firme de cancelación por 180.000 € con valor de
  realización de unos 250.000 € (la paga su hijo y ella sigue en casa).
- **Muchos años sin pagar (p. ej. 10)**: de lo mejor; acreedor desesperado por cobrar y grandes descuentos.
- **Otras deudas**: hay que valorar la Ley de Segunda Oportunidad y que lo que gane por un lado no lo pierda por otro.
- **Ponerse al día y reactivar la hipoteca**: no se explica en la web.

### Simulacro 1 del propietario (23 dic, PROPUESTA de Claude, pendiente de comentarios de Óscar)

Preguntas: las 8 de arriba, igual. Campo opcional en el formulario: «Nombre de la entidad que te reclama, si lo sabes».

Qué resultado sale (se mira en este orden):
1. Último papel = fecha de subasta o ya subastada → A (urgente).
2. Tres o más «No lo sé» → E.
3. Debe más de lo que vale y no puede pagar (o no lo sabe) → D.
4. Puede pagar (solo o con ayuda) y quiere quedarse o no lo sabe → B.
5. Debe menos o lo mismo y no puede pagar o prefiere salir → C.
6. Cualquier otro caso → B si quiere quedarse, C si quiere salir.
7. Si no es vivienda habitual → PENDIENTE (qué cambia).

A. Urgente: «Tu caso tiene fechas encima y no hay tiempo que perder. Aunque la subasta esté señalada, o incluso
celebrada, todavía se puede negociar y defenderte, pero cada día cuenta. Llámanos hoy y lo vemos en tu primera cita
gratuita.»

B. Quedarte: «Tu caso apunta a que puedas quedarte en tu casa. Negociamos con el banco o el fondo para que la deuda sea
asumible y sigas viviendo donde vives. En la primera cita gratuita te explicamos cómo y ponemos los números encima de la
mesa.»

C. Salir con dinero: «Tu casa vale más de lo que debes, y esa diferencia es dinero tuyo. Si no puedes seguir pagando o
prefieres salir, negociamos el mejor acuerdo para que te vayas con dinero en el bolsillo, en lugar de que el banco o un
inversor se quede con lo que es tuyo. Si alguien de tu familia puede ayudarte, también estudiamos que te quedes.»

D. Debe más de lo que vale: «Deber más de lo que vale tu casa no significa que esté todo perdido. Los fondos y los
inversores no negocian por lo que debes, sino por lo que pueden sacar de verdad por la vivienda, y ahí es donde
negociamos nosotros. Según tu caso, buscamos que te quedes, que salgas con una compensación o que canceles la deuda, y si
queda algo pendiente se puede estudiar la Ley de Segunda Oportunidad para que empieces de cero. Si no tienes otra
vivienda a la que ir, la ley protege a las familias vulnerables, y con los abogados colaboradores lo peleamos a fondo.»

E. Hay que verlo: «Hay cosas de tu caso que no tienes claras, y es normal. Trae los papeles que tengas a la primera cita
gratuita y te diremos en qué punto estás y qué opciones reales tienes.»

Frases que se añaden debajo según las respuestas:
- Más de tres años sin pagar → «Que el acreedor lleve tiempo sin cobrar suele jugar a tu favor en la negociación.»
- Le reclama un fondo → «Los fondos compran deudas con descuento, y eso deja margen para negociar.»
- Tiene otras deudas → «Como tienes otras deudas, en la cita miramos tu situación completa, también la Ley de Segunda
  Oportunidad, para que lo que ganes por un lado no lo pierdas por otro.»

Debajo de todo, igual que ahora: «El resultado es una orientación general. Cada caso tiene sus propios detalles, y por eso
lo estudiamos contigo en una cita gratuita.» (OJO: dice «estudiamos… gratuita»; cambiar a «lo vemos contigo en tu primera
cita, que es gratuita».)

---

## Propietario, segunda vuelta (2 ene 2027, audio de Óscar)

Método acordado: de atrás hacia delante (primero las respuestas finales, después las preguntas que llevan a ellas).

### Lo que dice Óscar (resumido fiel)

- **Con subasta señalada**: da igual lo que valga la casa y los números. La respuesta es «llámanos ahora, o mándanos un
  WhatsApp si estamos fuera del horario de atención». No sirven respuestas genéricas: hay que estudiar toda la
  documentación. Hay cosas que se pueden hacer, incluso detener la subasta o que recuperes tu vivienda, pero el tiempo
  no sobra. Hay que actuar ya.
- **Sin fecha de subasta**: depende de lo que valga la casa, de si se quiere quedar y de si tiene alternativa
  habitacional; según eso se negocia una cosa u otra. Hay que reunirse para conocer sus intereses y establecer una
  estrategia adecuada para defenderlos.
- **En todos los casos del propietario**: es importante actuar. Si no actúa y la vivienda sale a subasta, es posible que
  pierda la casa y encima se quede con deudas. Nosotros le ayudamos a recuperarla o a quedarse sin deudas gracias a la
  Ley de Segunda Oportunidad.
- **Ley de Segunda Oportunidad**: hay que mencionarla (si tiene deudas), siempre es una opción, pero hay que mirar todos
  los números; normalmente es el último recurso, sobre todo cuando son propietarios.

### Respuestas de Óscar a las 4 dudas (2 ene 2027)

- **Demanda o requerimiento del juzgado**: NO es urgente como la subasta. Nadie cumple los 10 días; con cláusulas
  abusivas ese plazo no cuenta y se pueden presentar escritos después; la oposición es más estrategia procesal.
- **«La vivienda ya se ha subastado»**: es más bien ex propietario. Si alguien lo marca como propietario, recibe la
  misma respuesta que el ex propietario: hay que analizar toda la documentación y ver la deuda que sigue a su nombre para
  valorar la Ley de Segunda Oportunidad y que se quede sin deuda, y después negociar para que reciba una indemnización
  justa y suficiente y no la pierda pagando otras deudas.
- **Años sin pagar**: depende (puede ser bueno o malo según lo cerca que esté la subasta y cómo vaya el procedimiento).
  No se pregunta.
- **Las respuestas al propietario son siempre muy parecidas**: si la casa vale más de lo que debe, hay que asegurarse de
  que es él quien se queda ese dinero, no un banco o un inversor. Si vale menos, negociar para que se lleve una buena
  indemnización o se quede en la vivienda, y tramitar la Segunda Oportunidad para que no le sigan reclamando lo que
  sobra. Hay mucha normativa a favor de los propietarios que pierden su vivienda frente a bancos y fondos, pero hay que
  actuar para asegurarse de que se aplica y conseguir las mejores condiciones.
- **Horario de atención**: de 9 de la mañana a 8 de la noche. Fuera de ese horario, la línea de WhatsApp está abierta
  24 horas (sin garantizar respuesta inmediata).

---

## Ex propietario (2 ene 2027, audio de Óscar)

- Quedarse con un alquiler o recomprar la casa es real. Como vive en la casa y tiene la posesión (un derecho con valor
  económico), casi siempre compra por debajo del precio de mercado o consigue un alquiler en mejores condiciones.
- Se da por hecho que el ex propietario vive en la casa y que es su vivienda habitual (si no, no llamaría). No se
  pregunta. (Al propietario sí, porque puede tenerla alquilada o ser segunda residencia.)
- Con fecha de lanzamiento: que contacte lo antes posible, como el propietario con subasta, para intentar que se le
  aplique la normativa de vulnerables. Se puede mencionar la norma de suspensión de lanzamientos de ejecutados
  hipotecarios.
- Quiere mencionar las normas favorables en las que se apoyan (a propietarios, ex propietarios…), para que el visitante
  pueda comprobar que son reales.
- Da igual quién se quedó la casa (banco, fondo o inversor): hace lo mismo. Defiende su derecho, que no le echen y, si
  decide irse por voluntad propia, que le den una indemnización mucho mayor de la que le ofrecerían. Eslogan: que el
  negocio lo haga tu familia, no un banco, un fondo o un inversor. Él hace los números.

---

## Avalista (2 ene 2027, audio de Óscar)

- Lo que les preocupa: que les quiten sus bienes, responder de la deuda con su patrimonio personal y verse afectados
  cuando se subaste el inmueble.
- Primeras preguntas: ¿tienes contacto con el propietario? ¿Qué relación tienes con él? ¿Sigues manteniendo contacto?
- Mensaje: hay que organizar una reunión con el avalista y el propietario o propietarios para valorar todas las
  opciones; como avalista solo no se puede hacer tanto como con el apoyo del propietario. Hay normativa que permite
  sacar al avalista si la cláusula por la que se le incluyó era abusiva, pero lo más efectivo suele ser a través de los
  propietarios. Si no es posible la reunión, igualmente se analiza bien la documentación para asegurarse de que no
  responde con sus bienes.
- Sin bienes: le preocupa menos; aunque tenga deuda, se tramita la Segunda Oportunidad.
- Con bienes: se habla con el propietario para regularizar y llegar a una buena negociación. O vender la vivienda y que
  nadie se quede con deuda, o recuperarla y recomprarla entre ellos (aunque sea hipotecándose o financiando). Si deciden
  no hacer nada, o no hay contacto con el propietario, que tenga claro que su patrimonio queda protegido; se reúne con
  uno de los abogados senior para buscar la mejor manera de protegerlo.

### Avalista, corrección (2 ene 2027)
- No se le pregunta «lo último que te ha llegado». Preguntas: relación con quien firmó la hipoteca, si sigue teniendo
  relación con esa persona y si tiene patrimonio a su nombre que necesite proteger.

---

## Familiar del propietario (2 ene 2027, audio de Óscar)
- Preguntas: qué relación tienes con el propietario; ¿está en vida o ha fallecido?; ¿tenéis un contrato firmado con el
  propietario, o solo un acuerdo de palabra, o nada?
- Si está en vida: hay que contactar con el propietario y dejarlo todo bien documentado y bien hecho para que nadie
  pueda echarlos de la vivienda; y si deciden irse, poder exigir la máxima indemnización posible.
- Si ha fallecido: hay que reunir a los herederos y establecer una estrategia para que puedan quedarse o para que
  obtengan la mayor indemnización posible. Aunque no se pueda reunir a los herederos, si es su vivienda habitual, hay
  normativa que les protege frente a los desahucios de fondos, bancos e inversores.
- Cierre: contacta con nosotros, lo analizamos todo y estudiamos a fondo todas las posibilidades.

---

## Inquilino (2 ene 2027, audio de Óscar)
- Lo que pregunta: si tiene interés en comprar la vivienda; si tiene contacto directo con el propietario o ha dejado de
  contestarle (pasa mucho); hace cuánto firmó el contrato de alquiler; si tiene copia.
- Si quiere comprar: intentamos dar con el propietario y conseguir que compre en muy buenas condiciones; el derecho de
  arrendamiento tiene valor económico, que se refleja en un descuento sobre el precio.
- Si quiere seguir de alquiler: le ayudamos a negociar el alquiler con el propietario, o con el nuevo propietario si se
  subasta o ya se ha subastado, dejarlo todo bien atado en papeles y defender sus derechos. Que se subaste no extingue
  el contrato, siempre que esté bien hecho y bien documentado.
- Si no quiere ni seguir ni comprar: su derecho de arrendamiento tiene valor económico; le ayudamos a que le paguen la
  indemnización correspondiente antes de salir, en vez de aceptar cualquier acuerdo. Según la renta y otras cosas, a
  veces se negocian indemnizaciones enormes, y eso no se lo dice nadie salvo nosotros o un buen abogado.

---

## Vivo sin contrato (2 ene 2027, audio de Óscar)
- Primero, aclarar que no es lo mismo si la vivienda es de un banco, un fondo o un inversor. Le defendemos y explicamos
  por qué: la vivienda es un bien de primera necesidad; el banco, el fondo o el inversor hacen negocio y no ven su vida
  trastocada; quien lo pasa mal es él. No juzgamos a nadie; las situaciones de las familias a veces son difíciles.
- Salidas: regularizar con un alquiler o una negociación; comprar por debajo del precio de mercado (la posesión material
  tiene valor económico); o, si no puede pagar o tiene otro sitio, irse con la mayor indemnización posible, sin aceptar
  cualquier miseria.
- Realismo: que no pague nada, que nadie le eche y que nadie le moleste es prácticamente inviable. Es normal que le
  molesten, que intenten estafarle, que llamen a la puerta. Necesita regularizar y conocer sus derechos.
- Si la vivienda es de una familia particular (entrada por la fuerza o con contratos fraudulentos): no defendemos esas
  situaciones; como mucho se ayuda a negociar con el fin de regularizar sin perjudicar a una familia de a pie.
- Caso típico: vivía en una casa que pasó a un fondo (el ex propietario dejó de pagar, se subastó) y se ha visto en una
  situación complicada; ahora quieren aprovecharse y ofrecerle miserias.

## Para todos los casos (2 ene 2027)
- Sin nosotros no conocen sus derechos ni saben reaccionar cuando les tocan la puerta o les llaman. Con nosotros sabrán
  cómo actuar, con quién hablar y con quién no, qué información dar y cuál no. Pueden perjudicarse sin saberlo, y
  cualquier información, aunque parezca irrelevante, puede tener mucha importancia.
