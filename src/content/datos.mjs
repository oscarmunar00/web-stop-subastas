// Datos de empresa y contenido compartido entre páginas.
// Cambia aquí el teléfono, el correo o la dirección y se actualiza toda la web.

export const EMPRESA = {
  marca: 'STOP Subastas',
  titular: 'AyM Amana Abogados, S.L.',
  cif: 'B88655519',
  domicilio: 'Carrer de Sant Bartomeu, 35, local 57, 03560 El Campello (Alicante)',
  registro: 'Registro Mercantil de Alicante, hoja A-206121, inscripción 1.ª',
  telefono: '603 67 80 93',
  telefonoHref: 'tel:+34603678093',
  whatsapp: 'https://wa.me/34603678093',
  correo: 'contacto@stopsubastas.com',
  web: 'stopsubastas.com',
  dominio: 'https://stopsubastas.com',
  horario: null, // PENDIENTE: horario de atención
};

// Las diez situaciones de entrada.
export const SITUACIONES = {
  'no-puedo-pagar': { slug: '/tu-situacion/no-puedo-pagar-la-hipoteca/', titulo: 'No puedo pagar la hipoteca', desc: 'Llamadas, cartas de cobro y miedo a lo que viene.', icono: 'wallet' },
  'fondo': { slug: '/tu-situacion/un-fondo-ha-comprado-mi-hipoteca/', titulo: 'Un fondo ha comprado mi hipoteca', desc: 'Te escribe una empresa que no conoces para reclamarte.', icono: 'building' },
  'juzgado': { slug: '/tu-situacion/carta-del-juzgado/', titulo: 'Me ha llegado una carta del juzgado', desc: 'El banco ha presentado la demanda y los plazos son cortos.', icono: 'letter' },
  'subasta': { slug: '/tu-situacion/subasta/', titulo: 'Mi casa va a salir a subasta', desc: 'Ya hay fecha en el Portal de Subastas del BOE.', icono: 'gavel' },
  'adjudicada': { slug: '/tu-situacion/casa-adjudicada/', titulo: 'Ya se han quedado mi casa', desc: 'Te la han adjudicado y sigues viviendo dentro.', icono: 'key' },
  'desalojo': { slug: '/tu-situacion/fecha-de-desalojo/', titulo: 'Tengo fecha de desalojo', desc: 'Puede haber margen hasta el último día.', icono: 'calendar' },
  'inquilino': { slug: '/tu-situacion/inquilino/', titulo: 'Vivo de alquiler y la casa va a subasta', desc: 'La deuda no es tuya, pero tu casa sí está en juego.', icono: 'home' },
  'avalista': { slug: '/tu-situacion/avalista/', titulo: 'Avalé una hipoteca y ahora me reclaman', desc: 'Te piden que pagues la deuda de otra persona.', icono: 'users' },
  'deuda': { slug: '/tu-situacion/deuda-tras-perder-la-casa/', titulo: 'Perdí la casa y aún me reclaman la deuda', desc: 'Lo que se sacó en la subasta no cubrió lo que se debía.', icono: 'receipt' },
  'sin-contrato': { slug: '/tu-situacion/regularizar-mi-situacion/', titulo: 'Quiero regularizar mi situación en la vivienda', desc: 'Vives en una casa que ahora es de un banco o un fondo y quieres ponerlo todo en regla.', icono: 'door' },
};
export const ORDEN_SITUACIONES = ['no-puedo-pagar', 'fondo', 'juzgado', 'subasta', 'adjudicada', 'desalojo', 'inquilino', 'avalista', 'deuda', 'sin-contrato'];

// Reparto de papeles (aparece en Cómo te ayudamos, Cómo trabajamos y la portada).
export const QUIEN_HACE = [
  { titulo: 'STOP Subastas', sub: 'Asesoría jurídica y financiera', items: ['Estudiamos tu caso y tus papeles.', 'Negociamos con el banco, el fondo o el nuevo propietario.', 'Coordinamos a los abogados y procuradores.', 'Te explicamos cada paso en palabras normales.'] },
  { titulo: 'Abogados y procuradores', sub: 'Colegiados, con más de 25 años de ejercicio', items: ['Presentan los escritos en el juzgado.', 'Te defienden en el procedimiento de ejecución.', 'Tramitan la Segunda Oportunidad y las reclamaciones judiciales.'] },
  { titulo: 'Tú', sub: 'Quien vive en la casa', items: ['Decides qué hacer en cada momento.', 'Firmas un acuerdo solo si te convence.', 'Recibes cada novedad explicada.'] },
];

export const COMPROMISOS = [
  { titulo: 'Hablamos nosotros por ti', texto: 'Con el banco, el fondo o el comprador. Tú no tienes que entender los papeles.', icono: 'chat' },
  { titulo: 'Respuesta en menos de 24 horas', texto: 'Y si ya hay fecha de subasta o de desalojo, tu caso va primero.', icono: 'clock' },
  { titulo: 'Abogados colegiados con experiencia', texto: 'Más de 15 despachos colaboradores y más de 25 años de ejercicio, en toda España.', icono: 'scale' },
  { titulo: 'De parte de la propiedad y de quien vive en la casa', texto: 'Propietarios, inquilinos, familiares, avalistas y cualquier tercero afectado. No defendemos la ocupación ilegal.', icono: 'home' },
  { titulo: 'La verdad, aunque no sea la que esperabas', texto: 'La primera valoración es gratis. Si no podemos ayudarte, te lo decimos.', icono: 'check' },
];

export const PASOS = [
  { titulo: 'Nos llamas o nos escribes', texto: 'Por teléfono o por WhatsApp. Cuéntanos qué has recibido y quién vive en la casa. Si alguien de nuestro equipo te ha visitado, dinos su nombre.' },
  { titulo: 'Te llamamos en menos de 24 horas', texto: 'Si hay una fecha de subasta o de desalojo, tu caso va primero.' },
  { titulo: 'Valoración gratuita', texto: 'En esa llamada, o en una cita en el despacho, revisamos tus papeles y te decimos en qué punto estás, qué viene después y qué opciones reales tienes.' },
  { titulo: 'Te proponemos un plan', texto: 'Te explicamos qué haríamos, quién lo haría y cuánto costaría, antes de que decidas nada. Si no podemos ayudarte, te lo decimos.' },
  { titulo: 'Actuamos por ti', texto: 'Negociamos con el banco o el fondo y, si hace falta, un abogado y un procurador colaboradores te defienden en el juzgado.' },
  { titulo: 'Te mantenemos informado', texto: 'Cada novedad te la contamos en palabras normales, y ninguna decisión se toma sin ti.' },
];

// Las siete fases del procedimiento (Guía del procedimiento y resumen interactivo de la portada).
export const FASES = [
  { titulo: 'Dejo de pagar', juzgado: 'Impago y llamadas de cobro', pasa: 'Todavía no hay nada en el juzgado: el banco intenta cobrar por su cuenta y las agencias de recobro insisten.', hacer: 'Negociar antes de que llegue al juzgado y revisar la hipoteca. Es cuando más opciones hay.', plazo: null, sit: 'no-puedo-pagar' },
  { titulo: 'Me reclaman todo el préstamo', juzgado: 'Vencimiento anticipado', pasa: 'El banco da por vencido el préstamo y te pide la deuda entera. Antes tiene que darte al menos un mes para ponerte al día.', hacer: 'Comprobar si se cumplen los requisitos de la ley y negociar: aún no hay juicio.', plazo: 'Al menos un mes para ponerte al día desde que te requieren el pago.', sit: 'no-puedo-pagar' },
  { titulo: 'Carta del juzgado', juzgado: 'Demanda y requerimiento de pago', pasa: 'El juzgado admite la demanda y te requiere el pago. Desde ese día tienes diez días hábiles para oponerte.', hacer: 'Oponerse dentro de plazo si hay base, pagar lo atrasado para liberar la casa o negociar.', plazo: '10 días hábiles para oponerte desde que te notifican la demanda.', sit: 'juzgado' },
  { titulo: 'Aviso en la nota simple', juzgado: 'Certificación de dominio y cargas', pasa: 'El juzgado pide al Registro de la Propiedad una certificación de la vivienda, y el aviso aparece en la nota simple.', hacer: 'Revisar en qué punto está el procedimiento y apretar la negociación antes de que se convoque la subasta.', plazo: 'Al menos 20 días hábiles desde el requerimiento antes de que se pueda pedir la subasta.', sit: 'juzgado' },
  { titulo: 'Fecha de subasta', juzgado: 'Subasta en el Portal del BOE', pasa: 'Se convoca la subasta y puede pujar cualquiera. Si no cubre la deuda, la diferencia te la pueden seguir reclamando.', hacer: 'Negociar antes del cierre o pedir la suspensión si hay base legal.', plazo: '20 días naturales de pujas. Si es tu vivienda habitual, hasta el día de la subasta puedes liberarla pagando lo atrasado.', sit: 'subasta' },
  { titulo: 'Se han quedado la casa', juzgado: 'Adjudicación', pasa: 'El juzgado adjudica la casa al acreedor, a un fondo o a quien ganó la subasta. Tú sigues viviendo allí.', hacer: 'Negociar tu salida o tu permanencia desde dentro. No aceptes la primera oferta sin que alguien la valore.', plazo: 'Si lo obtenido no cubre la deuda, te pueden seguir reclamando la diferencia.', sit: 'adjudicada' },
  { titulo: 'Fecha de desalojo', juzgado: 'Lanzamiento', pasa: 'Hay fecha para el desalojo. Es la fase en la que más gente da por hecho que no hay nada que hacer.', hacer: 'Pedir la suspensión si estás en situación de especial vulnerabilidad, o negociar una salida con compensación.', plazo: 'Hasta el 15 de mayo de 2028 se puede pedir la suspensión si estás en situación de especial vulnerabilidad.', sit: 'desalojo' },
];

// Plazos (Guía de plazos). `sit` enlaza con la situación; `href` sobrescribe el enlace.
export const PLAZOS = [
  { cifra: '1 mes', titulo: 'Para ponerte al día', texto: 'Cuando el banco te requiere el pago, tiene que darte al menos un mes antes de reclamarte el préstamo entero. Se aplica a la mayoría de hipotecas.', desde: 'Desde que recibes el requerimiento del banco.', sit: 'no-puedo-pagar' },
  { cifra: '10 días hábiles', titulo: 'Para oponerte a la ejecución', texto: 'Es el plazo más importante de todo el procedimiento. Pasado, ya no se pueden alegar la mayoría de los motivos de defensa.', desde: 'Desde que el juzgado te notifica la demanda.', sit: 'juzgado', clave: true },
  { cifra: '20 días hábiles', titulo: 'Antes de que se pueda pedir la subasta', texto: 'Es el tiempo mínimo que tiene que pasar desde el requerimiento del juzgado. Muchas veces pasa bastante más.', desde: 'Desde el requerimiento de pago del juzgado.', sit: 'juzgado' },
  { cifra: '20 días naturales', titulo: 'Lo que dura la subasta', texto: 'Las pujas se admiten durante veinte días en el Portal de Subastas, y el plazo no se puede alargar.', desde: 'Desde que se abre la subasta en el Portal.', sit: 'subasta' },
  { cifra: 'Hasta el día de la subasta', titulo: 'Para liberar tu vivienda habitual', texto: 'Si te reclaman el préstamo entero, puedes pagar solo lo atrasado y lo que venza durante el procedimiento, con sus intereses y las costas, y el préstamo sigue. Solo se puede repetir si han pasado tres años.', desde: 'Mientras no se haya celebrado la subasta.', sit: 'subasta' },
  { cifra: '15 de mayo de 2028', titulo: 'Para pedir que se suspenda el desalojo', texto: 'Hasta esa fecha, las familias en situación de especial vulnerabilidad pueden pedir que se suspenda el desalojo de su vivienda habitual.', desde: 'En cualquier momento antes del lanzamiento.', sit: 'desalojo' },
  { cifra: '5 o 7 años', titulo: 'Si vives de alquiler', texto: 'En los contratos firmados desde marzo de 2019, puedes seguir en la casa hasta cumplir cinco años de contrato, o siete si el casero es una empresa, aunque se ejecute la hipoteca.', desde: 'Desde que empezó tu contrato.', sit: 'inquilino' },
  { cifra: '5 y 10 años', titulo: 'Para cerrar la deuda que queda', texto: 'Si perdiste tu vivienda habitual y aún debes dinero, puedes liberarte pagando el 65 % en cinco años o el 80 % en diez, más intereses.', desde: 'Desde que se aprueba la adjudicación.', sit: 'deuda' },
  { cifra: '30 días naturales', titulo: 'Para echarte atrás de un encargo firmado en casa', texto: 'Si firmas un contrato de servicios en tu casa en una visita que no pediste, puedes desistir sin dar explicaciones.', desde: 'Desde que firmas.', href: '/comprueba-que-somos-nosotros/', hrefTexto: 'Tus derechos si te visitamos' },
];

export const GUIAS = [
  { slug: '/ayuda/proceso/', titulo: 'El procedimiento, paso a paso', desc: 'Las siete fases de una ejecución hipotecaria y qué se puede hacer en cada una.', icono: 'route' },
  { slug: '/ayuda/plazos/', titulo: 'Plazos que no puedes dejar pasar', desc: 'Los plazos que corren contra ti desde el día en que recibes un papel.', icono: 'clock' },
  { slug: '/ayuda/glosario/', titulo: 'Glosario sin tecnicismos', desc: 'Las palabras del juzgado y del banco, explicadas en una o dos frases.', icono: 'book' },
  { slug: '/ayuda/ayudas-publicas/', titulo: 'Ayudas públicas y Código de Buenas Prácticas', desc: 'Ayudas que mucha gente no pide porque no las conoce.', icono: 'hand' },
  { slug: '/comprueba-que-somos-nosotros/', titulo: 'Comprueba que somos nosotros', desc: 'Nuestros datos de empresa y lo que nunca te pediremos.', icono: 'badge' },
];

// Los tres perfiles de entrada: «¿Cuál es tu situación?».
// `claves` son datos del dossier que la persona se lleva aunque no llame.
export const PERFILES = {
  propietario: {
    icono: 'key', slug: '/tu-situacion/propietario/', corto: 'Propietario o expropietario',
    titulo: 'Soy propietario o expropietario',
    desc: 'La hipoteca es tuya, o lo era, y el banco o un fondo te reclama.',
    lead: 'Tu casa está en un proceso de ejecución o ya la has perdido. Te explicamos en qué punto estás, qué te queda por hacer y cómo negociar para que no ganen solo el banco o el inversor.',
    claves: [
      ['10 días hábiles', 'Para oponerte a la ejecución desde que el juzgado te notifica la demanda. Es el plazo más importante de todo el procedimiento.'],
      ['Hasta el día de la subasta', 'Si es tu vivienda habitual, puedes liberarla pagando solo lo atrasado y lo que venza durante el procedimiento, con sus intereses y las costas.'],
      ['65 % u 80 %', 'Si perdiste tu vivienda habitual y aún debes dinero, puedes cerrar esa deuda pagando el 65 % en cinco años o el 80 % en diez, más intereses.'],
    ],
    situaciones: ['no-puedo-pagar', 'fondo', 'juzgado', 'subasta', 'adjudicada', 'desalojo', 'deuda', 'sin-contrato'],
    servicios: ['negociacion', 'defensa', 'revision', 'salida', 'segunda'],
  },
  inquilino: {
    icono: 'home', slug: '/tu-situacion/inquilino-de-la-vivienda/', corto: 'Inquilino',
    titulo: 'Soy inquilino',
    desc: 'Vives de alquiler en una casa que el banco o un fondo está ejecutando.',
    lead: 'La deuda no es tuya, pero tu casa sí está en juego. Tu contrato te da derechos frente al nuevo propietario, y te ayudamos a hacerlos valer o a pactar una salida con compensación.',
    claves: [
      ['5 o 7 años', 'En los contratos firmados desde marzo de 2019 puedes seguir en la casa hasta cumplir cinco años de contrato, o siete si el casero es una empresa, aunque se ejecute la hipoteca.'],
      ['Orden judicial', 'Nadie puede echarte de tu casa sin una orden judicial, ni amenazarte, ni cortarte los suministros para que te vayas.'],
      ['Compensación', 'Un desalojo judicial le cuesta tiempo y dinero al nuevo propietario. Por eso muchas veces se puede pactar la salida con una compensación económica.'],
    ],
    situaciones: ['inquilino', 'adjudicada', 'desalojo', 'sin-contrato'],
    servicios: ['defensa', 'negociacion', 'salida', 'acoso'],
  },
  tercero: {
    icono: 'users', slug: '/tu-situacion/tercero-afectado/', corto: 'Tercero relacionado con la vivienda',
    titulo: 'Soy un tercero relacionado con la vivienda',
    desc: 'Familiar, avalista, heredero u otra persona afectada por la ejecución.',
    lead: 'No firmaste la hipoteca, o solo la avalaste, pero el problema también es tuyo. Te explicamos qué te pueden reclamar, qué derechos tienes y cómo protegerte.',
    claves: [
      ['Avalistas', 'Si el titular deja de pagar, el banco puede reclamarte a ti. Negociar salir del aval o pagar menos es posible, y la Segunda Oportunidad también alcanza a los avalistas.'],
      ['Familias vulnerables', 'Hasta el 15 de mayo de 2028, las familias en situación de especial vulnerabilidad pueden pedir que se suspenda el desalojo de su vivienda habitual.'],
      ['Familiares', 'Si vives en la casa aunque la deuda no sea tuya, puedes acordar con el nuevo propietario quedarte o una salida pactada.'],
    ],
    situaciones: ['avalista', 'deuda', 'desalojo', 'sin-contrato'],
    servicios: ['negociacion', 'segunda', 'defensa'],
  },
};
export const ORDEN_PERFILES = ['propietario', 'inquilino', 'tercero'];
