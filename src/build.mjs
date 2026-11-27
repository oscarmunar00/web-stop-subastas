// Generador de la web estática de STOP Subastas.
// Uso: node src/build.mjs  → escribe la web completa en ./site
import { mkdirSync, writeFileSync, rmSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { EMPRESA, SITUACIONES, ORDEN_SITUACIONES, PASOS, FASES, PLAZOS, GUIAS, PERFILES, ORDEN_PERFILES } from './content/datos.mjs';
import { SERVICIOS, GRUPOS } from './content/servicios.mjs';
import { GLOSARIO } from './content/glosario.mjs';
import { PAGINAS_SITUACION } from './content/situaciones.mjs';
import { ctx, page, esc, octagon } from './lib/layout.mjs';
import { icon } from './lib/icons.mjs';
import { hero, section, situCards, serviceCards, quienHace, compromisos, faq, ticks, steps, callout, contactAside, linkMore, pendiente, mark } from './lib/components.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, process.env.PREVIEW === '1' ? 'site-preview' : 'site');
const pages = [];
const add = (path, render) => pages.push({ path, render });

const ORG_SCHEMA = {
  '@context': 'https://schema.org', '@type': 'ProfessionalService',
  name: 'STOP Subastas', legalName: EMPRESA.titular, taxID: EMPRESA.cif,
  url: EMPRESA.dominio, telephone: '+34603678093', email: EMPRESA.correo,
  address: { '@type': 'PostalAddress', streetAddress: 'Carrer de Sant Bartomeu, 35, local 57', postalCode: '03560', addressLocality: 'El Campello', addressRegion: 'Alicante', addressCountry: 'ES' },
  areaServed: 'ES', description: 'Asesoría jurídica y financiera que defiende a propietarios, inquilinos y familias frente a bancos y fondos en ejecuciones hipotecarias y subastas.',
};

/* ───────────────────────── Portada ───────────────────────── */
const PREGUNTAS = [
  ['¿Quién es hoy el dueño de tu deuda, y con qué papeles lo demuestra?', '/servicios/revision-de-hipoteca/'],
  ['¿Cuánto le cuesta al nuevo propietario un desalojo judicial?', '/servicios/salida-pactada/'],
  ['¿Qué plazos tienes y qué día vence cada uno?', '/ayuda/plazos/'],
  ['¿Tiene tu hipoteca cláusulas abusivas que rebajen lo que te reclaman?', '/servicios/revision-de-hipoteca/'],
  ['¿Qué ayudas podrías pedir y nadie te ha contado?', '/ayuda/ayudas-publicas/'],
];
const VERBOS = [
  ['Conocer', 'tu situación', 'Leemos tus papeles y te decimos en qué punto exacto está el procedimiento, quién te reclama y qué viene después.'],
  ['Ver', 'tus opciones', 'Quedarte, salir con un acuerdo o cerrar la deuda. Te decimos con franqueza qué es realista en tu caso.'],
  ['Negociar', 'por ti', 'Hablamos nosotros con el banco, el fondo o el nuevo propietario. Nada se acepta sin tu permiso.'],
  ['Defender', 'tus intereses', 'Cuando hace falta ir al juzgado, abogados y procuradores colegiados con más de 25 años de ejercicio llevan tu caso.'],
];
const perfilCards = (c, cls = '') => `<ul class="profiles${cls ? ' ' + cls : ''}">${ORDEN_PERFILES.map((k, i) => {
  const p = PERFILES[k];
  return `<li><a class="profile" href="${c.u(p.slug)}"><span class="profile__n">0${i + 1}</span><span class="profile__ico">${icon(p.icono, 22)}</span><span class="profile__txt"><strong>${p.corto}</strong><span>${p.desc}</span></span><span class="profile__go">${icon('arrow', 20)}</span></a></li>`;
}).join('')}</ul>`;

add('/', (c) => page(c, {
  title: 'STOP Subastas · Defendemos a quien vive en la casa frente a bancos y fondos',
  description: '¿Te ha llegado una carta del juzgado o tu vivienda va a subasta? Te explicamos tu situación y tus opciones, negociamos y defendemos tus intereses frente a bancos y fondos. Primera valoración gratuita.',
  schema: ORG_SCHEMA,
  body: `
<section class="hero">
  <div class="wrap hero__in">
    <div class="hero__copy">
      <p class="kicker">Ejecuciones hipotecarias · Subastas · Desalojos</p>
      <h1 class="hero__t"><span class="ln">Que gane</span> <span class="ln rot" aria-hidden="true"><s class="strike is-drawn" data-rotator data-words="el banco|un inversor|un fondo buitre">el banco</s></span><span class="visually-hidden">(no el banco, ni un inversor, ni un fondo buitre)</span> <span class="ln">quien vive</span> <span class="ln">en la casa<span class="red">.</span></span></h1>
      <p class="hero__lead">¿Te ha llegado una carta del juzgado o tu vivienda va a salir a subasta? Te explicamos tu situación y tus opciones, negociamos por ti y defendemos tus intereses al máximo frente a bancos y fondos.</p>
      <div class="hero__btns">
        <a class="btn btn--red btn--lg" href="${EMPRESA.telefonoHref}">${icon('phone', 19)} Llamar al ${EMPRESA.telefono}</a>
        <a class="btn btn--line btn--lg" href="${EMPRESA.whatsapp}" rel="noopener">${icon('whatsapp', 19)} WhatsApp</a>
      </div>
    </div>
    <div class="hero__pick">
      <p class="hero__pick-t">¿Cuál es tu situación?</p>
      <p class="hero__pick-s">Elige y te contamos lo que tienes que saber en tu caso.</p>
      ${perfilCards(c)}
    </div>
  </div>
  <div class="wrap"><ul class="facts">
    <li><strong>&lt; 24 h</strong><span>Te llamamos. Si hay fecha, tu caso va primero.</span></li>
    <li><strong>Gratis</strong><span>La primera valoración, sin compromiso.</span></li>
    <li><strong>+15</strong><span>Despachos de abogados colaboradores en toda España.</span></li>
    <li><strong>+25 años</strong><span>De ejercicio de los abogados que llevan tu caso.</span></li>
  </ul></div>
</section>

<section class="sec manifesto" aria-labelledby="mani-t">
  <div class="wrap manifesto__grid">
    <div>
      <p class="kicker">Por qué existimos</p>
      <h2 class="manifesto__t" id="mani-t">Los bancos y los fondos juegan con <span class="red">tu desinformación.</span> Nosotros te ponemos a su altura.</h2>
      <p class="manifesto__p">Ellos conocen cada plazo, cada papel y cada margen. Tú tienes una carta que no entiendes y un plazo que corre. Estas son las preguntas que nadie te va a responder si no las haces:</p>
    </div>
    <ol class="qs">${PREGUNTAS.map(([q, h], i) => `<li><a href="${c.u(h)}"><span class="qs__n">0${i + 1}</span><span>${q}</span>${icon('arrow', 20)}</a></li>`).join('')}</ol>
  </div>
</section>

<section class="sec sec--ink deal" id="como-negociamos" aria-labelledby="deal-t">
  <div class="wrap deal__in">
    <div class="deal__copy">
      <p class="kicker kicker--light">Cómo negociamos</p>
      <h2 id="deal-t">Los números que ven los profesionales, también para ti.</h2>
      <p>Quien compra tu deuda casi nunca paga lo que te reclama: la compra con descuento. A partir de ahí suele haber margen, y ese margen acaba casi siempre en manos de inversores.</p>
      <p>Nosotros estudiamos tu caso con los números reales, organizamos los acuerdos y las compraventas, y peleamos para que gran parte de ese margen sea para quien vive en la casa.</p>
      <p class="deal__with"><span>Nos sentamos frente a</span> Fondos buitre · Empresas de recobro · Inversores particulares · y ante los juzgados.</p>
    </div>
    <figure class="split-viz" data-viz>
      <div class="split-viz__toggle" role="group" aria-label="Elige un escenario">
        <button type="button" aria-pressed="false" data-viz-mode="solo">Sin nadie a tu lado</button>
        <button type="button" aria-pressed="true" data-viz-mode="stop">Con STOP Subastas</button>
      </div>
      <div class="split-viz__rows">
        <div class="split-viz__row"><span class="split-viz__l">Lo que te reclaman</span><span class="split-viz__bar"><i class="seg seg--debt"></i></span></div>
        <div class="split-viz__row"><span class="split-viz__l">Lo que pagaron por tu deuda</span><span class="split-viz__bar"><i class="seg seg--paid"></i></span></div>
        <div class="split-viz__row"><span class="split-viz__l">El margen, ¿para quién?</span><span class="split-viz__bar split-viz__bar--margin"><i class="seg seg--paid-ghost"></i><i class="seg seg--inv"><b>Inversores</b></i><i class="seg seg--you"><b>Tú</b></i></span></div>
      </div>
      <p class="split-viz__say" data-viz-say aria-live="polite">Con nosotros, gran parte del margen vuelve a quien vive en la casa.</p>
      <figcaption>Esquema ilustrativo, sin cifras reales. Cada caso es distinto.</figcaption>
    </figure>
  </div>
</section>

<section class="sec wins" aria-labelledby="wins-t">
  <div class="wrap">
    <div class="sec__head sec__head--split"><div><p class="kicker">Lo que conseguimos</p><h2 id="wins-t">Acuerdos que cambian el final de la historia.</h2></div>${linkMore(c, '/servicios/negociacion/', 'Negociación con el banco o el fondo')}</div>
    <ol class="wins__list">${[
      ['Recomprar tu vivienda', 'Organizamos la operación para que la casa vuelva a ser tuya.'],
      ['Quitas y rebajas de deuda', 'Pagar menos de lo que te reclaman.'],
      ['Quedarte a vivir en tu casa', 'Con un acuerdo con el nuevo propietario.'],
      ['Evitar el desahucio', 'Demostrando y defendiendo tus derechos.'],
      ['Eliminar deudas', 'Para que la deuda no te persiga durante años.'],
    ].map(([t, d], i) => `<li><span class="wins__n">0${i + 1}</span><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
    <p class="wins__note">Cada caso es distinto. Hay viviendas ya adjudicadas en subasta en las que el residente sale ganando mucho, y casos en los que todavía no ha empezado la ejecución y no podemos ayudar. Por eso lo primero es estudiar el tuyo, y la primera valoración es gratuita.</p>
  </div>
</section>

<section class="sec sec--soft verbs" aria-labelledby="verbs-t">
  <div class="wrap">
    <div class="sec__head sec__head--split"><div><p class="kicker">Qué hacemos</p><h2 id="verbs-t">Cuatro pasos, en este orden.</h2></div>${linkMore(c, '/servicios/', 'Todos los servicios')}</div>
    <ol class="verbs__list">${VERBOS.map(([v, s, t], i) => `<li><span class="verbs__n">0${i + 1}</span><h3>${v} <em>${s}</em></h3><p>${t}</p></li>`).join('')}</ol>
  </div>
</section>

${section(`
  <div class="phases" data-phases>
    <div class="phases__tabs" role="tablist" aria-label="Fases del procedimiento">
      ${FASES.map((f, i) => `<button role="tab" type="button" id="fase-tab-${i}" aria-controls="fase-${i}" aria-selected="${i === 2}" tabindex="${i === 2 ? 0 : -1}"><span class="phases__n">0${i + 1}</span><span class="phases__l">${f.titulo}</span></button>`).join('')}
    </div>
    ${FASES.map((f, i) => `<div class="phases__panel" role="tabpanel" id="fase-${i}" aria-labelledby="fase-tab-${i}"${i === 2 ? '' : ' data-hidden'}>
      <p class="phases__k">Fase ${i + 1} de 7 · En el juzgado lo llaman <strong>${f.juzgado}</strong></p>
      <h3>${f.titulo}</h3>
      <div class="phases__cols">
        <div><h4>Qué pasa</h4><p>${f.pasa}</p></div>
        <div><h4>Qué se puede hacer</h4><p>${f.hacer}</p></div>
      </div>
      ${f.plazo ? `<p class="plazo-strip">${icon('clock', 18)} <span><strong>Plazo clave</strong> ${f.plazo}</span></p>` : ''}
      ${linkMore(c, SITUACIONES[f.sit].slug, 'Más sobre esta situación')}
    </div>`).join('')}
  </div>`, {
    id: 'fases', eyebrow: 'El procedimiento',
    title: '¿En qué punto estás?',
    intro: 'Una ejecución hipotecaria pasa por siete fases. En cada una hay algo que se puede hacer, y cuanto antes se actúa, más opciones quedan.',
    aside: linkMore(c, '/ayuda/proceso/', 'Guía completa'),
  })}

<section class="stance" aria-labelledby="stance-t">
  <div class="wrap stance__grid">
    <div class="stance__yes">
      <p class="kicker kicker--light">Nuestra postura</p>
      <h2 id="stance-t">Defendemos la propiedad privada y a quien vive en la casa.</h2>
      <ul>
        <li>Propietarios y expropietarios.</li>
        <li>Inquilinos.</li>
        <li>Familiares, avalistas, herederos y cualquier tercero que se vea envuelto en una ejecución.</li>
        <li>A quien quiere regularizar su situación y ponerlo todo en regla.</li>
      </ul>
    </div>
    <div class="stance__no">
      <p class="stance__h">No defendemos</p>
      <p class="stance__big"><s>La ocupación ilegal.</s></p>
      <p>Buscamos soluciones legales: un acuerdo con quien te reclama, un contrato, una salida pactada o la deuda cerrada.</p>
    </div>
  </div>
</section>

${section(quienHace(), { id: 'quien', eyebrow: 'Quién hace cada cosa', title: 'Una asesoría, con abogados colegiados detrás.', intro: 'STOP Subastas es una asesoría jurídica y financiera, no un despacho de abogados. Lo que se presenta en el juzgado lo llevan abogados y procuradores colegiados con los que colaboramos.' })}

<section class="sec sec--soft why" aria-labelledby="why-t">
  <div class="wrap">
    <div class="sec__head"><p class="kicker">Por qué nosotros</p><h2 id="why-t">Honestidad frente a quien juega con ventaja.</h2><p class="sec__intro">Quien trate contigo en este proceso sabrá mucho más que tú. Nuestro trabajo es que eso deje de ser una desventaja.</p></div>
    <ul class="why__list">
      <li><span class="why__k">Honestidad</span><p>Te decimos la verdad sobre tu caso, aunque no sea la que esperabas. Si no podemos ayudarte, te lo decimos.</p></li>
      <li><span class="why__k">Transparencia</span><p>Hacemos un estudio de tu caso y te enseñamos los números reales, los mismos que ven todos los profesionales.</p></li>
      <li><span class="why__k">De tu lado</span><p>Forzamos acuerdos frente a gente mucho más informada que tú, para que el beneficio no se lo lleven otros.</p></li>
    </ul>
    <figure class="quote">
      <blockquote>${pendiente('Reseña real de Google de un cliente, con nombre de pila e inicial.')}</blockquote>
      <figcaption>${linkMore(c, '/casos/', 'Casos reales y opiniones')}</figcaption>
    </figure>
  </div>
</section>


<section class="verify" aria-labelledby="verify-t">
  <div class="wrap verify__in">
    <div>
      <p class="kicker">Antes de contarnos nada</p>
      <h2 id="verify-t">¿Alguien de STOP Subastas ha llamado a tu puerta?</h2>
      <p>Es normal que desconfíes. Vamos en persona porque solo conocemos la dirección de la vivienda, no quién vive en ella. Comprueba quiénes somos y lo que nunca te pediremos.</p>
      ${linkMore(c, '/comprueba-que-somos-nosotros/', 'Comprueba que somos nosotros')}
    </div>
    <dl class="verify__data">
      <div><dt>Empresa titular</dt><dd>${EMPRESA.titular}</dd></div>
      <div><dt>CIF</dt><dd>${EMPRESA.cif}</dd></div>
      <div><dt>Registro Mercantil</dt><dd>Alicante, hoja A-206121</dd></div>
      <div><dt>Teléfono</dt><dd>${EMPRESA.telefono}</dd></div>
    </dl>
  </div>
</section>

${section(`<ul class="index">${GUIAS.map((g) => `<li><a href="${c.u(g.slug)}"><span class="index__t">${g.titulo}</span><span class="index__d">${g.desc}</span>${icon('arrow', 22)}</a></li>`).join('')}</ul>`, {
    id: 'guias', cls: 'sec--soft', eyebrow: 'Guías sin tecnicismos', title: 'Entiende a qué te enfrentas.',
  })}
`,
}));

/* ───────────────────────── Tu situación (índice) ───────────────────────── */
add('/tu-situacion/', (c) => page(c, {
  title: 'Tu situación', breadcrumbs: [['Tu situación', '/tu-situacion/']],
  description: 'Propietario, inquilino o tercero afectado: elige tu situación y te contamos lo que tienes que saber en tu caso.',
  body: hero({ eyebrow: 'Empieza por ti', title: '¿Cuál es tu situación?', lead: 'Cada persona vive una ejecución desde un lado distinto. Elige el tuyo y te contamos lo que tienes que saber, qué plazos corren y qué puedes hacer.' })
    + section(perfilCards(c, 'profiles--wide'), { cls: 'sec--top0' })
    + section(situCards(c, ORDEN_SITUACIONES, { cols: 2 }), { cls: 'sec--soft', id: 'todas', title: 'O busca directamente lo que te ha llegado' }),
}));

/* ───────────────────────── Perfiles ───────────────────────── */
for (const k of ORDEN_PERFILES) {
  const p = PERFILES[k];
  add(p.slug, (c) => page(c, {
    title: p.titulo, description: p.lead, breadcrumbs: [['Tu situación', '/tu-situacion/'], [p.corto, p.slug]],
    body: hero({ eyebrow: 'Tu situación', title: p.titulo, lead: p.lead, extra: `<div class="phero__btns"><a class="btn btn--red" href="${EMPRESA.telefonoHref}">${icon('phone', 18)} ${EMPRESA.telefono}</a><a class="btn btn--line" href="${EMPRESA.whatsapp}" rel="noopener">${icon('whatsapp', 18)} WhatsApp</a></div>` })
      + section(`<ul class="keys">${p.claves.map(([n, t]) => `<li><p class="keys__n">${n}</p><p>${t}</p></li>`).join('')}</ul>`, { cls: 'sec--top0', id: 'saber', eyebrow: 'Lo que tienes que saber', title: 'Tres cosas que te conviene saber hoy.' })
      + section(situCards(c, p.situaciones, { cols: 2 }), { cls: 'sec--soft', id: 'llegado', eyebrow: 'Concreta tu caso', title: '¿Qué te ha llegado?', intro: 'Elige lo que más se parezca y te explicamos qué significa y qué puedes hacer.' })
      + section(serviceCards(c, p.servicios), { id: 'ayuda', eyebrow: 'Cómo te ayudamos', title: 'Lo que hacemos en casos como el tuyo.' }),
  }));
}

/* ───────────────────────── Páginas de situación ───────────────────────── */
const glos = Object.fromEntries(GLOSARIO);
for (const k of ORDEN_SITUACIONES) {
  const s = SITUACIONES[k];
  const d = PAGINAS_SITUACION[k];
  add(s.slug, (c) => {
    const fases = d.fases.map((i) => FASES[i]);
    const plazos = PLAZOS.filter((p) => p.sit === k);
    const guias = GUIAS.filter((g) => d.guias.includes(g.slug));
    const body = `
${hero({ eyebrow: 'Tu situación', title: s.titulo, lead: s.desc })}
<div class="wrap layout">
  <article class="prose-col">
    ${pendiente('Falta el texto propio de esta página en el dossier. Mientras llega, se muestra lo que ya explican las guías sobre esta situación.')}
    ${d.intro ? `<p class="big">${d.intro}</p>` : ''}
    ${fases.map((f) => `<section class="block"><p class="block__k">En el juzgado lo llaman: <strong>${f.juzgado}</strong></p><h2>${f.titulo}</h2>
      <div class="two"><div><h3>Qué pasa</h3><p>${f.pasa}</p></div><div><h3>Qué se puede hacer</h3><p>${f.hacer}</p></div></div>
      ${f.plazo ? `<p class="plazo-strip">${icon('clock', 18)} <span><strong>Plazo clave</strong> ${f.plazo}</span></p>` : ''}</section>`).join('')}
    ${d.bloque ? `<section class="block"><h2>${d.bloque.titulo}</h2>${d.bloque.parrafos.map((p) => `<p>${p}</p>`).join('')}</section>` : ''}
    ${plazos.length ? `<section class="block"><h2>Plazos que te afectan</h2><ul class="plazos plazos--mini">${plazos.map((p) => `<li class="plazo${p.clave ? ' plazo--clave' : ''}"><p class="plazo__cifra">${p.cifra}</p><h3>${p.titulo}</h3><p>${p.texto}</p><p class="plazo__desde"><strong>Desde cuándo:</strong> ${p.desde}</p></li>`).join('')}</ul></section>` : ''}
    ${d.nota ? callout('Lo que debes saber', d.nota, { tone: 'warn', ico: 'alert' }) : ''}
    <section class="block"><h2>Palabras que vas a leer</h2><dl class="glos glos--mini">${d.glosario.map((t) => `<div><dt>${t}</dt><dd>${glos[t]}</dd></div>`).join('')}</dl>${linkMore(c, '/ayuda/glosario/', 'Ver el glosario completo')}</section>
    <section class="block"><h2>Cómo te podemos ayudar</h2>${serviceCards(c, d.servicios, { cols: 2 })}</section>
    ${guias.length ? `<section class="block"><h2>Para saber más</h2><ul class="list-links">${guias.map((g) => `<li>${linkMore(c, g.slug, g.titulo)}</li>`).join('')}</ul></section>` : ''}
  </article>
  ${contactAside(c, { title: 'Cuéntanos tu caso', text: 'Dinos qué papel te ha llegado y en qué fecha. Te decimos en qué punto estás y qué opciones reales tienes.' })}
</div>
${section(situCards(c, ORDEN_SITUACIONES.filter((x) => x !== k).slice(0, 6)), { cls: 'sec--tint', title: '¿No es exactamente tu caso?', id: 'otras' })}`;
    return page(c, { title: s.titulo, description: `${s.titulo}: ${s.desc} Qué significa, qué plazos corren y qué puedes hacer.`, breadcrumbs: [['Tu situación', '/tu-situacion/'], [s.titulo, s.slug]], body });
  });
}

/* ───────────────────────── Cómo te ayudamos ───────────────────────── */
add('/servicios/', (c) => page(c, {
  title: 'Qué hacemos', breadcrumbs: [['Qué hacemos', '/servicios/']],
  description: 'Negociamos con quien te reclama y, cuando hace falta, abogados colegiados te defienden en el juzgado. Siempre de parte de quien vive en la casa.',
  body: hero({ eyebrow: 'Qué hacemos', title: 'Conocer, negociar y defender tus intereses.', lead: 'Te explicamos tu situación, negociamos con quien te reclama y, cuando hace falta, abogados colegiados te defienden en el juzgado. Siempre de parte de la propiedad y de quien vive en la casa, nunca de la ocupación ilegal.' })
    + GRUPOS.map((g, i) => section(serviceCards(c, g.servicios), { id: g.id, title: g.titulo, intro: g.desc, cls: i % 2 ? 'sec--tint' : '' })).join('')
    + section(quienHace(), { id: 'quien', cls: 'sec--tint', title: 'Quién hace cada cosa', intro: 'Somos una asesoría, no un despacho de abogados. Así nos repartimos el trabajo.', aside: linkMore(c, '/servicios/como-trabajamos/', 'Cómo trabajamos') })
    + section(situCards(c, ORDEN_SITUACIONES), { id: 'situaciones', title: 'O empieza por lo que te ha llegado', intro: 'Elige tu situación y te explicamos qué significa y qué servicio te conviene.' }),
}));

/* ───────────────────────── Fichas de servicio ───────────────────────── */
for (const [k, s] of Object.entries(SERVICIOS)) {
  add(s.slug, (c) => page(c, {
    title: s.titulo, description: s.lead,
    breadcrumbs: [['Qué hacemos', '/servicios/'], [s.titulo, s.slug]],
    body: `
${hero({ eyebrow: 'Qué hacemos', title: s.titulo, lead: s.lead })}
<div class="wrap layout">
  <article class="prose-col">
    <section class="block"><h2>Para quién es</h2>${ticks(s.paraQuien)}</section>
    <section class="block"><h2>Qué hacemos</h2>${steps(s.hacemos)}</section>
    <section class="block"><h2>Qué se puede conseguir</h2><ul class="outcomes">${s.conseguir.map((t) => `<li>${icon('check', 20)}<span>${t}</span></li>`).join('')}</ul>
      <p class="muted">Depende de cada caso. En la primera valoración te decimos qué es realista en el tuyo.</p></section>
    ${callout('Lo que debes saber', s.saber, { tone: 'warn', ico: 'alert' })}
    <section class="block"><h2>Preguntas</h2>${faq(s.faqs)}</section>
  </article>
  ${contactAside(c)}
</div>
${section(situCards(c, s.situaciones), { id: 'situaciones', cls: 'sec--tint', title: 'Situaciones en las que te ayuda' })}`,
  }));
}

/* ───────────────────────── Cómo trabajamos ───────────────────────── */
add('/servicios/como-trabajamos/', (c) => page(c, {
  title: 'Cómo trabajamos', breadcrumbs: [['Qué hacemos', '/servicios/'], ['Cómo trabajamos', '/servicios/como-trabajamos/']],
  description: 'Desde la primera llamada hasta que el problema queda cerrado, sabrás qué hacemos, quién lo hace y por qué. Ninguna decisión se toma sin ti.',
  body: hero({ eyebrow: 'Nuestro método', title: 'Cómo trabajamos', lead: 'Desde la primera llamada hasta que el problema queda cerrado, sabrás qué hacemos, quién lo hace y por qué. Ninguna decisión se toma sin ti.' })
    + section(steps(PASOS, { cls: 'steps--grid' }), { id: 'pasos', title: 'Paso a paso', cls: 'sec--top0' })
    + section(`<div class="two two--gap">
        <div class="panel"><h3>Qué te preguntaremos en la primera llamada</h3><p>No hace falta que lo sepas todo. Con esto nos basta para orientarte:</p>${ticks(['Qué papel te ha llegado y en qué fecha.', 'Quién vive en la casa y en calidad de qué: propietario, inquilino, familiar o avalista.', 'Si hay una fecha de subasta o de desalojo.', 'Tu situación económica, a grandes rasgos.', 'Qué te gustaría conseguir: quedarte, salir con un acuerdo o cerrar la deuda.'])}</div>
        <div class="panel"><h3>Qué papeles tener a mano</h3><ul class="docs">${['La última carta o notificación que te haya llegado', 'La escritura de la hipoteca', 'Los últimos recibos o un extracto del préstamo', 'Tu contrato de alquiler, si eres inquilino', 'Justificantes de los ingresos de la familia'].map((t) => `<li>${icon('file', 18)}${t}</li>`).join('')}</ul><p class="muted">Si te falta alguno, llama igualmente: lo buscamos contigo.</p></div>
      </div>`, { id: 'llamada', cls: 'sec--tint', title: 'Antes de llamarnos' })
    + section(`<div class="price">
        <p class="big">La primera valoración es gratuita y no te compromete a nada. Antes de hacer cualquier otra cosa, te explicamos por escrito qué haríamos y cuánto costaría, y decides tú.</p>
        ${callout('Justicia gratuita', 'Si no puedes pagar abogado y cumples los requisitos, tienes derecho a justicia gratuita para la parte judicial. Te ayudamos a pedirla.', { tone: 'ok', ico: 'scale' })}
      </div>`, { id: 'precio', title: 'Cuánto cuesta' })
    + section(quienHace(), { id: 'quien', cls: 'sec--tint', title: 'Quién hace cada cosa', intro: 'Somos una asesoría jurídica y financiera. Lo que se presenta en el juzgado lo llevan abogados y procuradores colegiados.' })
    + section(compromisos(), { id: 'compromisos', title: 'Lo que puedes exigirnos', intro: 'Cinco compromisos desde la primera llamada.' }),
}));

/* ───────────────────────── Casos ───────────────────────── */
const CASOS = [
  ['Propietaria con subasta señalada', 'subasta'], ['Inquilino de una vivienda que salía a subasta', 'inquilino'], ['Avalista de la hipoteca de su hijo', 'avalista'],
  ['Familia con fecha de desalojo', 'desalojo'], ['Propietario con la deuda vendida a un fondo', 'fondo'], ['Vivienda ya adjudicada a un fondo', 'adjudicada'],
];
add('/casos/', (c) => page(c, {
  title: 'Casos reales y opiniones', breadcrumbs: [['Casos', '/casos/']],
  description: 'Algunas de las situaciones que hemos ayudado a resolver, contadas sin nombres y con permiso de cada cliente.',
  body: hero({ eyebrow: 'Casos y opiniones', title: 'Casos reales', lead: 'Algunas de las situaciones que hemos ayudado a resolver, contadas sin nombres y con permiso de cada cliente.' })
    + section(`<ul class="cards cards--3 cases">${CASOS.map(([t, k]) => `<li class="case">
        <a class="case__tag" href="${c.u(SITUACIONES[k].slug)}">${icon(SITUACIONES[k].icono, 16)} ${t}</a>
        <h3>${pendiente('Resultado, en una frase')}</h3>
        <h4>Qué pasaba</h4>${pendiente('Dos frases, sin nombres')}
        <h4>Qué hicimos</h4>${pendiente('Dos frases')}
      </li>`).join('')}</ul>
      <p class="muted center">Cada caso es distinto. El resultado de un caso anterior no garantiza el del tuyo.</p>`, { cls: 'sec--top0' })
    + section(`<ul class="cards cards--3 reviews">${[1, 2, 3].map(() => `<li class="review"><p class="review__stars" aria-hidden="true">${icon('star', 18).repeat(5)}</p>${pendiente('Reseña real de Google, con nombre de pila e inicial')}</li>`).join('')}</ul>
      ${pendiente('Enlace a vuestra ficha de Google')}`, { id: 'opiniones', cls: 'sec--tint', title: 'Opiniones de nuestros clientes', intro: 'Reseñas publicadas en Google.' }),
}));

/* ───────────────────────── Comprueba que somos nosotros ───────────────────────── */
add('/comprueba-que-somos-nosotros/', (c) => page(c, {
  title: 'Comprueba que somos nosotros', breadcrumbs: [['Comprueba que somos nosotros', '/comprueba-que-somos-nosotros/']],
  description: 'Si alguien de STOP Subastas ha llamado a tu puerta, es normal que desconfíes. Antes de contarnos nada, comprueba quiénes somos.',
  body: hero({ eyebrow: `${icon('badge', 16)} Verificación`, title: 'Comprueba que somos nosotros', lead: 'Si alguien de STOP Subastas ha llamado a tu puerta, es normal que desconfíes. Antes de contarnos nada, comprueba quiénes somos.', variant: 'dark' })
    + section(`<div class="two two--gap">
        <div class="idcard">
          <p class="idcard__t">Nuestros datos</p>
          <dl>
            ${[['Nombre comercial', EMPRESA.marca], ['Empresa titular', EMPRESA.titular], ['CIF', EMPRESA.cif], ['Domicilio', EMPRESA.domicilio], ['Registro Mercantil', 'Alicante, hoja A-206121, inscripción 1.ª'], ['Teléfono', `<a href="${EMPRESA.telefonoHref}">${EMPRESA.telefono}</a>`], ['Correo', `<a href="mailto:${EMPRESA.correo}">${EMPRESA.correo}</a>`], ['Web', EMPRESA.web]].map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}
          </dl>
          <p class="muted">Puedes comprobar la empresa en el Registro Mercantil con el CIF o la hoja registral.</p>
        </div>
        <div>
          <h2>Cómo supimos de tu vivienda</h2>
          <p>Los bancos y fondos que venden o gestionan préstamos hipotecarios impagados publican o comparten las direcciones de las viviendas afectadas para poder comercializarlos.</p>
          <p>Nosotros solo tenemos esa dirección. No sabemos tu nombre, ni cuánto se debe, ni quién vive en la casa. Por eso vamos en persona: para ofrecer ayuda a quien viva allí, sea propietario, inquilino o familiar.</p>
          ${linkMore(c, '/privacidad/#direcciones', 'Cómo tratamos esa dirección')}
          <h2 class="mt">Cómo es nuestra visita</h2>
          ${ticks(['Te decimos nuestro nombre y que venimos de STOP Subastas.', 'Te dejamos nuestros datos para que llames cuando quieras, o no llames.', 'Si no te interesa, nos vamos y no volvemos.'])}
          ${pendiente('¿Lleváis tarjeta o acreditación con foto? Si es así, se explica aquí.')}
        </div>
      </div>`, { cls: 'sec--top' })
    + section(`<div class="two two--gap">
        <div class="panel panel--no"><h2>Lo que nunca te pediremos</h2><ul class="nos">${['Pedirte dinero en la puerta de tu casa.', 'Pedirte las claves de tu banco o los datos de tus tarjetas.', 'Aconsejarte que dejes de pagar sin estudiar tu caso.', 'Prometerte un resultado que no depende de nosotros.', 'Meterte prisa para que firmes nada en el momento.'].map((t) => `<li>${icon('x', 18)}${t}</li>`).join('')}</ul></div>
        <div class="panel"><h2>Tus derechos</h2>${ticks(['Si firmas un encargo con nosotros en tu casa sin haberlo pedido, tienes 30 días naturales para echarte atrás sin dar explicaciones.', 'Puedes pedirnos en cualquier momento que borremos tu dirección y que no volvamos.', 'Si crees que no hemos tratado bien tus datos, puedes reclamar ante la Agencia Española de Protección de Datos.'])}</div>
      </div>
      `, { cls: 'sec--tint' }),
}));

/* ───────────────────────── Contacto ───────────────────────── */
const PROVINCIAS = ['A Coruña', 'Álava', 'Albacete', 'Alicante', 'Almería', 'Asturias', 'Ávila', 'Badajoz', 'Barcelona', 'Bizkaia', 'Burgos', 'Cáceres', 'Cádiz', 'Cantabria', 'Castellón', 'Ceuta', 'Ciudad Real', 'Córdoba', 'Cuenca', 'Gipuzkoa', 'Girona', 'Granada', 'Guadalajara', 'Huelva', 'Huesca', 'Illes Balears', 'Jaén', 'La Rioja', 'Las Palmas', 'León', 'Lleida', 'Lugo', 'Madrid', 'Málaga', 'Melilla', 'Murcia', 'Navarra', 'Ourense', 'Palencia', 'Pontevedra', 'Salamanca', 'Santa Cruz de Tenerife', 'Segovia', 'Sevilla', 'Soria', 'Tarragona', 'Teruel', 'Toledo', 'Valencia', 'Valladolid', 'Zamora', 'Zaragoza'];
const sel = (id, label, opts) => `<div class="field"><label for="${id}">${label}</label><select id="${id}" name="${id}" required><option value="">Elige una opción</option>${opts.map((o) => `<option>${o}</option>`).join('')}</select></div>`;
add('/contacto/', (c) => page(c, {
  title: 'Contacto', breadcrumbs: [['Contacto', '/contacto/']],
  description: 'Cuéntanos qué te ha llegado y quién vive en la casa. Te llamamos en menos de 24 horas y la primera valoración es gratuita.',
  body: hero({ eyebrow: 'Contacto', title: 'Cuéntanos tu caso', lead: 'Cuéntanos qué te ha llegado y quién vive en la casa. Te llamamos en menos de 24 horas y la primera valoración es gratuita.' })
    + `<div class="wrap layout layout--contact">
  <form class="form" id="form-contacto" novalidate data-mail="${EMPRESA.correo}">
    <h2>Tus datos y tu caso</h2>
    <p class="muted">Solo te pedimos lo necesario para llamarte con tu caso ya mirado.</p>
    <div class="form__row">
      <div class="field"><label for="nombre">Tu nombre</label><input id="nombre" name="nombre" autocomplete="given-name" required></div>
      <div class="field"><label for="telefono">Teléfono</label><input id="telefono" name="telefono" type="tel" autocomplete="tel" inputmode="tel" required></div>
    </div>
    <div class="field"><label for="correo">Correo electrónico <span class="opt">(opcional)</span></label><input id="correo" name="correo" type="email" autocomplete="email"></div>
    <div class="form__row">
      ${sel('quien', '¿Quién eres en la casa?', ['Propietario o titular de la hipoteca', 'Inquilino', 'Familiar que vive en la casa', 'Avalista', 'Vivo en la casa y quiero regularizar mi situación', 'Otro tercero afectado'])}
      ${sel('llegado', '¿Qué te ha llegado?', ['Cartas o llamadas del banco', 'Cartas de un fondo o de una empresa de cobro', 'Una notificación del juzgado', 'Una fecha de subasta', 'Una fecha de desalojo', 'Nada todavía, pero no puedo pagar', 'Otra cosa'])}
    </div>
    <fieldset class="field"><legend>¿Hay alguna fecha señalada?</legend><div class="chips">${['Sí', 'No', 'No lo sé'].map((o, i) => `<label class="chip"><input type="radio" name="fecha" value="${o}"${i === 0 ? ' required' : ''}><span>${o}</span></label>`).join('')}</div></fieldset>
    ${sel('provincia', 'Provincia', PROVINCIAS)}
    <div class="field"><label for="mensaje">Cuéntanos lo que quieras <span class="opt">No hace falta que uses términos legales.</span></label><textarea id="mensaje" name="mensaje" rows="5"></textarea></div>
    <div class="field field--check"><label><input type="checkbox" name="privacidad" required> He leído la información básica sobre protección de datos.</label></div>
    <details class="rgpd">
      <summary>Información básica sobre protección de datos</summary>
      <dl>
        <div><dt>Responsable</dt><dd>${EMPRESA.titular}</dd></div>
        <div><dt>Finalidad</dt><dd>Atender tu consulta y llamarte.</dd></div>
        <div><dt>Legitimación</dt><dd>Tu petición de información antes de un posible encargo.</dd></div>
        <div><dt>Destinatarios</dt><dd>No cedemos tus datos, salvo obligación legal o si nos pides que un abogado colaborador lleve tu caso.</dd></div>
        <div><dt>Derechos</dt><dd>Acceder, rectificar y suprimir tus datos, entre otros.</dd></div>
        <div><dt>Más información</dt><dd><a href="${c.u('/privacidad/')}">Política de privacidad</a></dd></div>
      </dl>
    </details>
    <p class="form__err" role="alert" hidden></p>
    <button class="btn btn--primary btn--lg" type="submit">Enviar mi consulta ${icon('arrow', 18)}</button>
    <p class="muted">Te llamamos en menos de 24 horas.</p>
    <div class="form__ok" hidden tabindex="-1">
      ${icon('check', 28)}
      <div><h3>Se ha abierto tu correo con la consulta preparada</h3><p>Pulsa «Enviar» en tu programa de correo para que nos llegue. Si no se ha abierto, llámanos o escríbenos por WhatsApp.</p></div>
    </div>
  </form>
  <div class="contact-side">
    <div class="urgent">
      <p class="urgent__t">${icon('alert', 20)} ¿Tienes subasta o desalojo en los próximos días?</p>
      <p>No esperes a que te llamemos: llama tú y dilo al principio.</p>
      <a class="btn btn--call btn--block btn--lg" href="${EMPRESA.telefonoHref}">${icon('phone', 20)} Llamar al ${EMPRESA.telefono}</a>
    </div>
    <ul class="channels">
      <li><a href="${EMPRESA.telefonoHref}">${icon('phone', 22)}<span><strong>${EMPRESA.telefono}</strong>Teléfono. Lo más rápido.</span></a></li>
      <li><a href="${EMPRESA.whatsapp}" rel="noopener">${icon('whatsapp', 22)}<span><strong>WhatsApp</strong>Escríbenos y, si quieres, manda foto de los papeles.</span></a></li>
      <li><a href="mailto:${EMPRESA.correo}">${icon('mail', 22)}<span><strong>${EMPRESA.correo}</strong>Para enviar documentos.</span></a></li>
      <li><div>${icon('pin', 22)}<span><strong>Despacho en El Campello</strong>${EMPRESA.domicilio}. Con cita previa.</span></div></li>
      <li><div>${icon('clock', 22)}<span><strong>Horario</strong>${EMPRESA.horario || pendiente('Horario de atención')}</span></div></li>
    </ul>
  </div>
</div>`,
}));

/* ───────────────────────── Guías (índice) ───────────────────────── */
add('/ayuda/', (c) => page(c, {
  title: 'Guías para entender tu situación', breadcrumbs: [['Guías', '/ayuda/']],
  description: 'Explicaciones claras, sin tecnicismos, para que sepas a qué te enfrentas y qué puedes hacer.',
  body: hero({ eyebrow: 'Guías', title: 'Guías para entender tu situación', lead: 'Explicaciones claras, sin tecnicismos, para que sepas a qué te enfrentas y qué puedes hacer. Si después tienes dudas, te las resolvemos en una llamada.' })
    + section(`<ul class="cards cards--3">${GUIAS.map((g) => `<li><a class="guide-card" href="${c.u(g.slug)}">${icon(g.icono, 22)}<h3>${g.titulo}</h3><p>${g.desc}</p></a></li>`).join('')}</ul>`, { cls: 'sec--top0' })
    + section(`<ol class="mini-phases">${FASES.map((f, i) => `<li><a href="${c.u('/ayuda/proceso/#fase-' + (i + 1))}"><span>${i + 1}</span>${f.titulo}</a></li>`).join('')}</ol>${linkMore(c, '/ayuda/proceso/', 'El procedimiento, paso a paso')}`, { cls: 'sec--tint', title: 'Las siete fases, de un vistazo', id: 'fases' })
    + section(situCards(c, ORDEN_SITUACIONES), { title: 'O empieza por lo que te ha llegado', id: 'situaciones' }),
}));

/* ───────────────────────── Procedimiento ───────────────────────── */
add('/ayuda/proceso/', (c) => page(c, {
  title: 'El procedimiento, paso a paso', breadcrumbs: [['Guías', '/ayuda/'], ['El procedimiento', '/ayuda/proceso/']],
  description: 'Una ejecución hipotecaria pasa por siete fases. En cada una hay algo que se puede hacer, y cuanto antes se actúa, más opciones quedan.',
  body: hero({ eyebrow: 'Guía', title: 'El procedimiento, paso a paso', lead: 'Una ejecución hipotecaria pasa por siete fases. En cada una hay algo que se puede hacer, y cuanto antes se actúa, más opciones quedan.' })
    + `<div class="wrap layout"><article class="prose-col">
      <p class="big">La ejecución hipotecaria es el procedimiento con el que el banco o el fondo pide al juzgado que venda la casa para cobrar lo que se le debe. Empieza mucho antes de la subasta y no termina con ella: después pueden venir el desalojo y, a veces, una deuda que sigue viva.</p>
      <ol class="timeline">${FASES.map((f, i) => `<li id="fase-${i + 1}"><span class="timeline__n">${i + 1}</span><div class="timeline__body">
        <h2>${f.titulo}</h2><p class="block__k">En el juzgado lo llaman: <strong>${f.juzgado}</strong></p>
        <div class="two"><div><h3>Qué pasa</h3><p>${f.pasa}</p></div><div><h3>Qué se puede hacer</h3><p>${f.hacer}</p></div></div>
        ${f.plazo ? `<p class="plazo-strip">${icon('clock', 18)} <span><strong>Plazo clave</strong> ${f.plazo}</span></p>` : ''}
        ${linkMore(c, SITUACIONES[f.sit].slug, 'Más sobre esta situación')}</div></li>`).join('')}</ol>
      <section class="block"><h2>Si después queda deuda</h2>${PAGINAS_SITUACION.deuda.bloque.parrafos.map((p) => `<p>${p}</p>`).join('')}${linkMore(c, SITUACIONES.deuda.slug, 'Perdí la casa y aún me reclaman la deuda')}</section>
      <section class="block"><h2>Cuánto dura todo</h2><p>Depende mucho del juzgado y de lo que haga cada parte: desde unos meses hasta varios años. Lo que no depende del juzgado son tus plazos para actuar, y esos son cortos.</p>${linkMore(c, '/ayuda/plazos/', 'Plazos que no puedes dejar pasar')}</section>
    </article>${contactAside(c, { title: '¿En qué fase estás?', text: 'Si no lo sabes, llámanos con el último papel que te haya llegado y lo miramos contigo.' })}</div>`,
}));

/* ───────────────────────── Plazos ───────────────────────── */
add('/ayuda/plazos/', (c) => page(c, {
  title: 'Plazos que no puedes dejar pasar', breadcrumbs: [['Guías', '/ayuda/'], ['Plazos', '/ayuda/plazos/']],
  description: 'Algunos plazos corren contra ti desde el día en que recibes un papel. Si se te escapan, se pierden opciones que ya no vuelven.',
  body: hero({ eyebrow: 'Guía', title: 'Plazos que no puedes dejar pasar', lead: 'Algunos plazos corren contra ti desde el día en que recibes un papel. Si se te escapan, se pierden opciones que ya no vuelven.' })
    + section(`${callout('Cómo se cuentan', 'Los días hábiles no incluyen sábados, domingos ni festivos, ni el mes de agosto ni los días del 24 de diciembre al 6 de enero. Los días naturales cuentan todos. Si no sabes qué día recibiste la notificación, llama hoy: lo comprobamos contigo.', { ico: 'calendar' })}
      <ul class="plazos">${PLAZOS.map((p) => `<li class="plazo${p.clave ? ' plazo--clave' : ''}">
        <p class="plazo__cifra">${p.cifra}</p>${p.clave ? '<p class="plazo__badge">El más importante</p>' : ''}
        <h2>${p.titulo}</h2><p>${p.texto}</p>
        <p class="plazo__desde"><strong>Desde cuándo:</strong> ${p.desde}</p>
        ${linkMore(c, p.href || SITUACIONES[p.sit].slug, p.hrefTexto || 'Más sobre esta situación')}
      </li>`).join('')}</ul>`, { cls: 'sec--top0' }),
}));

/* ───────────────────────── Glosario ───────────────────────── */
add('/ayuda/glosario/', (c) => {
  const letras = [...new Set(GLOSARIO.map(([t]) => t[0].toUpperCase()))];
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  return page(c, {
    title: 'Glosario sin tecnicismos', breadcrumbs: [['Guías', '/ayuda/'], ['Glosario', '/ayuda/glosario/']],
    description: 'Las palabras que aparecen en los papeles del juzgado y del banco, explicadas en una o dos frases.',
    body: hero({ eyebrow: 'Guía', title: 'Glosario sin tecnicismos', lead: 'Las palabras que aparecen en los papeles del juzgado y del banco, explicadas en una o dos frases. Si no encuentras una, pregúntanos.' })
      + `<div class="wrap glos-tools">
        <label class="search" for="glos-q">${icon('search', 20)}<input id="glos-q" type="search" placeholder="Busca una palabra: subasta, lanzamiento, quita…" autocomplete="off" data-glos-search></label>
        <nav class="az" aria-label="Letras">${letras.map((l) => `<a href="#letra-${l}">${l}</a>`).join('')}</nav>
      </div>
      <div class="wrap glos-wrap">${letras.map((l) => `<section class="glos-sec" id="letra-${l}" data-glos-sec><h2 class="glos-letter">${l}</h2><dl class="glos">${GLOSARIO.filter(([t]) => t[0].toUpperCase() === l).map(([t, d]) => `<div data-glos-item data-k="${esc(norm(t + ' ' + d))}"><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl></section>`).join('')}
      <p class="glos-empty" hidden data-glos-empty>No encontramos esa palabra. <a href="${c.u('/contacto/')}">Pregúntanos</a> y te la explicamos.</p></div>`,
  });
});

/* ───────────────────────── Ayudas públicas ───────────────────────── */
add('/ayuda/ayudas-publicas/', (c) => page(c, {
  title: 'Ayudas públicas y Código de Buenas Prácticas', breadcrumbs: [['Guías', '/ayuda/'], ['Ayudas públicas', '/ayuda/ayudas-publicas/']],
  description: 'Si tienes pocos ingresos, la ley y las administraciones ofrecen ayudas que mucha gente no pide porque no las conoce.',
  body: hero({ eyebrow: 'Guía', title: 'Ayudas públicas y Código de Buenas Prácticas', lead: 'Si tienes pocos ingresos, la ley y las administraciones ofrecen ayudas que mucha gente no pide porque no las conoce. Estas son las principales.' })
    + `<div class="wrap layout"><article class="prose-col">
      <section class="block"><h2>Código de Buenas Prácticas</h2>
        <p>Es un conjunto de medidas para familias con pocos ingresos que no pueden pagar la hipoteca de su vivienda habitual. Solo obliga a los bancos y entidades que se han adherido.</p>
        <p>Para acogerte, en general tienes que acreditar tres cosas: que los ingresos de la familia no superan un límite ligado al IPREM; que la cuota se lleva más de la mitad de los ingresos netos, o más del 40 % si hay discapacidad, dependencia o enfermedad incapacitante; y que en los últimos cuatro años ha aumentado mucho lo que te cuesta la hipoteca o ha surgido una circunstancia de especial vulnerabilidad.</p>
        <h3>Qué medidas incluye</h3>
        ${steps(['Primero, reestructurar la deuda: cinco años pagando solo intereses, con un interés más bajo, y más plazo para devolver el préstamo.', 'Si eso no basta, el banco puede ofrecer una rebaja de la deuda, aunque no está obligado.', 'Si nada de lo anterior funciona, puedes pedir la dación en pago, y el banco adherido debe aceptarla. Después puedes seguir en la casa dos años pagando un alquiler asumible.'])}
        ${callout('', 'Hubo además un código temporal para quienes sufrieron la subida de tipos de interés. El plazo general para pedirlo terminó en noviembre de 2025, aunque algunas entidades lo han prorrogado por su cuenta: pregunta a la tuya. Si tu préstamo lo tiene ahora un fondo, comprueba también si está adherido.', { ico: 'info' })}
      </section>
      <section class="block"><h2>Suspensión del desalojo</h2><p>Hasta el 15 de mayo de 2028, la ley permite suspender el desalojo de la vivienda habitual de familias en situación de especial vulnerabilidad: por ejemplo, con hijos menores, personas con discapacidad o mayores a cargo, y con ingresos bajos.</p><p>No cancela la deuda ni el procedimiento, pero te da tiempo para negociar o buscar otra vivienda.</p>${linkMore(c, SITUACIONES.desalojo.slug, 'Tengo fecha de desalojo')}</section>
      <section class="block"><h2>Justicia gratuita</h2><p>Si tus ingresos no superan ciertos límites, tienes derecho a abogado y procurador de oficio sin pagarlos. Se pide en el Colegio de Abogados de tu zona.</p>${callout('', 'Pídela en cuanto recibas la notificación del juzgado, sin esperar al último día de plazo.', { tone: 'warn', ico: 'alert' })}</section>
      <div class="two two--gap">
        <section class="panel"><h2>Servicios sociales de tu ayuntamiento</h2><p>Pueden darte ayudas de emergencia para pagar suministros o el alquiler, orientarte sobre vivienda social y, si hace falta, emitir informes sobre tu situación.</p></section>
        <section class="panel"><h2>Ayudas al alquiler y vivienda social</h2><p>Las comunidades autónomas convocan ayudas al alquiler con fondos del plan estatal de vivienda, y algunas tienen programas para familias que han perdido su casa. Cada una tiene sus requisitos y sus plazos de solicitud.</p></section>
      </div>
      <section class="block"><h2>Ingreso Mínimo Vital y bono social</h2><p>El Ingreso Mínimo Vital es una prestación de la Seguridad Social para hogares con ingresos muy bajos. El bono social rebaja la factura de la luz a consumidores vulnerables y se pide a las comercializadoras de referencia.</p></section>
      <section class="block"><h2>Cómo te ayudamos con esto</h2>${ticks(['Comprobamos si cumples los requisitos de cada ayuda.', 'Te decimos qué papeles necesitas y te ayudamos a reunirlos.', 'Presentamos la petición al banco o al fondo y la seguimos.'])}${linkMore(c, '/servicios/', 'Todo lo que hacemos')}</section>
    </article>${contactAside(c, { title: '¿Cumples los requisitos?', text: 'Lo comprobamos contigo en la primera valoración, que es gratuita.' })}</div>`,
}));

/* ───────────────────────── Legales ───────────────────────── */
const legal = (path, title, lead, html, upd = '21 de noviembre de 2026') => add(path, (c) => page(c, {
  title, description: lead, breadcrumbs: [[title, path]],
  body: hero({ eyebrow: 'Información legal', title, lead, meta: upd ? `Última actualización: ${upd}` : '' }) + `<div class="wrap"><article class="legal">${typeof html === 'function' ? html(c) : html}</article></div>`,
}));

legal('/aviso-legal/', 'Aviso legal', 'Quién está detrás de esta web y en qué condiciones puedes usarla.', (c) => `
  <h2>Quién está detrás de esta web</h2>
  <p>Conforme al artículo 10 de la Ley 34/2002, de servicios de la sociedad de la información y de comercio electrónico, estos son los datos del titular de stopsubastas.com:</p>
  <dl class="kv">${[['Titular', EMPRESA.titular], ['Nombre comercial', EMPRESA.marca], ['CIF', EMPRESA.cif], ['Domicilio', EMPRESA.domicilio], ['Registro', EMPRESA.registro], ['Correo', `<a href="mailto:${EMPRESA.correo}">${EMPRESA.correo}</a>`], ['Teléfono', `<a href="${EMPRESA.telefonoHref}">${EMPRESA.telefono}</a>`]].map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>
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

/* ───────────────────────── 404 ───────────────────────── */
add('/404/', (c) => page(c, {
  title: 'No encontramos esta página', description: 'La página que buscas no existe o ha cambiado de dirección.',
  body: hero({ eyebrow: 'Error 404', title: 'No encontramos esta página', lead: 'Puede que haya cambiado de dirección. Empieza por lo que te ha llegado o llámanos directamente.' }) + section(situCards(c, ORDEN_SITUACIONES.slice(0, 6)), { cls: 'sec--top0' }),
}));

/* ───────────────────────── Escritura ───────────────────────── */
rmSync(OUT, { recursive: true, force: true });
for (const p of pages) {
  const html = p.render(ctx(p.path));
  const dir = join(OUT, p.path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
}
// 404 en la raíz para hosting estático (Netlify, GitHub Pages…): rutas absolutas.
const notFound = pages.find((p) => p.path === '/404/').render({ path: '/404/', u: (h) => h, asset: (f) => '/assets/' + f });
writeFileSync(join(OUT, '404.html'), notFound);
cpSync(join(ROOT, 'src/assets'), join(OUT, 'assets'), { recursive: true });

const urls = pages.filter((p) => p.path !== '/404/').map((p) => `  <url><loc>${EMPRESA.dominio}${p.path}</loc></url>`).join('\n');
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${EMPRESA.dominio}/sitemap.xml\n`);
console.log(`✓ ${pages.length} páginas generadas en site/`);
