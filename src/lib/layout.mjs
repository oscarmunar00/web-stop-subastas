// Plantilla común: <head>, cabecera con menú, banda de cita y pie.
// Los textos salen de contenido/sitio.json; aquí solo vive el diseño.
import { esc, t, p, plano } from './texto.mjs';
import { icon } from './icons.mjs';

// Contexto de página: enlaces relativos para que la web funcione en cualquier
// servidor estático (o subcarpeta) sin configuración.
// Con PREVIEW=1 los enlaces apuntan a index.html (para abrir la web sin servidor).
const PREVIEW = process.env.PREVIEW === '1';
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
    <img class="logo__img" src="${c.asset('marca/logo-horizontal.svg')}" alt="${esc(S.empresa.marca)}" width="207" height="40">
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
    ${logo(c, S)}
    <nav class="nav" aria-label="Principal"><ul>${links}</ul></nav>
    <div class="header__cta">
      ${btnCita(c, S, 'btn--sm header__btn')}
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu-movil" aria-label="Abrir menú"><span></span><span></span><span></span></button>
    </div>
  </div>
  <div class="menu-movil" id="menu-movil" hidden>
    <nav class="wrap" aria-label="Principal (móvil)">
      <ul>${links}</ul>
      ${btnCita(c, S, 'btn--block btn--lg')}
      <p class="menu-movil__note">${S.garantias.map(esc).join(' · ')}</p>
    </nav>
  </div>
</header>`;
}

// Banda de cita gratuita antes del pie (no en portada, contacto ni diagnóstico, que tienen la suya).
export function bandaCita(c, S) {
  return `
<section class="banda" aria-labelledby="banda-t">
  <div class="wrap banda__in">
    <div>
      <h2 class="banda__t" id="banda-t">${t(S.botonCita)}</h2>
      <ul class="garantias garantias--claro">${S.garantias.map((g) => `<li>${icon('check', 18)} ${t(g)}</li>`).join('')}</ul>
    </div>
    <a class="btn btn--blanco btn--lg" href="${c.u('/contacto/')}">${t(S.botonCita)} ${icon('arrow', 18)}</a>
  </div>
</section>`;
}

function footer(c, S, PERFILES) {
  const E = S.empresa;
  const tel = E.telefonoEnlace ? `<a href="${esc(E.telefonoEnlace)}">${t(E.telefono)}</a>` : t(E.telefono);
  return `
<footer class="footer">
  <div class="wrap footer__grid">
    <div class="footer__brand">
      ${logo(c, S, { claro: true })}
      <p class="footer__nat">${t(S.pie.naturaleza)}</p>
    </div>
    <nav aria-label="Páginas">
      <h2 class="footer__h">Páginas</h2>
      <ul>${S.menu.map((n) => `<li><a href="${c.u(n.enlace)}">${esc(n.texto)}</a></li>`).join('')}</ul>
    </nav>
    <nav aria-label="Situaciones">
      <h2 class="footer__h">Tu situación</h2>
      <ul>${PERFILES.map((x) => `<li><a href="${c.u(`/tu-situacion/${x.id}/`)}">${t(x.titulo)}</a></li>`).join('')}</ul>
    </nav>
    <div>
      <h2 class="footer__h">Contacto</h2>
      <ul class="footer__contact">
        <li>${icon('mail', 16)} <a href="mailto:${esc(E.correo)}">${esc(E.correo)}</a></li>
        <li>${icon('phone', 16)} ${tel}</li>
      </ul>
      ${E.whatsappEnlace ? `<a class="btn btn--wa btn--sm footer__wa" href="${esc(E.whatsappEnlace)}" rel="noopener">${icon('whatsapp', 18)} ${t(S.whatsappBoton || 'WhatsApp')}</a>` : ''}
      <address class="footer__addr">${esc(E.titular)}<br>CIF ${esc(E.cif)}<br>${esc(E.domicilio)}</address>
    </div>
  </div>
  <div class="wrap footer__bottom">
    <p class="aviso-ocupacion">${icon('info', 15)} ${t(S.avisoOcupacion)}</p>
    <ul class="footer__legal">
      ${S.pie.legales.map((l) => `<li><a href="${c.u(l.enlace)}">${esc(l.texto)}</a></li>`).join('')}
      <li><a href="${c.u('/contacto/')}">Contacto</a></li>
      <li>© ${new Date().getFullYear()} ${esc(E.titular)}</li>
    </ul>
  </div>
</footer>
${E.whatsappEnlace ? `<a class="wa-flota" href="${esc(E.whatsappEnlace)}" rel="noopener" aria-label="${esc(plano(S.whatsappBoton || 'WhatsApp'))}">${icon('whatsapp', 26)}<span>${t(S.whatsappCorto || 'WhatsApp')}</span></a>` : ''}
<div class="barra-movil"><a class="btn btn--granate btn--block" href="${c.u('/contacto/')}">${t(S.botonCita)} ${icon('arrow', 18)}</a></div>`;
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
<script src="${c.asset('main.js')}" defer></script>
${PREVIEW ? `<script>/* Solo vista previa: página «Comparar portadas» (bajar las dos a la vez) */
if (window.parent !== window) { let remoto = 0; const max = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
  addEventListener('scroll', () => { if (Date.now() - remoto > 200) parent.postMessage({ tipo: 'stop-scroll', r: scrollY / max() }, '*'); }, { passive: true });
  addEventListener('message', (e) => { if (e.data && e.data.tipo === 'stop-ir') { remoto = Date.now(); scrollTo(0, e.data.r * max()); } });
  document.querySelectorAll('.cambia-diseno').forEach((a) => a.remove()); }</script>` : ''}
</body>
</html>
`;
}

// Cabecera de página interior.
export function phero(c, { etiqueta = '', titulo, entradilla = '', migas = [], extra = '', cls = '' }) {
  const crumbs = migas.length
    ? `<nav class="migas" aria-label="Estás en"><ol><li><a href="${c.u('/')}">Inicio</a></li>${migas.map(([tx, h], i) => (i === migas.length - 1 ? `<li aria-current="page">${t(tx)}</li>` : `<li><a href="${c.u(h)}">${t(tx)}</a></li>`)).join('')}</ol></nav>`
    : '';
  return `<section class="phero${cls ? ' ' + cls : ''}">
  <div class="wrap phero__in">
    ${crumbs}
    ${etiqueta ? `<p class="kicker">${t(etiqueta)}</p>` : ''}
    <h1 class="phero__t">${t(titulo)}</h1>
    ${entradilla ? `<div class="lead">${p(entradilla)}</div>` : ''}
    ${extra}
  </div>
</section>`;
}
