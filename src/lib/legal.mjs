// Páginas legales: texto copiado SIN CAMBIOS de la rama claude/professional-web-design-r3q5ef.
// No reescribir salvo que lo pida el cliente (ver CLAUDE.md). Los datos del titular salen de contenido/sitio.json.
export function paginasLegales(legal, { EMPRESA, pendiente }) {
legal('/aviso-legal/', 'Aviso legal', 'Quién está detrás de esta web y en qué condiciones puedes usarla.', (c) => `
  <h2>Quién está detrás de esta web</h2>
  <p>Conforme al artículo 10 de la Ley 34/2002, de servicios de la sociedad de la información y de comercio electrónico, estos son los datos del titular de stopsubastas.com:</p>
  <dl class="kv">${[['Titular', EMPRESA.titular], ['Nombre comercial', EMPRESA.marca], ['CIF', EMPRESA.cif], ['Domicilio', EMPRESA.domicilio], ['Registro', EMPRESA.registro], ['Correo', `<a href="mailto:${EMPRESA.correo}">${EMPRESA.correo}</a>`], ['Teléfono', EMPRESA.telefonoHref ? `<a href="${EMPRESA.telefonoHref}">${EMPRESA.telefono}</a>` : EMPRESA.telefono]].map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>
  <h2>Qué es STOP Subastas</h2>
  <p>STOP Subastas es una asesoría jurídica y financiera. No es un despacho de abogados, y AyM Amana Abogados, S.L. no es una sociedad profesional: no presta directamente servicios de abogacía ni de procura.</p>
  <p>Cuando un asunto necesita abogado o procurador, lo asumen profesionales colegiados con los que colaboramos. Cada uno de ellos actúa con independencia y bajo su propia responsabilidad profesional.</p>
  <h2>Uso de la web</h2>
  <p>Puedes consultar esta web libremente y sin registrarte. Al usarla, te comprometes a hacerlo de forma lícita y a no dañar su funcionamiento ni el de los sistemas que la alojan.</p>
  <h2>La información de esta web</h2>
  <p>Los contenidos de esta web explican de forma general cómo funcionan las ejecuciones hipotecarias y las subastas. No son asesoramiento sobre tu caso: cada procedimiento tiene sus fechas, sus documentos y sus circunstancias, y las normas pueden cambiar. Para saber qué puedes hacer en tu situación, pide la valoración de tu caso.</p>
  <p>Revisamos estos contenidos con cuidado, pero no respondemos de las decisiones que se tomen solo a partir de ellos.</p>
  <h2>Propiedad intelectual e industrial</h2>
  <p>Los textos, el diseño, el logotipo y el resto de elementos de esta web pertenecen a AyM Amana Abogados, S.L. o se usan con autorización de sus titulares. No está permitido reproducirlos, distribuirlos ni transformarlos sin nuestro permiso por escrito, salvo para uso personal y privado.</p>
  <h2>Enlaces a otros servicios</h2>
  <p>Algunos enlaces llevan a servicios de terceros, como WhatsApp. No controlamos esos servicios ni respondemos de su contenido; cuando entras en ellos, se aplican sus propias condiciones y políticas de privacidad.</p>
  <h2>Protección de datos y cookies</h2>
  <p>Cómo tratamos los datos personales se explica en la <a href="${c.u('/privacidad/')}">política de privacidad</a>. Esta web no usa cookies; los detalles están en la <a href="${c.u('/cookies/')}">política de cookies</a>.</p>
  <h2>Ley aplicable</h2>
  <p>Este aviso legal se rige por la ley española. Cualquier controversia se resolverá ante los juzgados y tribunales que correspondan conforme a la normativa aplicable, con pleno respeto a los derechos que la ley reconoce a los consumidores.</p>`);

legal('/cookies/', 'Política de cookies', 'Esta web no usa cookies.', `
  <h2>Esta web no usa cookies</h2>
  <p>Las cookies son pequeños archivos que algunas webs guardan en tu navegador para recordar información sobre tu visita. Esta web no instala cookies ni usa tecnologías parecidas: no medimos las visitas con herramientas de analítica, no mostramos publicidad y la tipografía se sirve desde nuestro propio servidor.</p>
  <p>Por eso no te pedimos que aceptes ni rechaces cookies al entrar.</p>
  <h2>Enlaces a otros servicios</h2>
  <p>Si pulsas el botón de WhatsApp, sales de esta web y pasas a un servicio de WhatsApp, que puede usar sus propias cookies según su política.</p>
  <h2>Si esto cambia</h2>
  <p>Si en el futuro incorporamos cookies que no sean imprescindibles, como las de analítica o publicidad, te pediremos permiso antes de instalarlas y actualizaremos esta página.</p>`);

legal('/privacidad/', 'Política de privacidad', 'Cómo tratamos tus datos personales.', (c) => `
  ${pendiente('El dossier no incluye el texto de la política de privacidad. Abajo va solo la información básica que ya aparece en el formulario de contacto; hay que completarla antes de publicar.')}
  <h2>Información básica</h2>
  <dl class="kv">${[['Responsable', `${EMPRESA.titular} (CIF ${EMPRESA.cif}), ${EMPRESA.domicilio}. <a href="mailto:${EMPRESA.correo}">${EMPRESA.correo}</a>`], ['Finalidad', 'Atender tu consulta y llamarte.'], ['Legitimación', 'Tu petición de información antes de un posible encargo.'], ['Destinatarios', 'No cedemos tus datos, salvo obligación legal o si nos pides que un abogado colaborador lleve tu caso.'], ['Derechos', 'Acceder, rectificar y suprimir tus datos, entre otros.']].map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>
  <h2 id="direcciones">Las direcciones de las viviendas que visitamos</h2>
  <p>Nosotros solo tenemos la dirección de la vivienda. No sabemos tu nombre, ni cuánto se debe, ni quién vive en la casa. Puedes pedirnos en cualquier momento que borremos tu dirección y que no volvamos.</p>
  ${pendiente('Origen de las direcciones, base legal, plazo de conservación y cómo ejercer el derecho de oposición.')}
  <h2>Tus derechos</h2>
  <p>Si crees que no hemos tratado bien tus datos, puedes reclamar ante la Agencia Española de Protección de Datos.</p>
  <p>Más sobre nosotros en el <a href="${c.u('/aviso-legal/')}">aviso legal</a>.</p>`, null);
}
