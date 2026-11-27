import { EMPRESA, SITUACIONES, ORDEN_SITUACIONES } from '../content/datos.mjs';
import { icon } from './icons.mjs';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Contexto de página: genera enlaces relativos para que la web funcione
// en cualquier servidor estático (o subcarpeta) sin configuración.
// Con PREVIEW=1 los enlaces apuntan a index.html (para ver la web sin servidor).
const PREVIEW = process.env.PREVIEW === '1';
export function ctx(path) {
  const depth = path.split('/').filter(Boolean).length;
  const prefix = depth === 0 ? './' : '../'.repeat(depth);
  const u = (href) => {
    if (!href.startsWith('/')) return href; // tel:, mailto:, https:
    const [p, hash] = href.split('#');
    let rel = prefix + p.replace(/^\//, '');
    if (PREVIEW && rel.endsWith('/')) rel += 'index.html';
    return (rel === './' && !PREVIEW ? './' : rel) + (hash ? '#' + hash : '');
  };
  return { path, u, asset: (f) => prefix + 'assets/' + f };
}

const NAV = [
  { href: '/tu-situacion/', label: 'Tu situación' },
  { href: '/servicios/', label: 'Qué hacemos' },
  { href: '/servicios/como-trabajamos/', label: 'Cómo trabajamos' },
  { href: '/ayuda/', label: 'Guías' },
  { href: '/casos/', label: 'Casos' },
];

// Octógono de STOP: el signo gráfico de la marca (provisional hasta tener el logo definitivo).
export const octagon = (cls = '', txt = 'STOP') => `<svg class="oct ${cls}" viewBox="0 0 100 100" aria-hidden="true"><path d="M29.3 0h41.4L100 29.3v41.4L70.7 100H29.3L0 70.7V29.3z" fill="currentColor"/>${txt ? `<text x="50" y="59.5" text-anchor="middle" font-family="Archivo, Arial Black, sans-serif" font-weight="900" font-stretch="112%" font-size="27" fill="#fff">${txt}</text>` : ''}</svg>`;

export function logo(c, { claro = false } = {}) {
  return `<a class="logo${claro ? ' logo--claro' : ''}" href="${c.u('/')}" aria-label="STOP Subastas, ir al inicio">
    ${octagon('logo__mark')}
    <span class="logo__txt">Subastas<small>Asesoría jurídica y financiera</small></span>
  </a>`;
}

function header(c) {
  const isActive = (href) => (href === '/servicios/' ? c.path.startsWith('/servicios/') && !c.path.startsWith('/servicios/como-trabajamos/') : c.path.startsWith(href));
  const links = NAV.map((n) => `<li><a href="${c.u(n.href)}"${isActive(n.href) ? ' aria-current="page"' : ''}>${n.label}</a></li>`).join('');
  return `
<a class="skip" href="#contenido">Saltar al contenido</a>
<header class="header" id="header">
  <div class="wrap header__in">
    ${logo(c)}
    <nav class="nav" aria-label="Principal"><ul>${links}</ul></nav>
    <div class="header__cta">
      <a class="header__verify" href="${c.u('/comprueba-que-somos-nosotros/')}">${icon('badge', 16)} ¿Te hemos visitado?</a>
      <a class="btn btn--red btn--sm" href="${EMPRESA.telefonoHref}">${icon('phone', 16)} ${EMPRESA.telefono}</a>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu-movil" aria-label="Abrir menú"><span></span><span></span></button>
    </div>
  </div>
  <div class="menu-movil" id="menu-movil" hidden>
    <div class="wrap">
      <ul>${links}<li><a href="${c.u('/contacto/')}">Contacto</a></li><li><a href="${c.u('/comprueba-que-somos-nosotros/')}">Comprueba que somos nosotros</a></li></ul>
      <div class="menu-movil__cta">
        <a class="btn btn--red btn--block" href="${EMPRESA.telefonoHref}">${icon('phone', 18)} Llamar al ${EMPRESA.telefono}</a>
        <a class="btn btn--line btn--block" href="${EMPRESA.whatsapp}" rel="noopener">${icon('whatsapp', 18)} Escribir por WhatsApp</a>
      </div>
    </div>
  </div>
</header>`;
}

function footer(c) {
  const sit = ORDEN_SITUACIONES.map((k) => `<li><a href="${c.u(SITUACIONES[k].slug)}">${SITUACIONES[k].titulo}</a></li>`).join('');
  return `
<section class="callband" aria-labelledby="callband-t">
  <div class="wrap callband__in">
    <p class="kicker kicker--light" id="callband-t">Llama antes de que corra el plazo</p>
    <a class="callband__num" href="${EMPRESA.telefonoHref}">${EMPRESA.telefono}</a>
    <div class="callband__row">
      <p>Primera valoración gratuita. Te llamamos en menos de 24 horas y, si hay fecha de subasta o de desalojo, tu caso va primero.</p>
      <div class="callband__btns">
        <a class="btn btn--white" href="${EMPRESA.whatsapp}" rel="noopener">${icon('whatsapp', 18)} WhatsApp</a>
        <a class="btn btn--ghost" href="${c.u('/contacto/')}">Escríbenos ${icon('arrow', 18)}</a>
      </div>
    </div>
  </div>
</section>
<footer class="footer">
  <div class="wrap footer__grid">
    <div class="footer__brand">
      <p class="footer__claim">Defendemos la propiedad privada y a quien vive en la casa frente a los abusos de bancos y fondos.</p>
      <p class="footer__contact">
        <a href="${EMPRESA.telefonoHref}">${icon('phone', 16)} ${EMPRESA.telefono}</a>
        <a href="${EMPRESA.whatsapp}" rel="noopener">${icon('whatsapp', 16)} WhatsApp</a>
        <a href="mailto:${EMPRESA.correo}">${icon('mail', 16)} ${EMPRESA.correo}</a>
      </p>
    </div>
    <div>
      <h2 class="footer__h">Tu situación</h2>
      <ul>${sit}</ul>
    </div>
    <div>
      <h2 class="footer__h">STOP Subastas</h2>
      <ul>
        <li><a href="${c.u('/servicios/')}">Qué hacemos</a></li>
        <li><a href="${c.u('/servicios/como-trabajamos/')}">Cómo trabajamos</a></li>
        <li><a href="${c.u('/casos/')}">Casos reales</a></li>
        <li><a href="${c.u('/contacto/')}">Contacto</a></li>
        <li><a href="${c.u('/comprueba-que-somos-nosotros/')}">Comprueba que somos nosotros</a></li>
      </ul>
      <h2 class="footer__h">Guías</h2>
      <ul>
        <li><a href="${c.u('/ayuda/proceso/')}">El procedimiento</a></li>
        <li><a href="${c.u('/ayuda/plazos/')}">Plazos</a></li>
        <li><a href="${c.u('/ayuda/glosario/')}">Glosario</a></li>
        <li><a href="${c.u('/ayuda/ayudas-publicas/')}">Ayudas públicas</a></li>
        <li><a href="${c.u('/ayuda/estafas/')}">Cómo detectar una estafa</a></li>
      </ul>
    </div>
    <div>
      <h2 class="footer__h">Empresa</h2>
      <address>
        ${EMPRESA.titular}<br>
        CIF ${EMPRESA.cif}<br>
        ${EMPRESA.domicilio}<br>
        Despacho con cita previa
      </address>
    </div>
  </div>
  <div class="wrap footer__mark" aria-hidden="true">${octagon('footer__oct')}<span>Subastas</span></div>
  <div class="wrap footer__legal">
    <p>STOP Subastas es una asesoría jurídica y financiera, no un despacho de abogados. Los asuntos judiciales los llevan abogados y procuradores colegiados con los que colaboramos.</p>
    <ul>
      <li><a href="${c.u('/aviso-legal/')}">Aviso legal</a></li>
      <li><a href="${c.u('/privacidad/')}">Privacidad</a></li>
      <li><a href="${c.u('/cookies/')}">Cookies (no usamos)</a></li>
      <li>© ${new Date().getFullYear()} ${EMPRESA.titular}</li>
    </ul>
  </div>
</footer>
<nav class="barra-movil" aria-label="Contacto rápido">
  <a href="${EMPRESA.telefonoHref}">${icon('phone', 20)} Llamar</a>
  <a href="${EMPRESA.whatsapp}" rel="noopener">${icon('whatsapp', 20)} WhatsApp</a>
  <a href="${c.u('/contacto/')}">${icon('mail', 20)} Escribir</a>
</nav>`;
}

export function page(c, { title, description, body, breadcrumbs = [], schema = null }) {
  const fullTitle = c.path === '/' ? title : `${title} | STOP Subastas`;
  const crumbs = breadcrumbs.length
    ? `<nav class="migas" aria-label="Estás en"><ol><li><a href="${c.u('/')}">Inicio</a></li>${breadcrumbs.map(([t, h], i) => (i === breadcrumbs.length - 1 ? `<li aria-current="page">${esc(t)}</li>` : `<li><a href="${c.u(h)}">${esc(t)}</a></li>`)).join('')}</ol></nav>`
    : '';
  // Las migas van dentro de la cabecera de página (primer <section class="phero">).
  const html = crumbs ? body.replace('<div class="wrap phero__in">', `<div class="wrap phero__in">${crumbs}`) : body;
  return `<!doctype html>
<html lang="es" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${EMPRESA.dominio}${c.path}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_ES">
<meta property="og:site_name" content="STOP Subastas">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta name="theme-color" content="#1f2fd8">
<link rel="icon" href="${c.asset('favicon.svg')}" type="image/svg+xml">
<link rel="preload" href="${c.asset('fonts/archivo.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${c.asset('fonts/instrument-sans.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${c.asset('styles.css')}">
${schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : ''}
</head>
<body>
${header(c)}
<main id="contenido">
${html}
</main>
${footer(c)}
<script src="${c.asset('main.js')}" defer></script>
</body>
</html>
`;
}
