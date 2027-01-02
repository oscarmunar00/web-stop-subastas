// Generador de la web estática de STOP Subastas.
// Uso: node src/build.mjs  → escribe la web completa en ./site
// Los textos viven en ./contenido/*.json; este archivo solo monta las páginas.
import { mkdirSync, writeFileSync, readFileSync, rmSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { cargar, esc, t, p, plano, esPendiente, PENDIENTES, setPagina } from './lib/texto.mjs';
import { ctx, page, phero, btnCita, G_LOGO, estrellas } from './lib/layout.mjs';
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
const GU = cargar(ROOT, 'guias.json');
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
  ...(E.telefono2Enlace ? { contactPoint: [E.telefonoEnlace, E.telefono2Enlace].map((x) => ({ '@type': 'ContactPoint', telephone: x.replace('tel:', ''), contactType: 'customer service', availableLanguage: 'es' })) } : {}),
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '20:00' }, { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '10:00', closes: '14:00' }],
  ...(S.pie.mapa ? { hasMap: S.pie.mapa } : {}),
  address: { '@type': 'PostalAddress', streetAddress: 'Carrer de Sant Bartomeu, 35, local 57', postalCode: '03560', addressLocality: 'El Campello', addressRegion: 'Alicante', addressCountry: 'ES' },
};

/* ───────────────────────── Piezas reutilizables ───────────────────────── */
const enlaceMas = (c, href, txt) => `<a class="mas" href="${c.u(href)}">${t(txt)} ${icon('arrow', 18)}</a>`;
/* Reseñas de Google: la caja resumen (logo G, nota, estrellas, total, botón) y la sección completa de la portada */
const RS = S.resenas && S.resenas.mostrar !== false ? S.resenas : {}; // mostrar false = sin reseñas en toda la web
const resumenResenas = (cls = '') => RS.enlace ? `<div class="g-resumen${cls ? ' ' + cls : ''}">
  <p class="g-resumen__marca">${G_LOGO}<span>${t(RS.etiqueta)}</span></p>
  <p class="g-resumen__cal">${t(RS.calificacion)}</p>
  <p class="g-resumen__nota"><strong>${esc(RS.nota)}</strong>${estrellas()}</p>
  <p class="g-resumen__total">${esc(RS.total)} ${t(RS.textoTotal)}</p>
  <a class="btn btn--linea g-resumen__btn" href="${esc(RS.enlace)}" target="_blank" rel="noopener">${t(RS.botonVer)} ${icon('arrow', 16)}</a>
</div>` : '';
const inicial = (n) => (esPendiente(n) ? '?' : String(n).trim().charAt(0).toUpperCase());
const tarjetaResena = (r) => `<li class="g-card">
  <div class="g-card__top"><span class="g-card__av" aria-hidden="true">${esc(inicial(r.nombre))}</span><span class="g-card__quien"><strong>${t(r.nombre)}</strong>${r.fecha ? `<span>${t(r.fecha)}</span>` : ''}</span>${G_LOGO}</div>
  ${estrellas('g-estrellas--sm')}
  <p class="g-card__txt">${t(r.texto)}</p>
</li>`;
const seccionResenas = () => RS.enlace ? `
<section class="sec sec--suave resenas-sec" aria-labelledby="res-t">
  <div class="wrap">
    <p class="kicker">${t(RS.etiqueta)}</p>
    <h2 id="res-t">${t(RS.titulo)}</h2>
    <div class="resenas-sec__grid${RS.lista && RS.lista.length ? '' : ' resenas-sec__grid--solo'}">
      ${resumenResenas()}
      ${RS.lista && RS.lista.length ? `<ul class="g-cards">${RS.lista.map(tarjetaResena).join('')}</ul>` : ''}
    </div>
  </div>
</section>` : '';
const garantias = (cls = '') => `<ul class="garantias${cls ? ' ' + cls : ''}">${S.garantias.map((g) => `<li>${icon('check', 18)} ${t(g)}</li>`).join('')}</ul>`;
const datosConfianza = (lista, cls = '') => `<ul class="datos${cls ? ' ' + cls : ''}">${lista.map((d) => `<li><strong>${t(d.cifra)}</strong><span>${t(d.texto)}</span></li>`).join('')}</ul>`;
const cabSeccion = (etiqueta, titulo, aside = '', id = '') => `<div class="sec__head${aside ? ' sec__head--split' : ''}"><div>${etiqueta ? `<p class="kicker">${t(etiqueta)}</p>` : ''}<h2${id ? ` id="${id}"` : ''}>${t(titulo)}</h2></div>${aside}</div>`;

// Franja «Nuestro compromiso» (portada, Quiénes somos y perfil 6).
// «Dónde estamos»: dirección, enlace a Google Maps (solo enlace, sin mapa incrustado: no carga nada de terceros) y
// fotos del despacho. Va en Contacto y en Quiénes somos.
const EDITOR = process.env.EDITOR === '1', PREVIEW = process.env.PREVIEW === '1';
const ubicacion = (c, id = 'ubic-t', cls = 'sec--suave', conFotos = true) => {
  const U = CO.ubicacion; if (!U) return '';
  const directo = !EDITOR && (PREVIEW || U.mapaDirecto === true);
  const foto = (F, i) => `<figure class="foto-desp" data-foto="despacho-${i + 1}" data-etq="Subir foto del despacho">${F.src
    ? `<img src="${esc(c.asset(F.src))}" alt="${esc(plano(F.alt || ''))}" loading="lazy" width="1600" height="900">`
    : `<div class="foto-desp__hueco" data-hueco role="img" aria-label="${esc(plano(F.alt || ''))}">${icon('pin', 28)}<span>${t(F.pendiente || 'PENDIENTE: foto')}</span></div>`}</figure>`;
  return `
<section class="sec ${cls} ubic" aria-labelledby="${id}">
  <div class="wrap ubic__grid">
    <div class="ubic__txt">
      <p class="kicker">${t(U.etiqueta)}</p>
      <h2 id="${id}">${t(U.titulo)}</h2>
      ${p(U.texto)}
      <p class="ubic__dir">${icon('pin', 22)} <span>${esc(E.domicilio)}</span></p>
      <div class="ubic__btns">
        <a class="btn btn--linea" href="${esc(U.mapa)}" target="_blank" rel="noopener">${t(U.comoLlegar)} ${icon('arrow', 18)}</a>
        ${btnCita(c, S)}
      </div>
    </div>
    ${directo ? `<div class="mapa is-cargado"><iframe src="${esc(U.mapaEmbed)}" title="${esc('Mapa: ' + E.domicilio)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>` : `<div class="mapa"${EDITOR ? '' : ` data-mapa="${esc(U.mapaEmbed)}" data-titulo="${esc('Mapa: ' + E.domicilio)}"`}>
      <div class="mapa__fondo" aria-hidden="true"></div>
      <div class="mapa__marca">
        <span class="mapa__pin" aria-hidden="true">${icon('pin', 30)}</span>
        <p class="mapa__etq"><strong>${t(U.etiquetaMapa)}</strong></p>
        ${EDITOR ? `<p class="mapa__aviso">${t(U.avisoVistaPrevia || '')}</p>` : `<button type="button" class="btn btn--sm btn--granate mapa__ver">${t(U.verMapa)}</button>
        <p class="mapa__aviso">${t(U.avisoMapa)}</p>`}
      </div>
      <noscript><a class="mapa__enlace" href="${esc(U.mapa)}" target="_blank" rel="noopener">${t(U.comoLlegar)}</a></noscript>
    </div>`}
  </div>
  ${conFotos ? `<div class="wrap ubic__fotos ubic__fotos--${U.fotos.length}">${U.fotos.map(foto).join('')}</div>` : ''}
</section>`;
};

const franjaCompromiso = (id = 'comp-t') => {
  if (!S.compromiso) return '';
  // La frase entre * * es la de «No representamos…»: se separa para ponerla enfrente de «Ayudamos…» (9 dic 2026)
  const m = String(S.compromiso.texto).match(/^(.*?)\s*\*(.+)\*\s*$/s);
  const cuerpo = m
    ? `<div class="comp__par">
      <div class="comp__lado comp__lado--si"><span class="comp__ico" aria-hidden="true">${icon('tick', 20)}</span><p>${t(m[1])}</p></div>
      <div class="comp__lado comp__lado--no"><span class="comp__ico" aria-hidden="true">${icon('x', 20)}</span><p>${t(m[2])}</p></div>
    </div>`
    : `<p class="comp__txt">${t(S.compromiso.texto)}</p>`;
  return `
<section class="comp" aria-labelledby="${id}">
  <div class="wrap">
    <div class="comp__in">
      <span class="comp__sello" aria-hidden="true">${icon('shield', 26)}</span>
      <h2 class="comp__t" id="${id}">${t(S.compromiso.etiqueta)}</h2>
      ${cuerpo}
    </div>
  </div>
</section>`;
};

const tarjetasPerfil = (c, { hrefDe = (x) => `/tu-situacion/${x.id}/`, cls = '', excluir = '' } = {}) => `<ul class="perfiles${cls ? ' ' + cls : ''}">${PERFILES.filter((x) => x.id !== excluir).map((x, i) => `
  <li><a class="perfil" href="${c.u(hrefDe(x))}">
    <span class="perfil__top"><span class="perfil__ico">${icon(ICONO_PERFIL[x.id], 18)}</span></span>
    <span class="perfil__t">${t(x.titulo)}</span>
    ${x.resumen ? `<span class="perfil__d">${t(x.resumen)}</span>` : ''}
    <span class="perfil__go">${icon('arrow', 20)}</span>
  </a></li>`).join('')}</ul>`;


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
    <input type="hidden" name="cuando" value="" data-diag-cuando>
    <div class="form__row">${campo('nombre', F.nombre, 'autocomplete="name"')}${campo('telefono', F.telefono, 'type="tel" autocomplete="tel" inputmode="tel"')}</div>
    <div class="field"><label for="${id}-mensaje">${t(F.mensajeDiag)} <span class="opt">${t(F.opcional)}</span></label><textarea id="${id}-mensaje" name="mensaje" rows="3"></textarea></div>` : `
    <div class="form__row">${campo('nombre', F.nombre, 'autocomplete="name"')}${campo('telefono', F.telefono, 'type="tel" autocomplete="tel" inputmode="tel"')}</div>
    <div class="field"><label for="${id}-perfil">${t(F.perfil)}</label>
      <select id="${id}-perfil" name="situacion" required><option value="">${esc(F.perfilElige)}</option>${PERFILES.map((x) => `<option value="${esc(plano(x.titulo))}" data-id="${x.id}">${esc(plano(x.titulo))}</option>`).join('')}<option>${esc(F.perfilOtra)}</option></select></div>
    <div class="field"><label for="${id}-ultimo">${t(F.ultimo)} <span class="opt">${t(F.opcional)}</span></label>
      <select id="${id}-ultimo" name="ultimo"><option value="">${esc(F.perfilElige)}</option>${F.ultimoOpciones.map((o) => `<option>${esc(plano(o.texto))}</option>`).join('')}</select></div>
    <div class="field"><label for="${id}-mensaje">${t(F.mensaje)} <span class="opt">${t(F.opcional)}</span></label><textarea id="${id}-mensaje" name="mensaje" rows="4"></textarea></div>`}
    <div class="form__legal">
      <p class="form__aviso">${t(CO.rgpd.texto)} <a href="${c.u('/privacidad/')}">${t(CO.rgpd.masInfoEnlace)}</a>.</p>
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
  ${E.telefono2 ? `<a class="btn btn--linea" href="${esc(E.telefono2Enlace)}">${icon('phone', 18)} ${t(S.llamarBoton)} · ${t(E.telefono2)}</a>` : ''}
</div>`;

// Selector de caso de la portada: los 6 casos como botones grandes; al pulsar uno empieza el cuestionario aquí mismo.
const selectorCaso = (c) => {
  const TSI = INICIO.tuSituacion;
  return `<ul class="casos">${PERFILES.map((x) => `
      <li><a class="caso-btn" href="${c.u(`/tu-situacion/?perfil=${x.id}`)}" data-elegir="${x.id}"><span class="caso-btn__ico">${icon(ICONO_PERFIL[x.id], 22)}</span><span class="caso-btn__t">${t(x.titulo)}</span>${icon('arrow', 18)}</a></li>`).join('')}
    </ul>
    <p class="casos__hablar"><span>${t(TSI.otroCaso || TSI.hablar)}</span><a href="${esc(E.telefonoEnlace)}">${icon('phone', 16)} ${t(E.telefono)}</a>${E.telefono2 ? `<a href="${esc(E.telefono2Enlace)}">${icon('phone', 16)} ${t(E.telefono2)}</a>` : ''}<a href="${esc(E.whatsappEnlace)}" rel="noopener">${icon('whatsapp', 16)} ${t(S.whatsappBoton)}</a></p>`;
};

// Cierre: un panel granate. La primera frase manda; el resto, más pequeño, y al lado las tres formas de contactar.
const cierre = (c) => {
  const [frase, ...resto] = INICIO.cierre.texto.split(/(?<=\.)\s+/);
  return `<section class="cierre" aria-labelledby="cierre-t">
  <div class="wrap">
    <div class="cierre__panel">
      <div>
        <h2 class="cierre__t" id="cierre-t">${t(frase)}</h2>
        ${resto.length ? `<p class="cierre__sub">${t(resto.join(' '))}</p>` : ''}
      </div>
      <div class="cierre__acc">
        <a class="btn btn--blanco btn--lg" href="${c.u('/contacto/')}">${t(INICIO.cierre.titulo)} ${icon('arrow', 18)}</a>
        <a class="btn btn--linea-claro btn--lg" href="${esc(E.whatsappEnlace)}" rel="noopener">${icon('whatsapp', 20)} ${t(S.whatsappBoton)}</a>
        <p class="cierre__tels">${icon('phone', 18)} <a class="cierre__tel" href="${esc(E.telefonoEnlace)}">${t(E.telefono)}</a>${E.telefono2 ? ` · <a class="cierre__tel" href="${esc(E.telefono2Enlace)}">${t(E.telefono2)}</a>` : ''}</p>
      </div>
    </div>
  </div>
</section>`;
};

// Portada (rediseño 7 dic 2026): poco texto, un solo eje a la izquierda y cada bloque con una sola tarea.
// hero → compromiso → quiénes somos (en corto) → tu caso → cómo trabajamos → preguntas → cierre.
add('/', (c) => {
  const H = INICIO.hero;
  const principales = FAQ.temas.flatMap((x) => x.preguntas).filter((q) => q.principal).sort((a, b) => (Number(a.principal) || 99) - (Number(b.principal) || 99)).slice(0, 5);
  const TSI = INICIO.tuSituacion;
  const QI = INICIO.quienesSomos;
  // Titular: la palabra tachada rota (el banco → el fondo buitre → el inversor). Todas ocupan la misma celda,
  // así el ancho es el de la más larga y «tu familia» no se mueve.
  const rota = (H.tachadoRota || []).filter(Boolean);
  const titularHero = t(H.titular).replace(/<s class="tachado">.*?<\/s>/, (m) => rota.length > 1
    ? `<span class="rota" data-rota>${rota.map((w, i) => `<s class="tachado${i ? '' : ' is-on'}">${esc(w)}</s>`).join('')}</span>`
    : `<span class="rota">${m}</span>`);
  // Hoja de juzgado ilustrativa (sin juzgado ni número reales): lo que el visitante tiene en la mano.
  const N = H.notificacion;
  const hoja = N ? `<aside class="hero__notif" aria-hidden="true">
      <div class="notif"><div class="notif__papel">
        <div class="notif__cab"><span class="notif__sigla">${esc(N.sigla)}</span><p class="notif__org">${t(N.organo)}<span class="notif__doc">${t(N.documento)}</span></p></div>
        <dl class="notif__campos">${(N.campos || []).map(([k, v]) => `<dt>${t(k)}</dt><dd>${t(v)}</dd>`).join('')}</dl>
        <div class="notif__lineas"><i></i><i></i><i></i><i></i></div>
        <p class="notif__req">${t(N.requerimiento)}</p>
        <div class="notif__lineas"><i></i><i></i><i></i></div>
        <div class="notif__pie"><span></span><span></span></div>
        ${N.sello ? `<svg class="notif__sello" viewBox="0 0 140 140" aria-hidden="true">
          <defs>
            <filter id="tinta-sello" x="-4%" y="-4%" width="108%" height="108%">
              <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="5" result="poro"/>
              <feColorMatrix in="poro" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -.55 1.2" result="presion"/>
              <feComposite in="SourceGraphic" in2="presion" operator="in" result="tinta"/>
              <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="2" result="borde"/>
              <feDisplacementMap in="tinta" in2="borde" scale=".9"/>
            </filter>
            <linearGradient id="presion-sello" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity="1"/><stop offset="1" stop-color="currentColor" stop-opacity=".84"/></linearGradient>
          </defs>
          <g filter="url(#tinta-sello)">
            <path d="M44.5 6h51a6 6 0 0 1 4.24 1.76l32.5 32.5A6 6 0 0 1 134 44.5v51a6 6 0 0 1-1.76 4.24l-32.5 32.5A6 6 0 0 1 95.5 134h-51a6 6 0 0 1-4.24-1.76l-32.5-32.5A6 6 0 0 1 6 95.5v-51a6 6 0 0 1 1.76-4.24l32.5-32.5A6 6 0 0 1 44.5 6z" fill="none" stroke="url(#presion-sello)" stroke-width="8"/>
            <path d="M47.6 17h44.8l30.6 30.6v44.8L92.4 123H47.6L17 92.4V47.6z" fill="none" stroke="url(#presion-sello)" stroke-width="2.2" stroke-linejoin="round"/>
            <text x="70" y="83.5" text-anchor="middle" fill="url(#presion-sello)" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="38" letter-spacing=".5" stroke="url(#presion-sello)" stroke-width=".9">${esc(plano(N.sello))}</text>
          </g>
        </svg>` : ''}
      </div></div>
    </aside>` : '';
  return render(c, {
    title: INICIO.seo.titulo, description: INICIO.seo.descripcion, banda: false, schema: ORG_SCHEMA, bodyClass: 'es-inicio',
    body: `
<div class="intro" data-intro aria-hidden="true">
  <div class="intro__velo"></div>
  <div class="intro__sello"><img class="intro__logo" src="${c.asset('marca/logo-completo.svg')}" alt="" width="782" height="382" decoding="sync" fetchpriority="high"></div>
  <span class="intro__baja"><i></i></span>
</div>
<section class="hero" aria-labelledby="hero-t">
  <div class="wrap hero__in">
    <div class="hero__txt">
      <p class="kicker">${t(S.logo.lema)}</p>
      <h1 class="hero__t" id="hero-t">${H.titularLectores ? `<span class="visually-hidden">${t(H.titularLectores)}</span>` : ''}<span${H.titularLectores ? ' aria-hidden="true"' : ''}>${titularHero}</span></h1>
      ${H.subtitulo ? `<p class="hero__sub">${H.subtituloDestacado ? `<span class="hero__sub-d">${t(H.subtituloDestacado)}</span> ` : ''}${t(H.subtitulo)}</p>` : ''}
      <div class="hero__btns">
        <a class="btn btn--granate btn--lg" href="#tu-caso">${t(S.botonDiagnostico)} ${icon('arrow', 18)}</a>
        <a class="btn btn--linea btn--lg" href="${esc(E.telefonoEnlace)}" aria-label="${esc(plano(H.llamar || 'Llámanos'))} al ${esc(E.telefono)}">${icon('phone', 18)} ${t(E.telefono)}</a>
        ${E.telefono2 ? `<a class="btn btn--linea btn--lg" href="${esc(E.telefono2Enlace)}" aria-label="${esc(plano(H.llamar || 'Llámanos'))} al ${esc(E.telefono2)}">${icon('phone', 18)} ${t(E.telefono2)}</a>` : ''}
      </div>
      ${garantias('hero__gar')}
    </div>
    ${hoja}
  </div>
</section>

${franjaCompromiso('comp-t')}

<section class="sec qs" aria-labelledby="qs-t">
  <div class="wrap qs__grid">
    ${fotoSocios(c, { ...QS.porQue.foto, src: (QI.foto && QI.foto.src) || QS.porQue.foto.src }, 'portada')}
    <div class="qs__txt">
      <p class="kicker">${t(QI.etiqueta)}</p>
      <h2 id="qs-t">${t(QI.titulo)}</h2>
      <p class="qs__red">${t(QS.red.titulo)}</p>
      <ul class="qs__cifras">${QS.red.datos.map((d) => `<li><strong>${t(d.cifra)}</strong><span>${t(d.texto)}</span></li>`).join('')}</ul>
      ${enlaceMas(c, '/quienes-somos/', QI.enlace)}
    </div>
  </div>
</section>

<section class="sec sec--suave" aria-labelledby="ct-t">
  <div class="wrap">
    <p class="kicker">${t(INICIO.comoTrabajamos.etiqueta)}</p>
    <h2 id="ct-t">${t(INICIO.comoTrabajamos.titulo)}</h2>
    <ol class="proceso" data-proceso>${CT.pasos.map((x, i) => `<li><span class="proceso__n">${i + 1}</span><h3>${t(x.titulo)}</h3>${p(x.resumen)}</li>`).join('')}<li class="proceso__barra" aria-hidden="true"><i></i></li></ol>
    ${enlaceMas(c, '/como-trabajamos/', INICIO.comoTrabajamos.enlace)}
  </div>
</section>

<section class="sec" id="tu-caso" aria-labelledby="sit-t">
  <div class="wrap">
    <div class="caso__cab">
      <p class="kicker">${t(TSI.etiqueta)}</p>
      <h2 id="sit-t">${t(TSI.titulo)}</h2>
      ${TSI.entrada ? `<p>${t(TSI.entrada)}</p>` : ''}
    </div>
    ${cuestionario(c, { portada: true })}
    <p class="caso__mas">${enlaceMas(c, '/tu-situacion/', TSI.enlace)}</p>
  </div>
</section>
${seccionResenas()}
${cierre(c)}

<section class="sec sec--suave" aria-labelledby="faq-t">
  <div class="wrap faq-dos">
    <div class="faq-dos__cab">
      <p class="kicker">${t(INICIO.preguntas.etiqueta)}</p>
      <h2 id="faq-t">${t(INICIO.preguntas.titulo)}</h2>
      ${enlaceMas(c, '/preguntas-frecuentes/', INICIO.preguntas.enlace)}
    </div>
    <div class="faq">${principales.map((q, i) => faqItem(q, i)).join('')}</div>
  </div>
</section>
`,
  });
});

/* ───────────────────────── 2. Tu situación (cuestionario) ───────────────────────── */
// Preguntas de cada perfil con los bloques comunes ya resueltos (diagnostico.json).
const preguntasPerfil = (id) => (DIAG.perfiles[id]?.preguntas || []).map((q) => {
  const base = q.bloque ? DIAG.bloques[q.bloque] : {};
  return { ...base, ...q };
});
for (const x of PERFILES) {
  for (const q of preguntasPerfil(x.id)) if (!q.sinNoLoSe && !q.respuestas.some((r) => (r.etiquetas || []).includes('nolose'))) console.warn(`⚠ diagnostico.json: «${q.texto}» (${x.id}) no tiene «No lo sé».`);
}
// Cuestionario «Tu situación»: el mismo componente en /tu-situacion/ y, con casillas compactas, en la portada.
function cuestionario(c, { portada = false, solo = '' } = {}) {
  const lista = solo ? PERFILES.filter((x) => x.id === solo) : PERFILES;
  const resultadosDe = (rs) => Object.fromEntries(Object.entries(rs).map(([k, v]) => [k, { nombre: plano(v.nombre), titulo: t(v.titulo), texto: p(v.texto), urgente: !!v.urgente, sinCierre: !!v.sinCierre }]));
  // Datos que usa el cuestionario en el navegador (textos ya convertidos a HTML).
  const datos = {
    textos: { progreso: TS.preguntas.progreso, varias: t(TS.preguntas.varias), continuar: t(TS.preguntas.continuar), anio: t(TS.preguntas.anio) },
    introResumen: t(DIAG.introResumen),
    cuando: DIAG.cuando ? { texto: t(DIAG.cuando.texto), respuestas: DIAG.cuando.respuestas.map((r) => ({ texto: t(r.texto), frase: t(r.frase || ''), asunto: r.asunto || '' })) } : null,
    resultados: resultadosDe(DIAG.resultados),
    perfiles: Object.fromEntries(lista.map((x) => [x.id, {
      resultados: DIAG.perfiles[x.id]?.resultados ? resultadosDe(DIAG.perfiles[x.id].resultados) : null,
      porDefecto: DIAG.perfiles[x.id]?.resultadoPorDefecto || '', cierre: DIAG.perfiles[x.id]?.cierre ? p(DIAG.perfiles[x.id].cierre) + (DIAG.cierreComun ? p(DIAG.cierreComun) : '') : '',
      titulo: t(x.titulo), plano: plano(x.titulo), pagina: c.u(`/tu-situacion/${x.id}/`), frase: t(DIAG.perfiles[x.id]?.frase || ''),
      preguntas: preguntasPerfil(x.id).map((q) => ({ texto: t(q.texto), plano: plano(q.texto), tipo: q.tipo || 'una', clave: !!q.clave,
        respuestas: q.respuestas.map((r) => ({ texto: t(r.texto), plano: plano(r.texto), etiquetas: r.etiquetas || [], frase: r.frase ? t(r.frase) : '', nivel: r.nivel || '', fin: r.fin || '', cuando: !!r.cuando, plazo: !!r.plazo, si: r.si || null, resultado: r.resultado || '', añade: r['añade'] ? p(r['añade']) : '', añadePor: r['añadePor'] ? Object.fromEntries(Object.entries(r['añadePor']).map(([k, v]) => [k, p(v)])) : null })) })),
    }])),
  };
  const R = TS.resultado;
  const elegir = portada ? selectorCaso(c) : `
        <ul class="perfiles perfiles--diag perfiles--3">${PERFILES.map((x, i) => `
          <li><a class="perfil" href="${c.u(`/tu-situacion/${x.id}/`)}" data-elegir="${x.id}">
            <span class="perfil__top"><span class="perfil__ico">${icon(ICONO_PERFIL[x.id], 18)}</span></span>
            <span class="perfil__t">${t(x.titulo)}</span>${x.resumen ? `<span class="perfil__d">${t(x.resumen)}</span>` : ''}<span class="perfil__go">${icon('arrow', 20)}</span>
          </a></li>`).join('')}</ul>
        ${TS.elegir.leerPagina ? `<p class="diag__leer">${t(TS.elegir.leerPagina)}: ${PERFILES.map((x) => `<a href="${c.u(`/tu-situacion/${x.id}/`)}">${t(x.titulo)}</a>`).join(' · ')}</p>` : ''}`;
  return `<div class="diag${portada ? ' diag--portada' : ''}" data-diag${solo ? ` data-solo="${solo}"` : ''}>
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
        <p class="resultado__resumen" data-diag-resumen hidden></p>
        <div class="resultado__atajo"><a class="btn btn--granate resultado__atajo-cita" href="#form-diag">${t(S.botonCita || 'Pide tu cita gratuita')} ${icon('arrow', 18)}</a><a class="btn btn--linea resultado__atajo-tel" href="${esc(E.telefonoEnlace)}">${icon('phone', 18)} ${t(R.llamar || 'Llámanos')}</a><a class="btn btn--linea" href="${esc(E.whatsappEnlace)}" rel="noopener">${icon('whatsapp', 18)} WhatsApp</a></div>
        <div class="resultado__texto" data-diag-texto></div>
        <div class="resultado__aviso">${icon('info', 18)} <div>${p(R.aviso)}</div></div>
        <div class="resultado__cita">
          <h3 class="resultado__cita-t">${t(TS.cierre.titulo)}</h3>
          ${garantias()}
          ${formulario(c, 'form-diag', { titulo: false, diag: true })}
          <div class="resultado__directo"><p>${t(INICIO.tuSituacion.hablar)}</p>${contactoDirecto('directo--sm')}</div>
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
</section>
<section class="sec sec--suave" aria-labelledby="casos-t">
  <div class="wrap">
    <h2 id="casos-t" class="casos-lista__t">${t(TS.casos.titulo)}</h2>
    <div class="situaciones">${PERFILES.map((x) => `
      <article class="situacion" id="${x.id}">
        <a class="situacion__cab" href="${c.u(`/tu-situacion/${x.id}/`)}"><span class="perfil__ico">${icon(ICONO_PERFIL[x.id], 20)}</span><span><span class="situacion__t">${t(x.titulo)}</span>${x.resumen ? `<span class="situacion__d">${t(x.resumen)}</span>` : ''}</span></a>
        <div class="situacion__cuerpo">
          <div><h3>${t(TS.casos.pasando)}</h3>${p(x.bloques.pasando)}</div>
          <div><h3>${t(TS.casos.salidas)}</h3>${bloquePerfil('salidas', x.bloques.salidas)}</div>
        </div>
        <p class="situacion__pie"><a class="btn btn--granate" href="${c.u(`/tu-situacion/?perfil=${x.id}`)}">${t(TS.analiza.enlace)} ${icon('arrow', 18)}</a><a class="mas" href="${c.u(`/tu-situacion/${x.id}/`)}">${t(TS.casos.ver)} ${icon('arrow', 18)}</a></p>
      </article>`).join('')}
    </div>
  </div>
</section>`,
  });
});

/* ───────────────────────── 2b. Páginas de cada perfil ───────────────────────── */
// «Posibles salidas»: cada opción separada por «;» se muestra como un punto de la lista.
function mayus(x) { return x.charAt(0).toUpperCase() + x.slice(1); }
function bloquePerfil(k, txt) {
  return (k === 'salidas' && !esPendiente(txt) && txt.includes(';'))
    ? `<ul class="salidas">${txt.split(';').map((x) => x.trim().replace(/\.$/, '')).filter(Boolean).map((x) => `<li>${t(mayus(x))}</li>`).join('')}</ul>`
    : p(txt);
}
for (const x of PERFILES) {
  add(`/tu-situacion/${x.id}/`, (c) => render(c, {
    title: x.seoTitulo || x.titulo, description: x.seoDescripcion || plano(x.entradilla),
    schema: { '@context': 'https://schema.org', '@type': 'Service', name: plano(x.titulo), description: x.seoDescripcion || plano(x.entradilla), serviceType: 'Asesoría jurídica y financiera', areaServed: 'ES', provider: { '@type': 'ProfessionalService', name: E.marca, url: E.dominio } },
    body: phero(c, { etiqueta: PP.etiqueta, titulo: x.titulo, entradilla: x.entradilla, migas: [['Tu situación', '/tu-situacion/'], [x.titulo, `/tu-situacion/${x.id}/`]], cls: 'phero--perfil',
      extra: (x.resumen ? `<p class="phero__resumen">${icon(ICONO_PERFIL[x.id], 18)} ${t(x.resumen)}</p>` : '') + `<p class="phero__analiza"><a class="btn btn--granate" href="#analiza">${t(TS.analiza.enlace)} ${icon('arrow', 18)}</a></p>` }) + `
<div class="wrap layout">
  <article class="prosa">
    ${Object.entries(TB).map(([k, v], i) => `<section class="bloque"><h2><span class="bloque__n">0${i + 1}</span>${t(v)}</h2>${bloquePerfil(k, x.bloques[k])}</section>`).join('')}
    <div class="nota-orient">${icon('info', 18)} <div>${p(PP.avisoOrientativo)}</div></div>
  </article>
  <aside class="aside">
    ${DIAG.perfiles[x.id] ? `<div class="aside__card aside__card--diag">
      <p class="kicker">${t(TS.analiza.etiqueta)}</p>
      <h2>${t(PP.diagnosticoTitulo)}</h2>
      <a class="btn btn--linea btn--block" href="#analiza">${t(TS.analiza.enlace)} ${icon('arrow', 18)}</a>
    </div>` : ''}
    <div class="aside__card aside__card--cita">
      <h2>${t(S.botonCita)}</h2>
      ${CO.garantias ? `<ul class="garantias garantias--claro">${CO.garantias.map((g) => `<li>${icon('check', 18)} ${t(g)}</li>`).join('')}</ul>` : garantias('garantias--claro')}
      <a class="btn btn--blanco btn--block" href="${c.u(`/contacto/?situacion=${x.id}`)}#form-contacto">${t(S.botonCita)} ${icon('arrow', 18)}</a>
    </div>
    ${guiaDe(x.id) ? `<div class="aside__card aside__card--guia">
      <p class="kicker">${t(GU.enPerfil.etiqueta)}</p>
      <h2>${t(guiaDe(x.id).titulo)}</h2>
      ${guiaDe(x.id).pdf ? `<a class="btn btn--linea btn--block" href="${c.u('/informacion-y-guias/')}#guia-${x.id}">${icon('book', 18)} ${t(GU.enPerfil.boton)}</a>` : `<span class="btn btn--linea btn--block btn--prox" aria-disabled="true">${icon('book', 18)} ${t(GU.proximamente || 'Próximamente')}</span>`}
    </div>` : ''}
  </aside>
</div>
${DIAG.perfiles[x.id] ? `<section class="sec sec--suave analiza" id="analiza" aria-labelledby="analiza-t">
  <div class="wrap">
    <p class="kicker">${t(TS.analiza.etiqueta)}</p>
    <h2 id="analiza-t" class="analiza__t">${t(TS.analiza.titulo)}</h2>
    ${cuestionario(c, { solo: x.id })}
  </div>
</section>` : ''}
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
  schema: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.temas.flatMap((tm) => tm.preguntas).map((x) => ({ '@type': 'Question', name: plano(x.pregunta), acceptedAnswer: { '@type': 'Answer', text: plano(x.respuesta) } })) },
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
// Foto de Óscar y Outman. Mientras no esté, un hueco limpio con sus iniciales y la marca PENDIENTE.
function fotoSocios(c, F = {}, cual = 'socios') { return `<figure class="foto-socios foto-socios--${cual}" data-foto="${cual}">
    ${F.src ? `<img src="${esc(c.asset(F.src))}" alt="${esc(plano(F.alt || ''))}" width="${F.ancho || 1152}" height="${F.alto || 864}" loading="lazy">`
    : `<div class="foto-socios__hueco" role="img" aria-label="${esc(plano(F.alt || ''))}">${QS.equipo.fichas.slice(0, 2).map((f) => `<span class="foto-socios__ini" aria-hidden="true">${esc(iniciales(f.nombre))}</span>`).join('')}<span class="foto-socios__pend">${t(F.pendiente || 'PENDIENTE: foto')}</span></div>`}
    ${F.pie ? `<figcaption class="foto-socios__pie"><strong>${t(F.pie)}</strong><span>${t(F.cargo || '')}</span></figcaption>` : ''}
  </figure>`; }
add('/quienes-somos/', (c) => {
  const CB = QS.cabecera || {}, PQ = QS.porQue, EQ = QS.equipo;
  const fotoCab = `<figure class="foto-cab" data-foto="qs-cabecera" data-etq="Subir foto del despacho">${CB.src
    ? `<img src="${esc(c.asset(CB.src))}" alt="${esc(plano(CB.alt || ''))}" width="1600" height="900">`
    : `<div class="foto-desp__hueco" data-hueco role="img" aria-label="${esc(plano(CB.alt || ''))}">${icon('pin', 34)}<span>${t(CB.pendiente || 'PENDIENTE: foto')}</span></div>`}
    ${CB.pie ? `<figcaption class="foto-cab__pie">${CB.cargo ? `<span><strong>${t(CB.pie)}</strong><small>${t(CB.cargo)}</small></span>` : `${icon('pin', 18)} <span>${t(CB.pie)}</span>`}</figcaption>` : ''}</figure>`;
  const parrafos = String(PQ.texto || '').split(/\n\s*\n/);
  // La frase destacada sale en grande en su sitio dentro de la nota (no se repite en el párrafo)
  const cita = `<blockquote class="nota__cita"><p>${t(PQ.destacado || '')}</p></blockquote>`;
  const nota = parrafos.map((x) => {
    const k = PQ.destacado ? x.indexOf(PQ.destacado) : -1;
    if (k < 0) return `<p>${t(x)}</p>`;
    const antes = x.slice(0, k).trim(), despues = x.slice(k + PQ.destacado.length).trim();
    return `${antes ? `<p>${t(antes)}</p>` : ''}${cita}${despues ? `<p>${t(despues)}</p>` : ''}`;
  }).join('');
  const ficha = (f, i) => `<li class="ficha">
      <figure class="ficha__foto" data-foto="equipo-${i + 1}" data-etq="Subir foto">${f.foto
        ? `<img src="${esc(c.asset(f.foto))}" alt="${esc(plano(f.nombre))}" loading="lazy" width="400" height="500">`
        : `<div class="ficha__hueco" data-hueco role="img" aria-label="${esc(esPendiente(f.nombre) ? 'Foto pendiente' : plano(f.nombre))}"><span class="ficha__ini" aria-hidden="true">${esc(iniciales(f.nombre)) || icon('user', 44)}</span><span class="ficha__pend">${t('PENDIENTE: foto')}</span></div>`}</figure>
      <div class="ficha__txt"><h3>${t(f.nombre)}</h3><p class="ficha__cargo">${t(f.cargo)}</p>${p(f.texto)}</div>
    </li>`;
  return render(c, {
  title: QS.seo.titulo, description: QS.seo.descripcion,
  body: phero(c, { cls: 'phero--qs', etiqueta: QS.etiqueta, titulo: QS.titulo, entradilla: QS.entradilla, migas: [['Quiénes somos', '/quienes-somos/']],
    extra: `<div class="hero__btns">${btnCita(c, S)}<a class="link-btn" href="#equipo">${t(CB.enlaceEquipo || 'Conoce al equipo')} ${icon('arrow', 18)}</a></div>`,
    aside: fotoCab }) + `
<section class="sec sec--suave nota-sec" aria-labelledby="pq-t">
  <div class="wrap carta${PQ.conFoto === false ? ' carta--sola' : ''}">
    ${PQ.conFoto === false ? '' : fotoSocios(c, PQ.foto)}
    <article class="nota">
      <p class="kicker">${t(PQ.etiqueta || 'Nota del fundador')}</p>
      <h2 id="pq-t">${t(PQ.titulo)}</h2>
      <div class="nota__txt">${nota}</div>
      <footer class="nota__firma"><span class="nota__nombre">${t(PQ.firma)}</span>${PQ.firmaCargo ? `<span class="nota__cargo">${t(PQ.firmaCargo)}</span>` : ''}</footer>
    </article>
  </div>
</section>
<section class="sec" id="equipo" aria-labelledby="eq-t">
  <div class="wrap">
    <div class="sec__head"><div><h2 id="eq-t">${t(EQ.titulo)}</h2>${EQ.entradilla ? `<p class="sec__sub">${t(EQ.entradilla)}</p>` : ''}</div></div>
    <ul class="equipo equipo--4 equipo--n${EQ.fichas.length}">${EQ.fichas.map(ficha).join('')}</ul>
  </div>
</section>
<section class="sec sec--suave" aria-labelledby="red-t">
  <div class="wrap red">
    <div><h2 class="red__t" id="red-t">${t(QS.red.titulo)}</h2>${p(QS.red.texto)}</div>
    <ul class="red__datos">${QS.red.datos.map((d) => `<li><strong>${t(d.cifra)}</strong><span>${t(d.texto)}</span></li>`).join('')}</ul>
  </div>
</section>
${ubicacion(c, 'ubic-t', '')}
${franjaCompromiso('comp-qs')}`,
  });
});

/* ───────────────────────── Información y guías (9 dic 2026) ───────────────────────── */
// Una guía en PDF por cada una de las 6 situaciones. Mientras no haya PDF, la tarjeta sale como «Próximamente».
function guiaDe(id) { return (GU.guias || []).find((g) => g.perfil === id); }
const portadaGuia = (x) => `<div class="guia__portada" aria-hidden="true">
      <div class="guia__hoja">
        <span class="guia__sello">STOP</span>
        <span class="guia__etq">${t(GU.etiquetaPortada)}</span>
        <span class="guia__ico">${icon(ICONO_PERFIL[x.id], 26)}</span>
        <span class="guia__pt">${t(x.titulo)}</span>
        <span class="guia__lineas"><i></i><i></i><i></i><i></i></span>
        <span class="guia__marca">STOP Subastas</span>
      </div>
    </div>`;
add('/informacion-y-guias/', (c) => {
  const tarjeta = (x) => {
    const g = guiaDe(x.id); if (!g) return '';
    const meta = ['PDF', g.paginas ? `${esc(g.paginas)} páginas` : ''].filter(Boolean).join(' · ');
    return `<li class="guia" id="guia-${x.id}">
    ${portadaGuia(x)}
    <div class="guia__txt">
      <p class="guia__perfil">${icon(ICONO_PERFIL[x.id], 16)} ${t(x.titulo)}</p>
      <h2 class="guia__t">${t(g.titulo)}</h2>
      ${p(g.resumen)}
      <div class="guia__acc">
        ${g.pdf
          ? `<a class="btn btn--granate" href="${esc(c.asset(g.pdf))}" download>${icon('file', 18)} ${t(GU.botonDescargar)}</a><span class="guia__meta">${meta}</span>`
          : `<span class="btn btn--linea guia__pronto" aria-disabled="true">${icon('clock', 18)} ${t(GU.proximamente)}</span>`}
      </div>
      <a class="mas guia__ver" href="${c.u(`/tu-situacion/${x.id}/`)}">${t(GU.verSituacion)} ${icon('arrow', 18)}</a>
    </div>
  </li>`;
  };
  return render(c, {
    title: GU.seo.titulo, description: GU.seo.descripcion,
    body: phero(c, { etiqueta: GU.etiqueta, titulo: GU.titulo, entradilla: GU.entradilla, migas: [['Información y guías', '/informacion-y-guias/']],
      aside: `<div class="guias__pila" aria-hidden="true">${['ex-propietario', 'inquilino', 'propietario'].map((id) => PERFILES.find((x) => x.id === id)).filter(Boolean).map(portadaGuia).join('')}</div>` }) + `
<section class="sec sec--top0" aria-label="${esc(plano(GU.etiqueta))}">
  <div class="wrap">
    <ul class="guias">${PERFILES.map(tarjeta).join('')}</ul>
    <div class="nota-orient guias__aviso">${icon('info', 18)} <div>${p(GU.aviso)}</div></div>
  </div>
</section>
<section class="sec sec--suave" aria-labelledby="gc-t">
  <div class="wrap">
    ${cabSeccion('', GU.contenido.titulo, '', 'gc-t')}
    <ul class="guias__puntos">${GU.contenido.puntos.map((x) => `<li><span class="guias__ico">${icon(x.icono, 22)}</span><h3>${t(x.titulo)}</h3>${p(x.texto)}</li>`).join('')}</ul>
  </div>
</section>
<section class="sec" aria-labelledby="ga-t">
  <div class="wrap guias__ayuda">
    <div><h2 id="ga-t">${t(GU.ayuda.titulo)}</h2>${p(GU.ayuda.texto)}</div>
    <div class="hero__btns"><a class="btn btn--granate" href="${c.u('/tu-situacion/')}">${t(GU.ayuda.boton)} ${icon('arrow', 18)}</a><a class="btn btn--linea" href="${c.u('/contacto/')}">${t(S.botonCita)} ${icon('arrow', 18)}</a></div>
  </div>
</section>`,
  });
});

/* ───────────────────────── 6. Contacto ───────────────────────── */
add('/contacto/', (c) => {
  const K = CO.canales;
  return render(c, {
    title: CO.seo.titulo, description: CO.seo.descripcion, banda: false,
    body: phero(c, { etiqueta: CO.etiqueta, titulo: CO.titulo, entradilla: CO.entradilla, migas: [['Contacto', '/contacto/']] }) + `
<div class="wrap layout layout--contacto">
  ${formulario(c, 'form-contacto')}
  <aside class="aside">
    <div class="aside__card">
      <h2>${t(K.titulo)}</h2>
      <ul class="canales2">
        ${[[E.telefono, E.telefonoEnlace, E.whatsappEnlace, E.telefonoNombre], [E.telefono2, E.telefono2Enlace, E.whatsapp2Enlace, E.telefono2Nombre]].filter(([n]) => n).map(([n, tel, wa, quien]) => `<li class="canal2">
          <span class="canal2__num">${quien ? `<span class="canal2__quien">${t(quien)}</span>` : ''}<span>${t(n)}</span></span>
          <span class="canal2__acc"><a class="canal2__btn" href="${esc(tel)}" aria-label="${esc(plano(K.llamar))} al ${esc(n)}">${icon('phone', 17)} ${t(K.llamar)}</a>${wa ? `<a class="canal2__btn canal2__btn--wa" href="${esc(wa)}" rel="noopener" aria-label="WhatsApp al ${esc(n)}">${icon('whatsapp', 17)} ${t(K.escribir)}</a>` : ''}</span>
        </li>`).join('')}
        <li class="canal2 canal2--mail"><span class="canal2__l">${t(K.correo)}</span><a href="mailto:${esc(E.correo)}">${icon('mail', 17)} ${esc(E.correo)}</a></li>
        ${E.horario ? `<li class="canal2 canal2--horario"><span class="canal2__l">${t(E.horarioTitulo)}</span><p>${icon('clock', 17)} <span>${t(E.horario)}<br>${t(E.horarioWhatsapp)}</span></p></li>` : ''}
      </ul>
    </div>
    <div class="aside__card aside__card--cita">${CO.garantias ? `<ul class="garantias garantias--claro">${CO.garantias.map((g) => `<li>${icon('check', 18)} ${t(g)}</li>`).join('')}</ul>` : garantias('garantias--claro')}</div>
    ${resumenResenas('g-resumen--aside')}
  </aside>
</div>
${ubicacion(c, 'ubic-t', 'sec--suave', false)}`,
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
if (process.env.EDITOR === '1') cpSync(join(ROOT, 'src/editor/editor.js'), join(OUT, 'assets/editor.js'));

// Script de envío de los formularios (PHP propio en Hostinger), con los datos de contenido/.
{
  const F = CO.formulario;
  const php = { "'": "\\'", '\\': '\\\\' };
  const q = (s) => String(s).replace(/['\\]/g, (m) => php[m]);
  const arr = (o) => `[${Object.entries(o).map(([k, v]) => `'${q(k)}' => '${q(v)}'`).join(', ')}]`;
  const situaciones = `[${[...PERFILES.map((x) => plano(x.titulo)), plano(F.perfilOtra)].map((s) => `'${q(s)}'`).join(', ')}]`;
  const textos = arr({ ok: plano(F.ok), datos: plano(F.errorDatos), limite: plano(F.errorLimite), saturado: plano(F.errorEnvio), envio: plano(F.errorEnvio), error: plano(F.errorEnvio) });
  const valoraciones = `[${[...Object.values(DIAG.resultados), ...Object.values(DIAG.perfiles).flatMap((x) => Object.values(x.resultados || {}))].map((v) => `'${q(plano(v.nombre))}'`).join(', ')}]`;
  const valores = { CUANDOS: `[${[...(DIAG.cuando ? DIAG.cuando.respuestas : []).map((r) => r.asunto), 'PLAZO JUDICIAL'].map((s) => `'${q(s)}'`).join(', ')}]`, VALORACIONES: valoraciones, DESTINO: q(FORM.destino), REMITENTE: q(FORM.remitente), NOMBRE_REMITE: q(FORM.nombreRemitente), ASUNTO: q(FORM.asunto), MAX_POR_HORA: Number(FORM.maxPorHora) || 3, MAX_POR_DIA: Number(FORM.maxPorDia) || 6, MAX_TOTAL_DIA: Number(FORM.maxTotalDia) || 150, SITUACIONES: situaciones, TEXTOS: textos, ULTIMOS: `[${F.ultimoOpciones.map((o) => `'${q(plano(o.texto))}'`).join(', ')}]`, URGENTES: `[${F.ultimoOpciones.filter((o) => o.urgente).map((o) => `'${q(plano(o.texto))}'`).join(', ')}]` };
  const plantilla = readFileSync(join(ROOT, 'src/php/enviar.php'), 'utf8').replace(/\{\{(\w+)\}\}/g, (m, k) => (k in valores ? String(valores[k]) : m));
  writeFileSync(join(OUT, FORM.script.replace(/^\//, '')), plantilla);
}
// Vista previa sin servidor (PREVIEW=1): el navegador no carga fuentes desde file://, así que van dentro del CSS.
if (process.env.PREVIEW === '1') {
  const css = join(OUT, 'assets/styles.css');
  writeFileSync(css, readFileSync(css, 'utf8').replace(/url\('fonts\/([^']+)'\)/g, (_, f) => `url(data:font/woff2;base64,${readFileSync(join(ROOT, 'src/assets/fonts', f)).toString('base64')})`));
}

const urls = pages.filter((x) => x.path !== '/404/').map((x) => `  <url><loc>${E.dominio}${x.path}</loc></url>`).join('\n');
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
