// Generador de la web estática de STOP Subastas.
// Uso: node src/build.mjs  → escribe la web completa en ./site
// Los textos viven en ./contenido/*.json; este archivo solo monta las páginas.
import { mkdirSync, writeFileSync, readFileSync, rmSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { cargar, esc, t, p, plano, esPendiente, PENDIENTES, setPagina } from './lib/texto.mjs';
import { ctx, page, phero, btnCita } from './lib/layout.mjs';
import { icon } from './lib/icons.mjs';
import { paginasLegales } from './lib/legal.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, process.env.PREVIEW === '1' ? 'site-preview' : 'site');

const S = cargar(ROOT, 'sitio.json');
const INICIO = cargar(ROOT, 'inicio.json');
const { perfiles: PERFILES, titulosBloques: TB, paginaPerfil: PP } = cargar(ROOT, 'perfiles.json');
const TS = cargar(ROOT, 'tu-situacion.json');
const DIAG = cargar(ROOT, 'diagnostico.json');
const CT = cargar(ROOT, 'como-trabajamos.json');
const FAQ = cargar(ROOT, 'preguntas-frecuentes.json');
const QS = cargar(ROOT, 'quienes-somos.json');
const CO = cargar(ROOT, 'contacto.json');
const E = S.empresa;

const pages = [];
const add = (path, render) => pages.push({ path, render });
const render = (c, opts) => page(c, S, PERFILES, opts);
const ICONO_PERFIL = Object.fromEntries(PERFILES.map((x) => [x.id, x.icono || 'home']));
const FORM = S.formulario || {};

// Comprobación del diagnóstico: entre minimoPreguntas y maximoPreguntas por perfil.
for (const x of PERFILES) {
  const n = DIAG.perfiles[x.id]?.preguntas?.length ?? 0;
  if (n < (DIAG.minimoPreguntas || 0) || n > (DIAG.maximoPreguntas || Infinity)) console.warn(`⚠ diagnostico.json: el perfil «${x.id}» tiene ${n} preguntas (deben ser entre ${DIAG.minimoPreguntas} y ${DIAG.maximoPreguntas}).`);
}
for (const id of Object.keys(DIAG.perfiles)) if (!PERFILES.some((x) => x.id === id)) console.warn(`⚠ diagnostico.json: «${id}» no es ningún perfil de perfiles.json.`);

const ORG_SCHEMA = {
  '@context': 'https://schema.org', '@type': 'ProfessionalService',
  name: E.marca, legalName: E.titular, taxID: E.cif, url: E.dominio, email: E.correo, areaServed: 'ES',
  ...(E.telefonoEnlace ? { telephone: E.telefonoEnlace.replace('tel:', '') } : {}),
  address: { '@type': 'PostalAddress', streetAddress: 'Carrer de Sant Bartomeu, 35, local 57', postalCode: '03560', addressLocality: 'El Campello', addressRegion: 'Alicante', addressCountry: 'ES' },
};

/* ───────────────────────── Piezas reutilizables ───────────────────────── */
const enlaceMas = (c, href, txt) => `<a class="mas" href="${c.u(href)}">${t(txt)} ${icon('arrow', 18)}</a>`;
const garantias = (cls = '') => `<ul class="garantias${cls ? ' ' + cls : ''}">${S.garantias.map((g) => `<li>${icon('check', 18)} ${t(g)}</li>`).join('')}</ul>`;
const datosConfianza = (lista, cls = '') => `<ul class="datos${cls ? ' ' + cls : ''}">${lista.map((d) => `<li><strong>${t(d.cifra)}</strong><span>${t(d.texto)}</span></li>`).join('')}</ul>`;
const cabSeccion = (etiqueta, titulo, aside = '', id = '') => `<div class="sec__head${aside ? ' sec__head--split' : ''}"><div>${etiqueta ? `<p class="kicker">${t(etiqueta)}</p>` : ''}<h2${id ? ` id="${id}"` : ''}>${t(titulo)}</h2></div>${aside}</div>`;

// Franja «Nuestro compromiso» (portada, Quiénes somos y perfil 6).
const franjaCompromiso = (id = 'comp-t', { portada = false } = {}) => S.compromiso ? `
<section class="compromiso${portada ? ' compromiso--portada' : ''}" aria-labelledby="${id}">
  <div class="wrap">
    <div class="compromiso__in">
      <h2 class="compromiso__t" id="${id}"><span class="compromiso__ico">${icon('shield', 24)}</span>${t(S.compromiso.etiqueta)}</h2>
      <p class="compromiso__txt">${t(S.compromiso.texto)}</p>
    </div>
  </div>
</section>` : '';

const tarjetasPerfil = (c, { hrefDe = (x) => `/tu-situacion/${x.id}/`, cls = '', excluir = '' } = {}) => `<ul class="perfiles${cls ? ' ' + cls : ''}">${PERFILES.filter((x) => x.id !== excluir).map((x, i) => `
  <li><a class="perfil" href="${c.u(hrefDe(x))}">
    <span class="perfil__top"><span class="perfil__ico">${icon(ICONO_PERFIL[x.id], 18)}</span><span class="perfil__n">0${i + 1}</span></span>
    <span class="perfil__t">${t(x.titulo)}</span>
    ${x.resumen ? `<span class="perfil__d">${t(x.resumen)}</span>` : ''}
    <span class="perfil__go">${icon('arrow', 20)}</span>
  </a></li>`).join('')}</ul>`;

const pasosLinea = (c) => `<ol class="pasos-linea" data-pasos>${CT.pasos.map((x, i) => `<li style="--i:${i}"><span class="pasos-linea__n">${i + 1}</span><h3>${t(x.titulo)}</h3>${p(x.resumen)}</li>`).join('')}</ol>`;

const faqItem = (q, i, idp) => `<details class="faq__item" data-faq-item>
  <summary><span class="faq__q">${t(q.pregunta)}</span><span class="faq__ico" aria-hidden="true"></span></summary>
  <div class="faq__a">
    ${q.video ? `<figure class="faq__video"><video src="${esc(q.video)}" controls preload="none" playsinline></video></figure>` : ''}
    <div class="faq__txt">${p(q.respuesta)}</div>
  </div>
</details>`;

// Formulario de cita: en Contacto y, tras el resultado, en el cuestionario de «Tu situación» (diag: true).
function formulario(c, id = 'form-cita', { titulo = true, diag = false } = {}) {
  const F = CO.formulario;
  const campo = (name, label, attrs = '', opcional = false) => `<div class="field"><label for="${id}-${name}">${t(label)}${opcional ? ` <span class="opt">${t(F.opcional)}</span>` : ''}</label><input id="${id}-${name}" name="${name}" ${attrs}${opcional ? '' : ' required'}></div>`;
  // Envía a enviar.php (script propio en Hostinger). Funciona también sin JavaScript.
  return `<form class="form" id="${id}" action="${c.u(FORM.script)}" method="post" novalidate data-form-cita data-err="${esc(F.error)}" data-err-envio="${esc(F.errorEnvio)}" data-enviando="${esc(F.enviando)}">
    <input type="hidden" name="formulario" value="${diag ? 'diagnostico' : 'contacto'}">
    <input type="hidden" name="t" value="" data-form-t>
    <div class="form__trampa" aria-hidden="true"><label for="${id}-web">No rellenes este campo</label><input id="${id}-web" name="web" type="text" tabindex="-1" autocomplete="off"></div>
    ${titulo ? `<h2 class="form__t">${t(F.titulo)}</h2>` : ''}
    ${diag ? `<input type="hidden" name="situacion" value="" data-diag-situacion>
    <input type="hidden" name="valoracion" value="" data-diag-valoracion>
    <input type="hidden" name="indicadores" value="" data-diag-indicadores>
    <input type="hidden" name="respuestas" value="" data-diag-respuestas>
    <div class="form__row">${campo('municipio', F.municipio, 'autocomplete="address-level2"')}${campo('nombre', F.nombre, 'autocomplete="name"')}</div>
    <div class="form__row">${campo('telefono', F.telefono, 'type="tel" autocomplete="tel" inputmode="tel"')}${campo('horario', F.horario)}</div>
    <div class="field"><label for="${id}-mensaje">${t(F.mensajeDiag)} <span class="opt">${t(F.opcional)}</span></label><textarea id="${id}-mensaje" name="mensaje" rows="3"></textarea></div>` : `
    <div class="form__row">${campo('nombre', F.nombre, 'autocomplete="name"')}${campo('telefono', F.telefono, 'type="tel" autocomplete="tel" inputmode="tel"')}</div>
    <div class="field"><label for="${id}-perfil">${t(F.perfil)}</label>
      <select id="${id}-perfil" name="situacion" required><option value="">${esc(F.perfilElige)}</option>${PERFILES.map((x) => `<option value="${esc(plano(x.titulo))}">${esc(plano(x.titulo))}</option>`).join('')}<option>${esc(F.perfilOtra)}</option></select></div>
    <div class="field"><label for="${id}-mensaje">${t(F.mensaje)} <span class="opt">${t(F.opcional)}</span></label><textarea id="${id}-mensaje" name="mensaje" rows="4"></textarea></div>`}
    <div class="form__legal">
      <p class="form__aviso">${CO.rgpd.filas.map(([k, v]) => `<b>${t(k)}:</b> ${t(v)}`).join(' ')} ${t(CO.rgpd.masInfo)} <a href="${c.u('/privacidad/')}">${t(CO.rgpd.masInfoEnlace)}</a>.</p>
      <div class="field field--check"><label><input type="checkbox" name="privacidad" value="acepto" required> <span>${t(F.consentimiento)} <a href="${c.u('/privacidad/')}">${t(F.consentimientoEnlace)}</a>.</span></label></div>
      <div class="field field--check"><label><input type="checkbox" name="comercial" value="si"> <span>${t(F.comercial)} <span class="opt">${t(F.opcional)}</span></span></label></div>
    </div>
    <p class="form__err" role="alert" hidden></p>
    <button class="btn btn--granate btn--lg btn--block" type="submit">${t(F.enviar)} ${icon('arrow', 18)}</button>
    <p class="form__ok" role="status" hidden tabindex="-1">${t(F.ok)}</p>
  </form>`;
}

/* ───────────────────────── 1. Inicio ───────────────────────── */
// Botones de contacto directo (llamar y WhatsApp), para quien no quiere rellenar nada.
const contactoDirecto = (cls = '') => `<div class="directo${cls ? ' ' + cls : ''}">
  <a class="btn btn--wa" href="${esc(E.whatsappEnlace)}" rel="noopener">${icon('whatsapp', 20)} ${t(S.whatsappBoton)}</a>
  <a class="btn btn--linea" href="${esc(E.telefonoEnlace)}">${icon('phone', 18)} ${t(S.llamarBoton)} · ${t(E.telefono)}</a>
</div>`;

// Selector de caso de la portada: una fila con los 6 casos; al pulsar uno se ven algunas preguntas y el botón de empezar.
const selectorCaso = (c) => {
  const TSI = INICIO.tuSituacion;
  return `<div class="caso" data-caso>
    <div class="caso__tabs" role="tablist" aria-label="${esc(plano(TS.elegir.titulo))}">${PERFILES.map((x) => `
      <button type="button" class="caso__tab" role="tab" id="tab-${x.id}" aria-selected="false" aria-controls="caso-${x.id}" data-caso-tab="${x.id}">${icon(ICONO_PERFIL[x.id], 20)}<span>${t((TSI.cortos || {})[x.id] || x.titulo)}</span></button>`).join('')}
    </div>
    <p class="caso__pista" data-caso-pista>${icon('arrow', 16)} ${t(TSI.pista)}</p>
    ${PERFILES.map((x) => {
      const qs = preguntasPerfil(x.id);
      return `<div class="caso__panel" id="caso-${x.id}" role="tabpanel" aria-labelledby="tab-${x.id}" data-caso-panel="${x.id}" hidden>
        <div class="caso__ej">
          <p class="caso__titulo">${t(x.titulo)}</p>
          <p class="caso__ej-t">${t(TSI.ejemplos)}</p>
          <ol>${qs.slice(0, 3).map((q) => `<li>${t(q.texto)}</li>`).join('')}</ol>
        </div>
        <div class="caso__accion">
          <a class="btn btn--granate btn--lg" href="${c.u(`/tu-situacion/?perfil=${x.id}`)}" data-elegir="${x.id}">${t(TSI.empezar.replace('{n}', qs.length))} ${icon('arrow', 18)}</a>
          <p class="caso__hablar">${t(TSI.hablar)}</p>
          ${contactoDirecto('directo--sm')}
        </div>
      </div>`;
    }).join('')}
  </div>`;
};

// Cierre de la portada: la frase entera, con el mismo peso, y debajo los botones.
const cierre = (c) => `<section class="sec cierre-sec" aria-labelledby="cierre-t">
  <div class="wrap">
    <div class="cierre">
      <h2 class="cierre__frase" id="cierre-t">${t(INICIO.cierre.texto)}</h2>
      <div class="cierre__btns"><a class="btn btn--blanco btn--lg" href="${c.u('/contacto/')}">${t(INICIO.cierre.titulo)} ${icon('arrow', 18)}</a><a class="btn btn--linea-claro btn--lg" href="${esc(E.whatsappEnlace)}" rel="noopener">${icon('whatsapp', 20)} ${t(S.whatsappBoton)}</a></div>
      ${garantias('garantias--claro')}
    </div>
  </div>
</section>`;

add('/', (c) => {
  const H = INICIO.hero;
  const principales = FAQ.temas.flatMap((x) => x.preguntas).filter((q) => q.principal).slice(0, 5);
  const N = H.notificacion;
  const TSI = INICIO.tuSituacion;
  const QI = INICIO.quienesSomos;
  const P = QS.porQue;
  // Titular: la palabra tachada rota (el banco → el fondo buitre → el inversor). Todas ocupan la misma celda,
  // así el ancho es el de la más larga y «tu familia» no se mueve.
  const rota = (H.tachadoRota || []).filter(Boolean);
  const titularHero = t(H.titular).replace(/<s class="tachado">.*?<\/s>/, (m) => rota.length > 1
    ? `<span class="rota" data-rota>${rota.map((w, i) => `<s class="tachado${i ? '' : ' is-on'}">${esc(w)}</s>`).join('')}</span>`
    : `<span class="rota">${m}</span>`);
  // La cédula del juzgado. El sello STOP cae justo encima de quién va a por ti (fondos, inversores, empresas de
  // desocupación). Fuera del papel: «Ellos ya tienen a sus expertos. Ahora tú también tienes a STOP Subastas».
  const sello = `<svg class="notif__oct" viewBox="0 0 100 100" aria-hidden="true"><path class="o1" d="M29.3 0h41.4L100 29.3v41.4L70.7 100H29.3L0 70.7V29.3z"/><path class="o2" d="M31.4 6h37.2L94 31.4v37.2L68.6 94H31.4L6 68.6V31.4z"/><text x="50" y="59" text-anchor="middle">${esc(plano(N.stop || 'STOP'))}</text></svg>`;
  const hero = `<section class="hero" aria-labelledby="hero-t">
  <div class="wrap hero__in">
    <div class="hero__txt">
      <p class="kicker">${t(S.logo.lema)}</p>
      <h1 class="hero__t" id="hero-t">${H.titularLectores ? `<span class="visually-hidden">${t(H.titularLectores)}</span>` : ''}<span${H.titularLectores ? ' aria-hidden="true"' : ''}>${titularHero}</span></h1>
      ${H.subtitulo ? `<p class="hero__sub">${t(H.subtitulo)}</p>` : ''}
      <div class="hero__btns">
        <a class="btn btn--granate btn--lg" href="#tu-caso">${t(S.botonDiagnostico)} ${icon('arrow', 18)}</a>
        <a class="btn btn--linea btn--lg" href="${c.u('/contacto/')}">${t(S.botonCita)}</a>
      </div>
    </div>
    ${N ? `<aside class="hero__notif" aria-label="${esc(plano(N.documento))}">
      <div class="notif"><div class="notif__papel">
        <div class="notif__cab"><span class="notif__sigla" aria-hidden="true">${esc(N.sigla)}</span><p class="notif__org">${t(N.organo)}<span class="notif__doc">${t(N.documento)}</span></p></div>
        <dl class="notif__campos">${(N.campos || []).map(([k, v]) => `<dt>${t(k)}</dt><dd>${t(v)}</dd>`).join('')}</dl>
        <div class="notif__lineas" aria-hidden="true"><i></i><i></i><i></i></div>
        <p class="notif__req">${t(N.requerimiento)}</p>
        <div class="notif__fin">
          <p class="notif__stop">${sello}<span class="visually-hidden">${t(N.stop || 'STOP')}</span></p>
          <ul class="notif__partes">${(N.partes || []).map((x) => `<li>${t(x)}</li>`).join('')}</ul>
        </div>
      </div></div>
      <div class="notif__pie">
        <p class="notif__t">${t(N.texto)}</p>
        <p class="notif__ahora">${t(N.sello)}</p>
      </div>
    </aside>` : ''}
    ${garantias('hero__gar')}
  </div>
</section>`;
  return render(c, {
    title: INICIO.seo.titulo, description: INICIO.seo.descripcion, banda: false, schema: ORG_SCHEMA, bodyClass: 'es-inicio',
    body: `
${hero}
${franjaCompromiso('comp-t', { portada: true })}

<section class="sec" aria-labelledby="qs-t">
  <div class="wrap">
    <div class="qs-cab">
      <div><p class="kicker">${t(QI.etiqueta)}</p><h2 id="qs-t">${t(QI.titulo)}</h2></div>
      <div class="qs-cab__txt">${p(QI.texto)}</div>
    </div>
    <ul class="socios" aria-label="${esc(plano(QI.equipoTitulo))}">${QS.equipo.fichas.map((f) => `<li class="socio">
      ${f.foto ? `<img class="socio__foto" src="${esc(f.foto)}" alt="" width="72" height="72" loading="lazy">` : `<span class="socio__foto socio__foto--ini" aria-hidden="true">${esc(iniciales(f.nombre))}</span>`}
      <div><h3 class="socio__n">${t(f.nombre)}</h3><p class="socio__cargo">${t(f.cargo)}</p>${p(f.texto, 'socio__txt')}</div>
    </li>`).join('')}</ul>
    <article class="porque" aria-labelledby="pq-t">
      <header class="porque__cab">
        <h3 class="porque__t" id="pq-t">${t(P.titulo)}</h3>
        ${P.firma ? `<p class="porque__firma"><span class="socio__foto socio__foto--ini" aria-hidden="true">${esc(iniciales(QS.equipo.fichas[0].nombre))}</span><span>${t(P.firma.replace(/^—\s*/, ''))}</span></p>` : ''}
      </header>
      <div class="porque__txt">${p(P.texto)}</div>
    </article>
    <p class="qs-mas">${enlaceMas(c, '/quienes-somos/', QI.enlace)}</p>
  </div>
</section>

<section class="sec sec--suave sec--red" aria-labelledby="red-t">
  <div class="wrap red">
    <div><h2 id="red-t">${t(QS.red.titulo)}</h2>${p(QS.red.texto)}</div>
    ${datosConfianza(QS.red.datos, 'datos--red')}
  </div>
</section>

<section class="sec sec--caso" id="tu-caso" aria-labelledby="sit-t">
  <div class="wrap">
    <div class="sec__head sec__head--split">
      <div><p class="kicker">${t(TSI.etiqueta)}</p><h2 id="sit-t">${t(TSI.titulo)}${TSI.formulario ? ` <span class="sello-form">${icon('letter', 16)} ${t(TSI.formulario)}</span>` : ''}</h2></div>
      ${enlaceMas(c, '/tu-situacion/', TSI.enlace)}
    </div>
    ${cuestionario(c, { portada: true })}
  </div>
</section>

<section class="sec sec--suave" aria-labelledby="ct-t">
  <div class="wrap">
    ${cabSeccion(INICIO.comoTrabajamos.etiqueta, INICIO.comoTrabajamos.titulo, enlaceMas(c, '/como-trabajamos/', INICIO.comoTrabajamos.enlace), 'ct-t')}
    ${pasosLinea(c)}
  </div>
</section>

<section class="sec" aria-labelledby="faq-t">
  <div class="wrap faq-inicio">
    <div>
      ${cabSeccion(INICIO.preguntas.etiqueta, INICIO.preguntas.titulo, '', 'faq-t')}${enlaceMas(c, '/preguntas-frecuentes/', INICIO.preguntas.enlace)}
      <div class="faq-ayuda"><p class="faq-ayuda__t">${t(FAQ.noEncuentras.titulo)}</p>${p(FAQ.noEncuentras.texto)}${contactoDirecto('directo--sm')}</div>
    </div>
    <div class="faq">${principales.map((q, i) => faqItem(q, i)).join('')}</div>
  </div>
</section>

${cierre(c)}
${process.env.PREVIEW === '1' ? `<div class="cambia-diseno"><a href="${c.u('/propuesta-b/')}">Ver la propuesta B →</a><a href="./comparar.html">Comparar A y B</a></div>` : ''}`,
  });
});

/* ───────────────────────── Propuesta B de portada (solo en la vista previa) ─────────────────────────
   Mismos textos que la portada; otro diseño: editorial, sobre papel claro, con índice lateral y animaciones. */
if (process.env.PREVIEW === '1') add('/propuesta-b/', (c) => {
  const H = INICIO.hero;
  const N = H.notificacion;
  const TSI = INICIO.tuSituacion;
  const QI = INICIO.quienesSomos;
  const P = QS.porQue;
  const principales = FAQ.temas.flatMap((x) => x.preguntas).filter((q) => q.principal).slice(0, 5);
  const rota = (H.tachadoRota || []).filter(Boolean);
  const titularHero = t(H.titular).replace(/<s class="tachado">.*?<\/s>/, () => `<span class="rota" data-rota>${rota.map((w, i) => `<s class="tachado${i ? '' : ' is-on'}">${esc(w)}</s>`).join('')}</span>`);
  const partes = plano((N.partes || [])[0] || '').replace(/\.$/, '').split(/,\s*/);
  const secciones = [['b-qs', QI.etiqueta], ['b-caso', TSI.etiqueta], ['b-proceso', INICIO.comoTrabajamos.etiqueta], ['b-faq', INICIO.preguntas.etiqueta]];
  const num = (i) => `<span class="b-num">0${i + 1}</span>`;
  return render(c, {
    title: INICIO.seo.titulo + ' · Propuesta B', description: INICIO.seo.descripcion, banda: false, bodyClass: 'es-inicio diseno-b',
    head: `<link rel="stylesheet" href="${c.asset('b.css')}"><script src="${c.asset('b.js')}" defer></script>`,
    body: `
<nav class="b-indice" aria-label="Secciones de la portada">${secciones.map(([id, n], i) => `<a href="#${id}" data-b-ind="${id}"><span>0${i + 1}</span><em>${t(n)}</em></a>`).join('')}</nav>

<section class="b-hero" aria-labelledby="b-hero-t">
  <div class="wrap b-hero__in">
    <p class="b-hero__k">${t(S.logo.lema)}</p>
    <h1 class="hero__t b-hero__t" id="b-hero-t"><span class="visually-hidden">${t(H.titularLectores)}</span><span aria-hidden="true">${titularHero}</span></h1>
    <p class="b-hero__sub">${t(H.subtitulo)}</p>
    <div class="b-frente" data-b-frente>
      <ul class="b-frente__lista" aria-label="${esc(plano(N.partes[0]))}">${partes.map((x, i) => `<li style="--i:${i}"><s>${esc(x)}</s></li>`).join('')}</ul>
      <p class="b-frente__ellos">${t(N.texto)}</p>
      <p class="b-frente__tu"><svg class="b-oct" viewBox="0 0 100 100" aria-hidden="true"><path d="M29.3 0h41.4L100 29.3v41.4L70.7 100H29.3L0 70.7V29.3z"/><path class="l" d="M31.4 6h37.2L94 31.4v37.2L68.6 94H31.4L6 68.6V31.4z"/><text x="50" y="59" text-anchor="middle">STOP</text></svg><span>${t(N.sello)}</span></p>
    </div>
    <div class="b-hero__btns">
      <a class="btn btn--granate btn--lg" href="#b-caso">${t(S.botonDiagnostico)} ${icon('arrow', 18)}</a>
      <a class="btn btn--wa btn--lg" href="${esc(E.whatsappEnlace)}" rel="noopener">${icon('whatsapp', 20)} ${t(S.whatsappBoton)}</a>
    </div>
    ${garantias('b-hero__gar')}
  </div>
</section>

<section class="b-comp" aria-labelledby="b-comp-t">
  <div class="wrap b-comp__in">
    <h2 class="b-comp__t" id="b-comp-t">${icon('shield', 22)} ${t(S.compromiso.etiqueta)}</h2>
    <p class="b-comp__txt">${t(S.compromiso.texto)}</p>
  </div>
</section>

<section class="b-sec" id="b-qs" aria-labelledby="b-qs-t">
  <div class="wrap">
    <header class="b-cab">${num(0)}<p class="b-cab__k">${t(QI.etiqueta)}</p></header>
    <h2 class="b-grande" id="b-qs-t">${t(QI.titulo)}</h2>
    <div class="b-qs">
      <div class="b-qs__txt">${p(QI.texto)}</div>
      <ul class="b-socios">${QS.equipo.fichas.map((f) => `<li><span class="b-socios__ini" aria-hidden="true">${esc(iniciales(f.nombre))}</span><div><strong>${t(f.nombre)}</strong><span>${t(f.cargo)}</span></div></li>`).join('')}</ul>
    </div>
    <article class="b-carta" aria-labelledby="b-pq-t">
      <h3 class="b-carta__t" id="b-pq-t">${t(P.titulo)}</h3>
      <div class="b-carta__txt">${p(P.texto)}</div>
      <p class="b-carta__firma">${t(P.firma)}</p>
    </article>
    <div class="b-red">
      <div><h3 class="b-red__t">${t(QS.red.titulo)}</h3>${p(QS.red.texto)}</div>
      <ul class="b-red__datos">${QS.red.datos.map((d) => `<li><strong>${t(d.cifra)}</strong><span>${t(d.texto)}</span></li>`).join('')}</ul>
    </div>
    <p>${enlaceMas(c, '/quienes-somos/', QI.enlace)}</p>
  </div>
</section>

<section class="b-sec b-sec--papel" id="b-caso" aria-labelledby="b-caso-t">
  <div class="wrap">
    <header class="b-cab">${num(1)}<p class="b-cab__k">${t(TSI.etiqueta)}</p></header>
    <h2 class="b-grande" id="b-caso-t">${t(TSI.titulo)}</h2>
    ${cuestionario(c, { portada: true })}
  </div>
</section>

<section class="b-sec" id="b-proceso" aria-labelledby="b-proceso-t">
  <div class="wrap">
    <header class="b-cab">${num(2)}<p class="b-cab__k">${t(INICIO.comoTrabajamos.etiqueta)}</p></header>
    <h2 class="b-grande" id="b-proceso-t">${t(INICIO.comoTrabajamos.titulo)}</h2>
    <ol class="b-pasos" data-b-pasos>${CT.pasos.map((x, i) => `<li style="--i:${i}"><span class="b-pasos__n">${i + 1}</span><h3>${t(x.titulo)}</h3>${p(x.resumen)}</li>`).join('')}<li class="b-pasos__barra" aria-hidden="true"><i></i></li></ol>
    <p>${enlaceMas(c, '/como-trabajamos/', INICIO.comoTrabajamos.enlace)}</p>
  </div>
</section>

<section class="b-sec b-sec--papel" id="b-faq" aria-labelledby="b-faq-t">
  <div class="wrap">
    <header class="b-cab">${num(3)}<p class="b-cab__k">${t(INICIO.preguntas.etiqueta)}</p></header>
    <h2 class="b-grande" id="b-faq-t">${t(INICIO.preguntas.titulo)}</h2>
    <div class="b-faq" data-b-faq>
      <ul class="b-faq__lista" role="tablist" aria-label="${esc(plano(INICIO.preguntas.etiqueta))}">${principales.map((q, i) => `<li><button type="button" role="tab" id="bq-${i}" aria-controls="br-${i}" aria-selected="${i === 0}" data-b-q="${i}"><span>0${i + 1}</span>${t(q.pregunta)}</button></li>`).join('')}</ul>
      <div class="b-faq__resp">${principales.map((q, i) => `<div role="tabpanel" id="br-${i}" aria-labelledby="bq-${i}" data-b-r="${i}"${i ? ' hidden' : ''}><p class="b-faq__q">${t(q.pregunta)}</p>${p(q.respuesta)}</div>`).join('')}
        <div class="b-faq__mas"><p>${t(FAQ.noEncuentras.titulo)}</p>${contactoDirecto('directo--sm')}</div>
      </div>
    </div>
    <p>${enlaceMas(c, '/preguntas-frecuentes/', INICIO.preguntas.enlace)}</p>
  </div>
</section>

<div class="cambia-diseno"><a href="${c.u('/')}">← Volver al diseño A</a><a href="../comparar.html">Comparar A y B</a></div>
<section class="b-cierre" aria-labelledby="b-cierre-t">
  <div class="wrap">
    <h2 class="b-cierre__t" id="b-cierre-t">${t(INICIO.cierre.texto)}</h2>
    <div class="b-cierre__btns"><a class="btn btn--blanco btn--lg" href="${c.u('/contacto/')}">${t(INICIO.cierre.titulo)} ${icon('arrow', 18)}</a><a class="btn btn--linea-claro btn--lg" href="${esc(E.whatsappEnlace)}" rel="noopener">${icon('whatsapp', 20)} ${t(S.whatsappBoton)}</a></div>
    ${garantias('garantias--claro')}
  </div>
</section>`,
  });
});

/* ───────────────────────── 2. Tu situación (cuestionario) ───────────────────────── */
// Preguntas de cada perfil con los bloques comunes ya resueltos (diagnostico.json).
const preguntasPerfil = (id) => (DIAG.perfiles[id]?.preguntas || []).map((q) => {
  const base = q.bloque ? DIAG.bloques[q.bloque] : {};
  return { ...base, ...q };
});
for (const x of PERFILES) {
  for (const q of preguntasPerfil(x.id)) if (!q.respuestas.some((r) => (r.etiquetas || []).includes('nolose'))) console.warn(`⚠ diagnostico.json: «${q.texto}» (${x.id}) no tiene «No lo sé».`);
}
// Cuestionario «Tu situación»: el mismo componente en /tu-situacion/ y, con casillas compactas, en la portada.
function cuestionario(c, { portada = false } = {}) {
  // Datos que usa el cuestionario en el navegador (textos ya convertidos a HTML).
  const datos = {
    textos: { progreso: TS.preguntas.progreso, varias: t(TS.preguntas.varias), continuar: t(TS.preguntas.continuar), anio: t(TS.preguntas.anio) },
    puntuacion: DIAG.puntuacion,
    resultados: Object.fromEntries(Object.entries(DIAG.resultados).map(([k, v]) => [k, { nombre: plano(v.nombre), texto: p(v.texto) }])),
    perfiles: Object.fromEntries(PERFILES.map((x) => [x.id, {
      titulo: t(x.titulo), plano: plano(x.titulo), pagina: c.u(`/tu-situacion/${x.id}/`),
      preguntas: preguntasPerfil(x.id).map((q) => ({ texto: t(q.texto), plano: plano(q.texto), tipo: q.tipo || 'una',
        respuestas: q.respuestas.map((r) => ({ texto: t(r.texto), plano: plano(r.texto), etiquetas: r.etiquetas || [] })) })),
    }])),
  };
  const R = TS.resultado;
  const elegir = portada ? selectorCaso(c) : `
        <ul class="perfiles perfiles--diag perfiles--3">${PERFILES.map((x, i) => `
          <li><a class="perfil" href="${c.u(`/tu-situacion/${x.id}/`)}" data-elegir="${x.id}">
            <span class="perfil__top"><span class="perfil__ico">${icon(ICONO_PERFIL[x.id], 18)}</span><span class="perfil__n">0${i + 1}</span></span>
            <span class="perfil__t">${t(x.titulo)}</span>${x.resumen ? `<span class="perfil__d">${t(x.resumen)}</span>` : ''}<span class="perfil__go">${icon('arrow', 20)}</span>
          </a></li>`).join('')}</ul>
        <p class="diag__leer">${t(TS.elegir.leerPagina)}: ${PERFILES.map((x) => `<a href="${c.u(`/tu-situacion/${x.id}/`)}">${t(x.titulo)}</a>`).join(' · ')}</p>`;
  return `<div class="diag${portada ? ' diag--portada' : ''}" data-diag>
      <ol class="diag__steps" aria-label="Pasos">${TS.pasos.map((x, i) => `<li data-step="${i + 1}"${i === 0 ? ' aria-current="step"' : ''}><span>${i + 1}</span> ${t(x)}</li>`).join('')}</ol>
      <div class="diag__bar" aria-hidden="true"><i data-diag-bar></i></div>

      <div class="diag__panel" data-panel="elegir">
        ${portada ? '' : `<h2 class="diag__t">${t(TS.elegir.titulo)}</h2>`}${elegir}
      </div>

      <div class="diag__panel" data-panel="pregunta" hidden>
        <p class="diag__meta"><span data-diag-perfil></span><span data-diag-progreso aria-live="polite"></span></p>
        <h2 class="diag__q" data-diag-q tabindex="-1"></h2>
        <p class="diag__ayuda" data-diag-ayuda hidden></p>
        <div class="diag__opts" data-diag-opts role="group"></div>
        <div class="diag__nav"><button type="button" class="link-btn" data-diag-atras>${icon('arrowL', 18)} ${t(TS.preguntas.atras)}</button><button type="button" class="link-btn" data-diag-reset>${t(TS.preguntas.cambiarCaso)}</button></div>
      </div>

      <div class="diag__panel" data-panel="resultado" hidden>
        <p class="kicker">${t(R.etiqueta)} · <span data-diag-perfil></span></p>
        <h2 class="diag__t" tabindex="-1" data-diag-rt>${t(TS.pasos[2])}</h2>
        <div class="resultado__texto" data-diag-texto></div>
        <div class="resultado__aviso">${icon('info', 18)} <div>${p(R.aviso)}</div></div>
        <div class="resultado__cita">
          <h3 class="resultado__cita-t">${t(TS.cierre.titulo)}</h3>
          ${garantias()}
          ${formulario(c, 'form-diag', { titulo: false, diag: true })}
        </div>
        <div class="diag__nav"><button type="button" class="link-btn" data-diag-reset>${icon('refresh', 18)} ${t(R.repetir)}</button><a class="mas" data-diag-pagina href="${c.u('/tu-situacion/')}">${t(R.leerPagina)} ${icon('arrow', 18)}</a></div>
      </div>
    </div>
    <script type="application/json" id="diag-datos">${JSON.stringify(datos).replace(/</g, '\\u003c')}</script>`;
}
add('/tu-situacion/', (c) => {
  return render(c, {
    title: TS.seo.titulo, description: TS.seo.descripcion, banda: false,
    body: phero(c, { etiqueta: TS.etiqueta, titulo: TS.titulo, entradilla: TS.entradilla, migas: [['Tu situación', '/tu-situacion/']] }) + `
<section class="sec sec--top0">
  <div class="wrap">
    ${cuestionario(c)}
  </div>
</section>`,
  });
});

/* ───────────────────────── 2b. Páginas de cada perfil ───────────────────────── */
// «Posibles salidas»: cada opción separada por «;» se muestra como un punto de la lista.
const mayus = (x) => x.charAt(0).toUpperCase() + x.slice(1);
const bloquePerfil = (k, txt) => (k === 'salidas' && !esPendiente(txt) && txt.includes(';'))
  ? `<ul class="salidas">${txt.split(';').map((x) => x.trim().replace(/\.$/, '')).filter(Boolean).map((x) => `<li>${t(mayus(x))}</li>`).join('')}</ul>`
  : p(txt);
for (const x of PERFILES) {
  add(`/tu-situacion/${x.id}/`, (c) => render(c, {
    title: x.titulo, description: x.seoDescripcion || plano(x.entradilla),
    body: phero(c, { etiqueta: PP.etiqueta, titulo: x.titulo, entradilla: x.entradilla, migas: [['Tu situación', '/tu-situacion/'], [x.titulo, `/tu-situacion/${x.id}/`]], cls: 'phero--perfil',
      extra: x.resumen ? `<p class="phero__resumen">${icon(ICONO_PERFIL[x.id], 18)} ${t(x.resumen)}</p>` : '' }) + `
<div class="wrap layout">
  <article class="prosa">
    ${Object.entries(TB).map(([k, v], i) => `<section class="bloque"><h2><span class="bloque__n">0${i + 1}</span>${t(v)}</h2>${bloquePerfil(k, x.bloques[k])}</section>`).join('')}
    <div class="nota-orient">${icon('info', 18)} <div>${p(PP.avisoOrientativo)}</div></div>
  </article>
  <aside class="aside">
    <div class="aside__card aside__card--diag">
      <p class="kicker">${t(PP.diagnosticoBoton)}</p>
      <h2>${t(PP.diagnosticoTitulo)}</h2>
      <a class="btn btn--linea btn--block" href="${c.u(`/tu-situacion/?perfil=${x.id}`)}">${t(PP.diagnosticoBoton)} ${icon('arrow', 18)}</a>
    </div>
    <div class="aside__card aside__card--cita">
      <h2>${t(S.botonCita)}</h2>
      ${garantias('garantias--claro')}
      ${btnCita(c, S, 'btn--blanco btn--block')}
    </div>
  </aside>
</div>
${x.compromiso ? franjaCompromiso(`comp-${x.id}`) : ''}
<section class="sec sec--suave" aria-labelledby="otros-t">
  <div class="wrap">${cabSeccion('', PP.otrosPerfiles, '', 'otros-t')}${tarjetasPerfil(c, { excluir: x.id, cls: 'perfiles--3' })}</div>
</section>`,
  }));
}

/* ───────────────────────── 3. Cómo trabajamos ───────────────────────── */
add('/como-trabajamos/', (c) => render(c, {
  title: CT.seo.titulo, description: CT.seo.descripcion,
  body: phero(c, { etiqueta: CT.etiqueta, titulo: CT.titulo, entradilla: CT.entradilla, migas: [['Cómo trabajamos', '/como-trabajamos/']] }) + `
<section class="sec sec--top0">
  <div class="wrap">
    <ol class="linea-tiempo">${CT.pasos.map((x, i) => `<li><span class="linea-tiempo__n">${i + 1}</span><div><h2>${t(x.titulo)}</h2>${p(x.texto)}</div></li>`).join('')}</ol>
  </div>
</section>
<section class="sec sec--suave" aria-labelledby="qh-t">
  <div class="wrap">
    ${cabSeccion('', CT.quienHaceQue.titulo, '', 'qh-t')}
    <ul class="roles">${['nosotros', 'abogados', 'tu'].map((k, i) => { const r = CT.quienHaceQue[k]; return `<li class="rol${i === 2 ? ' rol--tu' : ''}"><h3>${t(r.nombre)}</h3>${p(r.texto)}</li>`; }).join('')}</ul>
  </div>
</section>
<section class="sec" aria-labelledby="comp-t">
  <div class="wrap compromisos">
    ${cabSeccion('', CT.compromisos.titulo, '', 'comp-t')}
    <ul class="checks">${CT.compromisos.lista.map((x) => `<li>${esPendiente(x) ? '' : icon('check', 20)} ${t(x)}</li>`).join('')}</ul>
  </div>
</section>`,
}));

/* ───────────────────────── 4. Preguntas frecuentes ───────────────────────── */
add('/preguntas-frecuentes/', (c) => render(c, {
  title: FAQ.seo.titulo, description: FAQ.seo.descripcion,
  body: phero(c, { etiqueta: FAQ.etiqueta, titulo: FAQ.titulo, entradilla: FAQ.entradilla, migas: [['Preguntas frecuentes', '/preguntas-frecuentes/']],
    extra: `<label class="buscador" for="faq-q">${icon('search', 20)}<span class="visually-hidden">${esc(FAQ.buscador)}</span><input id="faq-q" type="search" placeholder="${esc(FAQ.buscador)}…" autocomplete="off" data-faq-buscar></label>` }) + `
<section class="sec sec--top0">
  <div class="wrap faq-pag">
    ${FAQ.temas.map((tema, ti) => `<section class="faq-tema" data-faq-tema aria-labelledby="tema-${ti}"><h2 class="faq-tema__t" id="tema-${ti}">${t(tema.titulo)}</h2><div class="faq">${tema.preguntas.map((q, i) => faqItem(q, i)).join('')}</div></section>`).join('')}
    <p class="faq-vacio" hidden data-faq-vacio>${t(FAQ.sinResultados)}</p>
    <div class="faq-mas"><h2>${t(FAQ.noEncuentras.titulo)}</h2>${p(FAQ.noEncuentras.texto)}</div>
  </div>
</section>`,
}));

/* ───────────────────────── 5. Quiénes somos ───────────────────────── */
const iniciales = (n) => (esPendiente(n) ? '' : plano(n).split(/\s+/).slice(0, 2).map((w) => w[0]).join(''));
add('/quienes-somos/', (c) => render(c, {
  title: QS.seo.titulo, description: QS.seo.descripcion,
  body: phero(c, { etiqueta: QS.etiqueta, titulo: QS.titulo, entradilla: QS.entradilla, migas: [['Quiénes somos', '/quienes-somos/']] }) + `
<section class="sec sec--top0" aria-labelledby="pq-t">
  <div class="wrap intro">
    <div><h2 id="pq-t">${t(QS.porQue.titulo)}</h2></div>
    <div class="intro__body">${p(QS.porQue.texto)}${QS.porQue.firma ? `<p class="firma">${t(QS.porQue.firma)}</p>` : ''}</div>
  </div>
</section>
<section class="sec sec--suave" aria-labelledby="eq-t">
  <div class="wrap">
    ${cabSeccion('', QS.equipo.titulo, '', 'eq-t')}
    <ul class="equipo">${QS.equipo.fichas.map((f) => `<li class="ficha">
      <div class="ficha__foto">${f.foto ? `<img src="${esc(f.foto)}" alt="${esc(plano(f.nombre))}" loading="lazy" width="480" height="560">` : `<span class="ficha__ini" aria-hidden="true">${esc(iniciales(f.nombre)) || icon('user', 48)}</span><span class="ficha__pend">${t('PENDIENTE: foto')}</span>`}</div>
      <div class="ficha__txt"><h3>${t(f.nombre)}</h3><p class="ficha__cargo">${t(f.cargo)}</p>${p(f.texto)}</div>
    </li>`).join('')}</ul>
  </div>
</section>
<section class="sec sec--suave sec--red" aria-labelledby="red-t">
  <div class="wrap red">
    <div><h2 id="red-t">${t(QS.red.titulo)}</h2>${p(QS.red.texto)}</div>
    ${datosConfianza(QS.red.datos, 'datos--red')}
  </div>
</section>
${franjaCompromiso('comp-qs')}`,
}));

/* ───────────────────────── 6. Contacto ───────────────────────── */
add('/contacto/', (c) => {
  const K = CO.canales;
  const canal = (ico, label, valor, href) => `<li>${icon(ico, 20)}<div><span class="canal__l">${t(label)}</span>${href ? `<a href="${esc(href)}">${t(valor)}</a>` : `<span>${t(valor)}</span>`}</div></li>`;
  return render(c, {
    title: CO.seo.titulo, description: CO.seo.descripcion, banda: false,
    body: phero(c, { etiqueta: CO.etiqueta, titulo: CO.titulo, entradilla: CO.entradilla, migas: [['Contacto', '/contacto/']] }) + `
<div class="wrap layout layout--contacto">
  ${formulario(c, 'form-contacto')}
  <aside class="aside">
    <div class="aside__card">
      <h2>${t(K.titulo)}</h2>
      <ul class="canales">
        ${canal('phone', K.telefono, E.telefono, E.telefonoEnlace)}
        ${canal('whatsapp', K.whatsapp, E.whatsapp, E.whatsappEnlace)}
        ${canal('mail', K.correo, E.correo, `mailto:${E.correo}`)}
      </ul>
    </div>
    ${CO.oficina ? `<div class="aside__card"><h2>${t(CO.oficina.titulo)}</h2><p class="oficina">${icon('pin', 20)} <span>${t(CO.oficina.texto)}</span></p></div>` : ''}
    <div class="aside__card aside__card--cita">${garantias('garantias--claro')}</div>
    <address class="aside__addr">${esc(E.titular)} · CIF ${esc(E.cif)}<br>${esc(E.domicilio)}</address>
  </aside>
</div>`,
  });
});

/* ───────────────────────── Legales (texto aprobado, contenido/legal/) ───────────────────────── */
const legal = (path, title, description, html, upd) => add(path, (c) => render(c, {
  title, description,
  body: phero(c, { etiqueta: 'Información legal', titulo: title, migas: [[title, path]], extra: upd ? `<p class="phero__meta">Última actualización: ${esc(upd)}</p>` : '' })
    + `<div class="wrap"><article class="legal">${html}</article></div>`,
}));
paginasLegales(legal, ROOT);

/* ───────────────────────── 404 ───────────────────────── */
add('/404/', (c) => render(c, {
  title: 'No encontramos esta página', description: 'La página que buscas no existe o ha cambiado de dirección.',
  body: phero(c, { etiqueta: 'Error 404', titulo: 'No encontramos esta página', extra: `<div class="hero__btns"><a class="btn btn--granate" href="${c.u('/')}">Ir al inicio</a><a class="btn btn--linea" href="${c.u('/tu-situacion/')}">${t(S.botonDiagnostico)}</a></div>` }),
}));

/* ───────────────────────── Escritura ───────────────────────── */
rmSync(OUT, { recursive: true, force: true });
for (const pg of pages) {
  setPagina(pg.path);
  const html = pg.render(ctx(pg.path));
  const dir = join(OUT, pg.path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
}
// 404 en la raíz con rutas absolutas (Hostinger: ErrorDocument en .htaccess).
setPagina('/404.html');
const notFound = pages.find((x) => x.path === '/404/').render({ path: '/404/', u: (h) => h, asset: (f) => '/assets/' + f });
writeFileSync(join(OUT, '404.html'), notFound);
cpSync(join(ROOT, 'src/assets'), join(OUT, 'assets'), { recursive: true });
// La propuesta B de portada solo va en la vista previa.
if (process.env.PREVIEW !== '1') for (const f of ['b.css', 'b.js']) rmSync(join(OUT, 'assets', f), { force: true });
// Vista previa: página para ver las dos portadas una al lado de la otra.
else cpSync(join(ROOT, 'src/comparar.html'), join(OUT, 'comparar.html'));

// Script de envío de los formularios (PHP propio en Hostinger), con los datos de contenido/.
{
  const F = CO.formulario;
  const php = { "'": "\\'", '\\': '\\\\' };
  const q = (s) => String(s).replace(/['\\]/g, (m) => php[m]);
  const arr = (o) => `[${Object.entries(o).map(([k, v]) => `'${q(k)}' => '${q(v)}'`).join(', ')}]`;
  const situaciones = `[${[...PERFILES.map((x) => plano(x.titulo)), plano(F.perfilOtra)].map((s) => `'${q(s)}'`).join(', ')}]`;
  const textos = arr({ ok: plano(F.ok), datos: plano(F.errorDatos), limite: plano(F.errorLimite), saturado: plano(F.errorEnvio), envio: plano(F.errorEnvio), error: plano(F.errorEnvio) });
  const valoraciones = `[${Object.values(DIAG.resultados).map((v) => `'${q(plano(v.nombre))}'`).join(', ')}]`;
  const valores = { VALORACIONES: valoraciones, DESTINO: q(FORM.destino), REMITENTE: q(FORM.remitente), NOMBRE_REMITE: q(FORM.nombreRemitente), ASUNTO: q(FORM.asunto), MAX_POR_HORA: Number(FORM.maxPorHora) || 3, MAX_POR_DIA: Number(FORM.maxPorDia) || 6, MAX_TOTAL_DIA: Number(FORM.maxTotalDia) || 150, SITUACIONES: situaciones, TEXTOS: textos };
  const plantilla = readFileSync(join(ROOT, 'src/php/enviar.php'), 'utf8').replace(/\{\{(\w+)\}\}/g, (m, k) => (k in valores ? String(valores[k]) : m));
  writeFileSync(join(OUT, FORM.script.replace(/^\//, '')), plantilla);
}
// Vista previa sin servidor (PREVIEW=1): el navegador no carga fuentes desde file://, así que van dentro del CSS.
if (process.env.PREVIEW === '1') {
  const css = join(OUT, 'assets/styles.css');
  writeFileSync(css, readFileSync(css, 'utf8').replace(/url\('fonts\/([^']+)'\)/g, (_, f) => `url(data:font/woff2;base64,${readFileSync(join(ROOT, 'src/assets/fonts', f)).toString('base64')})`));
}

const urls = pages.filter((x) => x.path !== '/404/' && !x.path.startsWith('/propuesta')).map((x) => `  <url><loc>${E.dominio}${x.path}</loc></url>`).join('\n');
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${E.dominio}/sitemap.xml\n`);
writeFileSync(join(OUT, '.htaccess'), `# Hostinger (Apache)
ErrorDocument 404 /404.html
DirectoryIndex index.html
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType text/css "access plus 7 days"
  ExpiresByType application/javascript "access plus 7 days"
  ExpiresByType font/woff2 "access plus 1 year"
  ExpiresByType image/svg+xml "access plus 30 days"
</IfModule>
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript image/svg+xml
</IfModule>
`);

// Informe de pendientes (por página), sin repetir los del pie y la cabecera en cada página.
const porPagina = {};
for (const [pg, que] of PENDIENTES) (porPagina[pg] ||= new Set()).add(que);
const reales = Object.keys(porPagina).filter((k) => k && !k.startsWith('/404'));
const comunes = [...(porPagina['/aviso-legal/'] || [])].filter((q) => reales.every((k) => porPagina[k].has(q)));
let informe = `# Pendientes de la web (generado por npm run build)\n\nCada línea es un hueco visible en la web marcado como «Pendiente». Se rellena en los archivos de contenido/.\n${comunes.length ? `\n## En todas las páginas (pie)\n${comunes.map((q) => `- ${q}`).join('\n')}\n` : ''}`;
for (const [pg, set] of Object.entries(porPagina)) {
  if (!pg || pg.startsWith('/404')) continue;
  const propios = [...set].filter((q) => !comunes.includes(q));
  if (propios.length) informe += `\n## ${pg}\n${propios.map((q) => `- ${q}`).join('\n')}\n`;
}
writeFileSync(join(ROOT, 'PENDIENTES.md'), informe);
console.log(`✓ ${pages.length} páginas generadas en ${OUT.replace(ROOT + '/', '')}/ · ${Object.values(porPagina).reduce((n, s) => n + s.size, 0)} marcas de pendiente (ver PENDIENTES.md)`);
