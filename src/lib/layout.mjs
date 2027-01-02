// Plantilla común: <head>, cabecera con menú, banda de cita y pie.
// Los textos salen de contenido/sitio.json; aquí solo vive el diseño.
import { esc, t, p, plano } from './texto.mjs';
import { icon } from './icons.mjs';

// Contexto de página: enlaces relativos para que la web funcione en cualquier
// servidor estático (o subcarpeta) sin configuración.
// Con PREVIEW=1 los enlaces apuntan a index.html (para abrir la web sin servidor).
const PREVIEW = process.env.PREVIEW === '1';
// Con EDITOR=1 (solo la vista previa del artefacto de Claude) se añade el modo edición de textos y fotos.
const EDITOR = process.env.EDITOR === '1';
export function ctx(path) {
  const depth = path.split('/').filter(Boolean).length;
  const prefix = depth === 0 ? './' : '../'.repeat(depth);
  const u = (href) => {
    if (!href.startsWith('/')) return href; // tel:, mailto:, https:
    const [base, hash] = href.split('#');
    const [ruta, query] = base.split('?');
    let rel = prefix + ruta.replace(/^\//, '');
    if (PREVIEW && rel.endsWith('/')) rel += 'index.html';
    return rel + (query ? '?' + query : '') + (hash ? '#' + hash : '');
  };
  return { path, u, asset: (f) => prefix + 'assets/' + f };
}

export function logo(c, S, { claro = false } = {}) {
  return `<a class="logo${claro ? ' logo--claro' : ''}" href="${c.u('/')}" aria-label="${esc(S.empresa.marca)}, ir al inicio">
    <img class="logo__img" src="${c.asset(claro ? 'marca/logo-horizontal-claro.svg' : 'marca/logo-horizontal.svg')}" alt="${esc(S.empresa.marca)}" width="207" height="40">
  </a>`;
}

// Botón principal de cita (lleva siempre a Contacto).
export const btnCita = (c, S, cls = '') => `<a class="btn btn--granate${cls ? ' ' + cls : ''}" href="${c.u('/contacto/')}">${t(S.botonCita)} ${icon('arrow', 18)}</a>`;

function header(c, S) {
  const activo = (href) => (href === '/' ? c.path === '/' : c.path.startsWith(href));
  const links = S.menu.map((n) => `<li><a href="${c.u(n.enlace)}"${activo(n.enlace) ? ' aria-current="page"' : ''}>${esc(n.texto)}</a></li>`).join('');
  return `
<a class="skip" href="#contenido">Saltar al contenido</a>
<header class="header" id="header">
  <div class="wrap header__in">
    <div class="header__menu">
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu-movil" aria-label="Abrir menú"><span class="menu-btn__ico"><span></span><span></span><span></span></span><span class="menu-btn__tx">Menú</span></button>
      <div class="menu-movil" id="menu-movil" hidden>
        <nav aria-label="Principal">
          <ul>${links}</ul>
          ${btnCita(c, S, 'btn--block')}
          <p class="menu-movil__note">${S.garantias.map(esc).join(' · ')}</p>
        </nav>
      </div>
    </div>
    ${logo(c, S)}
    <div class="header__cta">
      <a class="header__tel" href="${esc(S.empresa.telefonoEnlace)}" aria-label="Llámanos al ${esc(S.empresa.telefono)}">${icon('phone', 18)}<span>${esc(S.empresa.telefono)}</span></a>${S.empresa.telefono2 ? `<a class="header__tel header__tel--2" href="${esc(S.empresa.telefono2Enlace)}" aria-label="Llámanos al ${esc(S.empresa.telefono2)}">${icon('phone', 18)}<span>${esc(S.empresa.telefono2)}</span></a>` : ''}
      ${btnCita(c, S, 'btn--sm header__btn')}
    </div>
  </div>
</header>`;
}

// Banda de cita gratuita antes del pie (no en portada, contacto ni diagnóstico, que tienen la suya).
/* Reseñas de Google con el formato reconocible de Google (1 ene 2027, pedido por el cliente):
   logo G, nota, estrellas doradas (única excepción a los colores de marca, como el subrayador de la hoja) y tarjetas
   con reseñas reales. Todo enlaza a la ficha de Google. Sin enlace en sitio.json, no sale nada */
export const G_LOGO = '<svg class="g-logo" viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
const ESTRELLA = '<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M10 1.3l2.7 5.5 6 .9-4.35 4.25 1.03 6L10 15.1l-5.38 2.85 1.03-6L1.3 7.7l6-.9z"/></svg>';
export const estrellas = (cls = '') => `<span class="g-estrellas${cls ? ' ' + cls : ''}" role="img" aria-label="5 de 5 estrellas">${ESTRELLA.repeat(5)}</span>`;

export function bandaCita(c, S) {
  const B = S.banda || {}, E = S.empresa;
  return `
<section class="banda" aria-labelledby="banda-t">
  <div class="wrap"><div class="banda__in">
    <div>
      <h2 class="banda__t" id="banda-t">${t(B.titulo || S.botonCita)}</h2>
      ${(B.garantias || S.garantias).length ? `<ul class="garantias garantias--claro">${(B.garantias || S.garantias).map((g) => `<li>${icon('check', 18)} ${t(g)}</li>`).join('')}</ul>` : ''}
    </div>
    <div class="banda__cta">
      <a class="btn btn--blanco btn--lg" href="${c.u('/contacto/')}">${t(S.botonCita)} ${icon('arrow', 18)}</a>
      ${B.llamar ? `<p class="banda__tel">${t(B.llamar)} <a href="${esc(E.telefonoEnlace)}">${esc(E.telefono)}</a>${E.telefono2 ? ` · <a href="${esc(E.telefono2Enlace)}">${esc(E.telefono2)}</a>` : ''}</p>` : ''}
    </div>
  </div></div>
</section>`;
}

function footer(c, S, PERFILES) {
  const E = S.empresa;
  return `
<footer class="footer">
  <div class="wrap footer__top">
    <div class="footer__brand">
      ${logo(c, S, { claro: true })}
      ${S.pie.naturaleza ? `<p class="footer__nat">${t(S.pie.naturaleza)}</p>` : ''}
      <p class="aviso-ocupacion">${icon('info', 15)} ${t(S.avisoOcupacion)}</p>
    </div>
    ${S.pie.atencion ? `<div class="footer__aten">
      <p class="footer__h">${t(S.pie.atencionTitulo || 'Dónde atendemos')}</p>
      <div class="footer__aten-t">${icon('pin', 16)} <div class="footer__aten-c"><p>${t(S.pie.atencion)}</p>
      ${S.pie.mapa ? `<a class="footer__mapa" href="${esc(S.pie.mapa)}" target="_blank" rel="noopener"><span>${t(S.pie.comoLlegar || 'Cómo llegar')}${S.pie.comoLlegarNota ? ` ${t(S.pie.comoLlegarNota)}` : ''}</span></a>` : ''}</div></div>
    </div>` : ''}
    <div class="footer__contacto">
      <p class="footer__h">${t(S.pie.contactoTitulo || 'Contacto')}</p>
      <a class="footer__tel" href="${esc(E.telefonoEnlace)}">${icon('phone', 20)} ${t(E.telefono)}</a>
      ${E.telefono2 ? `<a class="footer__tel footer__tel--2" href="${esc(E.telefono2Enlace)}">${icon('phone', 20)} ${t(E.telefono2)}</a>` : ''}
      <ul class="footer__contact">
        ${E.whatsappEnlace ? `<li>${icon('whatsapp', 16)} <a href="${esc(E.whatsappEnlace)}" rel="noopener">${t(S.whatsappBoton || 'WhatsApp')}</a></li>` : ''}
        <li>${icon('mail', 16)} <a href="mailto:${esc(E.correo)}">${esc(E.correo)}</a></li>
        ${E.horario ? `<li class="footer__horario">${icon('clock', 16)} <span>${t(E.horario)}<br>${t(E.horarioWhatsapp)}</span></li>` : ''}
      </ul>
    </div>
  </div>
  <div class="wrap footer__bottom">
    <p class="footer__titular">© ${new Date().getFullYear()} ${esc(E.titular)} · CIF ${esc(E.cif)} · ${esc(E.domicilio)}</p>
    <ul class="footer__legal">
      ${S.pie.legales.map((l) => `<li><a href="${c.u(l.enlace)}">${esc(l.texto)}</a></li>`).join('')}
    </ul>
  </div>
</footer>
${E.whatsappEnlace ? `<a class="wa-flota" href="${esc(E.whatsappEnlace)}" rel="noopener" aria-label="${esc(plano(S.whatsappBoton || 'WhatsApp'))}">${icon('whatsapp', 26)}<span>${t(S.whatsappCorto || 'WhatsApp')}</span></a>` : ''}
<div class="barra-movil"><a class="btn btn--linea barra-movil__tel" href="${esc(E.telefonoEnlace)}" aria-label="Llámanos al ${esc(E.telefono)}">${icon('phone', 18)} ${t(S.llamarBoton || 'Llamar')}</a><a class="btn btn--granate" href="${c.u('/contacto/')}">${t(S.botonCita)} ${icon('arrow', 18)}</a></div>`;
}

export function page(c, S, PERFILES, { title, description, body, banda = true, head = '', bodyClass = '', schema = null }) {
  const tPlano = plano(title);
  const fullTitle = c.path === '/' ? tPlano : `${tPlano} | ${S.empresa.marca}`;
  const desc = plano(description);
  return `<!doctype html>
<html lang="es" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1${PREVIEW ? "" : ", viewport-fit=cover"}">
<title>${esc(fullTitle)}</title>
${desc ? `<meta name="description" content="${esc(desc)}">` : ''}
<link rel="canonical" href="${S.empresa.dominio}${c.path}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_ES">
<meta property="og:site_name" content="${esc(S.empresa.marca)}">
<meta property="og:title" content="${esc(fullTitle)}">
${desc ? `<meta property="og:description" content="${esc(desc)}">` : ''}
<meta name="theme-color" content="#831619">
<link rel="icon" href="${c.asset('favicon.svg')}" type="image/svg+xml">
${PREVIEW ? '' : `<link rel="preload" href="${c.asset('fonts/source-serif-4.woff2')}" as="font" type="font/woff2" crossorigin>`}
<link rel="stylesheet" href="${c.asset('styles.css')}">
${head}
${schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : ''}
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
${header(c, S)}
<main id="contenido">
${body}
</main>
${banda ? bandaCita(c, S) : ''}
${footer(c, S, PERFILES)}
<script src="${c.asset('main.js')}" defer></script>${EDITOR ? `
<script src="${c.asset('editor.js')}" defer></script>` : ''}
</body>
</html>
`;
}

// Cabecera de página interior.
export function phero(c, { etiqueta = '', titulo, entradilla = '', migas = [], extra = '', cls = '', aside = '' }) {
  const crumbs = migas.length
    ? `<nav class="migas" aria-label="Estás en"><ol><li><a href="${c.u('/')}">Inicio</a></li>${migas.map(([tx, h], i) => (i === migas.length - 1 ? `<li aria-current="page">${t(tx)}</li>` : `<li><a href="${c.u(h)}">${t(tx)}</a></li>`)).join('')}</ol></nav>`
    : '';
  return `<section class="phero${cls ? ' ' + cls : ''}">
  <div class="wrap phero__in${aside ? ' phero__in--aside' : ''}">${aside ? '<div class="phero__col">' : ''}
    ${crumbs}
    ${etiqueta ? `<p class="kicker">${t(etiqueta)}</p>` : ''}
    <h1 class="phero__t">${t(titulo)}</h1>
    ${entradilla ? `<div class="lead">${p(entradilla)}</div>` : ''}
    ${extra}${aside ? `</div>${aside}` : ''}
  </div>
</section>`;
}
