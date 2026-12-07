// Plantilla común: <head>, cabecera con menú, cabecera de página interior, banda de cita y pie.
// Dirección «De la sombra a la luz» (7 dic 2026): la web arranca en grafito (donde está el visitante: la subasta,
// el miedo) y se abre a la luz del papel blanco (donde estamos nosotros). El granate es la tinta.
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

// Logo: versión clara (casa blanca y octógono granate) sobre el grafito de la cabecera y el pie.
export function logo(c, S) {
  return `<a class="logo" href="${c.u('/')}" aria-label="${esc(S.empresa.marca)}, ir al inicio">
    <img class="logo__img" src="${c.asset('marca/logo-horizontal-claro.svg')}" alt="${esc(S.empresa.marca)}" width="207" height="40">
  </a>`;
}

// Octógono STOP (el sello de la marca), dibujado a trazo. Se usa como sello, como marca de agua y como ventana.
export const octogono = (cls = '', texto = 'STOP') => `<svg class="${cls}" viewBox="0 0 140 140" aria-hidden="true"><path d="M44.5 6h51a6 6 0 0 1 4.24 1.76l32.5 32.5A6 6 0 0 1 134 44.5v51a6 6 0 0 1-1.76 4.24l-32.5 32.5A6 6 0 0 1 95.5 134h-51a6 6 0 0 1-4.24-1.76l-32.5-32.5A6 6 0 0 1 6 95.5v-51a6 6 0 0 1 1.76-4.24l32.5-32.5A6 6 0 0 1 44.5 6z" fill="none" stroke="currentColor" stroke-width="6"/><path d="M47.6 17h44.8l30.6 30.6v44.8L92.4 123H47.6L17 92.4V47.6z" fill="none" stroke="currentColor" stroke-width="1.8"/>${texto ? `<text x="70" y="83.5" text-anchor="middle" fill="currentColor" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="38">${esc(texto)}</text>` : ''}</svg>`;

// Botón principal de cita (lleva siempre a Contacto).
export const btnCita = (c, S, cls = '') => `<a class="btn btn--granate${cls ? ' ' + cls : ''}" href="${c.u('/contacto/')}">${t(S.botonCita)} ${icon('arrow', 18)}</a>`;

function header(c, S) {
  const E = S.empresa;
  const activo = (href) => (href === '/' ? c.path === '/' : c.path.startsWith(href));
  const links = S.menu.map((n) => `<li><a href="${c.u(n.enlace)}"${activo(n.enlace) ? ' aria-current="page"' : ''}>${esc(n.texto)}</a></li>`).join('');
  return `
<a class="skip" href="#contenido">Saltar al contenido</a>
<header class="cab" id="header">
  <div class="wrap cab__in">
    ${logo(c, S)}
    <nav class="nav" aria-label="Principal"><ul>${links}</ul></nav>
    <div class="cab__acc">
      <a class="cab__tel" href="${esc(E.telefonoEnlace)}" aria-label="${esc(plano(S.llamarBoton || 'Llámanos'))} al ${esc(E.telefono)}">${icon('phone', 18)}<span>${esc(E.telefono)}</span></a>
      ${btnCita(c, S, 'btn--sm cab__cita')}
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu-movil" aria-label="Abrir menú"><span></span><span></span></button>
    </div>
  </div>
  <div class="menu-movil" id="menu-movil" hidden>
    <nav class="wrap menu-movil__in" aria-label="Principal (móvil)">
      <ul>${links}</ul>
      <div class="menu-movil__pie">
        ${btnCita(c, S, 'btn--block btn--lg')}
        <a class="btn btn--linea-claro btn--block btn--lg" href="${esc(E.telefonoEnlace)}">${icon('phone', 18)} ${t(E.telefono)}</a>
        <p class="menu-movil__nota">${S.garantias.map(esc).join(' · ')}</p>
      </div>
    </nav>
  </div>
</header>`;
}

// Banda de cita gratuita antes del pie (no en portada, contacto ni diagnóstico, que tienen la suya).
export function bandaCita(c, S) {
  return `
<section class="banda" aria-labelledby="banda-t" data-vis>
  ${octogono('banda__marca', '')}
  <div class="wrap banda__in">
    <h2 class="banda__t" id="banda-t">${t(S.botonCita)}</h2>
    <div class="banda__acc">
      <a class="btn btn--blanco btn--lg" href="${c.u('/contacto/')}">${t(S.botonCita)} ${icon('arrow', 18)}</a>
      <ul class="garantias garantias--claro">${S.garantias.map((g) => `<li>${icon('check', 18)} ${t(g)}</li>`).join('')}</ul>
    </div>
  </div>
</section>`;
}

function footer(c, S) {
  const E = S.empresa;
  return `
<footer class="pie">
  <div class="wrap">
    <a class="pie__tel" href="${esc(E.telefonoEnlace)}"><span class="pie__tel-l">${t(S.llamarBoton || 'Llámanos')}</span><span class="pie__tel-n">${t(E.telefono)}</span></a>
    <div class="pie__fila">
      <div class="pie__marca">
        ${logo(c, S)}
        <p>${t(S.pie.naturaleza)}</p>
        <p class="pie__aviso">${icon('info', 15)} ${t(S.avisoOcupacion)}</p>
      </div>
      <ul class="pie__canales">
        ${E.whatsappEnlace ? `<li><a href="${esc(E.whatsappEnlace)}" rel="noopener">${icon('whatsapp', 18)} ${t(S.whatsappBoton || 'WhatsApp')}</a></li>` : ''}
        <li><a href="mailto:${esc(E.correo)}">${icon('mail', 18)} ${esc(E.correo)}</a></li>
        <li><a href="${c.u('/contacto/')}">${icon('arrow', 18)} ${t(S.botonCita)}</a></li>
      </ul>
    </div>
    <div class="pie__legal">
      <p>© ${new Date().getFullYear()} ${esc(E.titular)} · CIF ${esc(E.cif)} · ${esc(E.domicilio)}</p>
      <ul>${S.pie.legales.map((l) => `<li><a href="${c.u(l.enlace)}">${esc(l.texto)}</a></li>`).join('')}</ul>
    </div>
  </div>
</footer>
${E.whatsappEnlace ? `<a class="wa-flota" href="${esc(E.whatsappEnlace)}" rel="noopener" aria-label="${esc(plano(S.whatsappBoton || 'WhatsApp'))}">${icon('whatsapp', 26)}<span>${t(S.whatsappCorto || 'WhatsApp')}</span></a>` : ''}
<div class="barra-movil"><a class="btn btn--linea barra-movil__tel" href="${esc(E.telefonoEnlace)}" aria-label="${esc(plano(S.llamarBoton || 'Llámanos'))} al ${esc(E.telefono)}">${icon('phone', 18)} ${t(S.llamarBoton || 'Llamar')}</a><a class="btn btn--granate" href="${c.u('/contacto/')}">${t(S.botonCita)} ${icon('arrow', 18)}</a></div>`;
}

export function page(c, S, PERFILES, { title, description, body, banda = true, head = '', bodyClass = '', schema = null }) {
  const tPlano = plano(title);
  const fullTitle = c.path === '/' ? tPlano : `${tPlano} | ${S.empresa.marca}`;
  const desc = plano(description);
  return `<!doctype html>
<html lang="es" class="no-js">
<head>
<meta charset="utf-8">
<script>document.documentElement.className="js"</script>
<meta name="viewport" content="width=device-width, initial-scale=1${PREVIEW ? "" : ", viewport-fit=cover"}">
<title>${esc(fullTitle)}</title>
${desc ? `<meta name="description" content="${esc(desc)}">` : ''}
<link rel="canonical" href="${S.empresa.dominio}${c.path}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_ES">
<meta property="og:site_name" content="${esc(S.empresa.marca)}">
<meta property="og:title" content="${esc(fullTitle)}">
${desc ? `<meta property="og:description" content="${esc(desc)}">` : ''}
<meta name="theme-color" content="#171717">
<link rel="icon" href="${c.asset('favicon.svg')}" type="image/svg+xml">
${PREVIEW ? '' : `<link rel="preload" href="${c.asset('fonts/source-serif-4.woff2')}" as="font" type="font/woff2" crossorigin>${c.path === '/' ? `\n<link rel="preload" href="${c.asset('fonts/source-serif-4-italic.woff2')}" as="font" type="font/woff2" crossorigin>` : ''}`}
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
${footer(c, S)}
<script src="${c.asset('main.js')}" defer></script>
</body>
</html>
`;
}

// Cabecera de página interior: en grafito, con el titular grande y una raya granate que se traza.
export function phero(c, { etiqueta = '', titulo, entradilla = '', migas = [], extra = '', cls = '' }) {
  const crumbs = migas.length
    ? `<nav class="migas" aria-label="Estás en"><ol><li><a href="${c.u('/')}">Inicio</a></li>${migas.map(([tx, h], i) => (i === migas.length - 1 ? `<li aria-current="page">${t(tx)}</li>` : `<li><a href="${c.u(h)}">${t(tx)}</a></li>`)).join('')}</ol></nav>`
    : '';
  return `<section class="phero${cls ? ' ' + cls : ''}">
  ${octogono('phero__marca', '')}
  <div class="wrap phero__in">
    ${crumbs}
    ${etiqueta ? `<p class="kicker">${t(etiqueta)}</p>` : ''}
    <h1 class="phero__t">${t(titulo)}</h1>
    ${entradilla ? `<div class="phero__lead">${p(entradilla)}</div>` : ''}
    ${extra}
  </div>
</section>`;
}
