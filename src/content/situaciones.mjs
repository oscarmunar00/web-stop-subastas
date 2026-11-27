// Páginas de situación (/tu-situacion/...).
// El dossier no trae aún el texto propio de estas páginas: se montan con lo que
// ya dicen las guías (fases, plazos, glosario) y los servicios relacionados.
// Cuando llegue el texto definitivo, se añade en `texto` y desaparece el aviso.

export const PAGINAS_SITUACION = {
  'no-puedo-pagar': { fases: [0, 1], glosario: ['Requerimiento de pago', 'Vencimiento anticipado', 'Código de Buenas Prácticas'], servicios: ['negociacion', 'revision', 'acoso', 'reclamaciones'], guias: ['/ayuda/ayudas-publicas/', '/ayuda/proceso/'] },
  'fondo': { fases: [], glosario: ['Cesión de crédito', 'Fondo', 'Servicer', 'Sucesión procesal'], servicios: ['revision', 'negociacion', 'reclamaciones'], guias: ['/ayuda/glosario/', '/ayuda/estafas/'],
    nota: 'Si tu préstamo lo tiene ahora un fondo, comprueba también si está adherido al Código de Buenas Prácticas.' },
  'juzgado': { fases: [2, 3], glosario: ['Demanda ejecutiva', 'Requerimiento de pago', 'Oposición a la ejecución', 'Justicia gratuita'], servicios: ['defensa', 'revision'], guias: ['/ayuda/plazos/', '/ayuda/proceso/'],
    nota: 'Si no puedes pagar abogado, pide la justicia gratuita en cuanto recibas la notificación del juzgado, sin esperar al último día de plazo.' },
  'subasta': { fases: [4], glosario: ['Portal de Subastas', 'Subasta', 'Vivienda habitual'], servicios: ['defensa', 'negociacion'], guias: ['/ayuda/plazos/', '/ayuda/estafas/'],
    nota: 'Comprueba en el Portal de Subastas del BOE si tu casa tiene de verdad una subasta convocada. Desconfía de quien te garantice que la va a parar a cambio de dinero por adelantado.' },
  'adjudicada': { fases: [5], glosario: ['Adjudicación', 'Deuda remanente', 'Lanzamiento'], servicios: ['negociacion', 'salida', 'acoso', 'segunda'], guias: ['/ayuda/proceso/'] },
  'desalojo': { fases: [6], glosario: ['Lanzamiento', 'Vulnerabilidad especial'], servicios: ['defensa', 'salida'], guias: ['/ayuda/ayudas-publicas/', '/ayuda/plazos/'],
    nota: 'La suspensión no cancela la deuda ni el procedimiento, pero te da tiempo para negociar o buscar otra vivienda.' },
  'inquilino': { fases: [], glosario: ['Ejecución hipotecaria', 'Adjudicación'], servicios: ['defensa', 'negociacion', 'salida'], guias: ['/ayuda/plazos/'],
    intro: 'La deuda es de tu casero, no tuya. Pero si la vivienda se subasta, el nuevo propietario querrá saber en qué condiciones vives en ella. Tu contrato te da derechos.' },
  'avalista': { fases: [], glosario: ['Avalista', 'Segunda Oportunidad'], servicios: ['negociacion', 'defensa', 'segunda'], guias: ['/ayuda/proceso/'] },
  'deuda': { fases: [], glosario: ['Deuda remanente', 'Segunda Oportunidad'], servicios: ['segunda', 'reclamaciones', 'salida'], guias: ['/ayuda/proceso/'],
    bloque: {
      titulo: 'Si después queda deuda',
      parrafos: [
        'Si lo que se obtiene en la subasta no cubre lo que debes, la diferencia te la pueden seguir reclamando. A eso se le llama deuda remanente.',
        'Si la casa era tu vivienda habitual, la ley te permite cerrar esa deuda pagando el 65 % en cinco años o el 80 % en diez, más los intereses legales.',
        'Y si el acreedor vende la casa con beneficio en los diez años siguientes, tu deuda se reduce en la mitad de ese beneficio.',
        'Si aun así no puedes pagarla, la Ley de Segunda Oportunidad permite cancelarla si cumples los requisitos.',
      ],
    } },
  'sin-contrato': { fases: [], glosario: ['Fondo', 'Servicer', 'Adjudicación'], servicios: ['negociacion', 'salida'], guias: ['/ayuda/glosario/'],
    intro: 'Quizá eras el propietario, o el familiar o el inquilino de quien lo era, y la vivienda ha pasado a un banco o a un fondo. Si quieres ponerlo todo en regla, negociamos con la nueva propiedad un contrato, un acuerdo o una salida pactada.',
    nota: 'Defendemos la propiedad privada y a quien quiere regularizar su situación. No defendemos la ocupación ilegal.' },
};
