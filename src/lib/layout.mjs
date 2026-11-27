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
  { href: '/servicios/', label: 'Cómo te ayudamos' },
  { href: '/servicios/como-trabajamos/', label: 'Cómo trabajamos' },
  { href: '/ayuda/', label: 'Guías' },
  { href: '/casos/', label: 'Casos' },
];

export function logo(c, { claro = false } = {}) {
  return `<a class="logo${claro ? ' logo--claro' : ''}" href="${c.u('/')}" aria-label="STOP Subastas, ir al inicio">
    <svg class="logo__mark" viewBox="0 0 48 48" aria-hidden="true"><path d="M15.9 2h16.2L46 15.9v16.2L32.1 46H15.9L2 32.1V15.9z" fill="currentColor"/><path d="M17.3 6h13.4L42 17.3v13.4L30.7 42H17.3L6 30.7V17.3z" fill="none" stroke="#fff" stroke-width="1.6" opacity=".9"/><text x="24" y="28.6" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="11.5" fill="#fff" letter-spacing=".4">STOP</text></svg>
    <span class="logo__txt"><strong>STOP</strong> Subastas<small>Asesoría jurídica y financiera</small></span>
  </a>`;
}

function header(c) {
  const isActive = (href) => (href === '/servicios/' ? c.path.startsWith('/servicios/') && !c.path.startsWith('/servicios/como-trabajamos/') : c.path.startsWith(href));
  const links = NAV.map((n) => `<li><a href="${c.u(n.href)}"${isActive(n.href) ? ' aria-current="page"' : ''}>${n.label}</a></li>`).join('');
  return `
<a class="skip" href="#contenido">Saltar al contenido</a>
<div class="topbar">
  <div class="wrap topbar__in">
    <p>${icon('badge', 16)} ¿Te ha visitado alguien de STOP Subastas? <a href="${c.u('/comprueba-que-somos-nosotros/')}">Comprueba que somos nosotros</a></p>
    <p class="topbar__right">Primera valoración gratuita · Te llamamos en menos de 24 horas</p>
  </div>
</div>
<header class="header" id="header">
  <div class="wrap header__in">
    ${logo(c)}
    <nav class="nav" aria-label="Principal">
      <ul>${links}</ul>
    </nav>
    <div class="header__cta">
      <a class="header__tel" href="${EMPRESA.telefonoHref}">${icon('phone', 18)}<span><small>Llámanos</small>${EMPRESA.telefono}</span></a>
      <a class="btn btn--primary btn--sm" href="${c.u('/contacto/')}"${c.path === '/contacto/' ? ' aria-current="page"' : ''}>Cuéntanos tu caso</a>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu-movil" aria-label="Abrir menú"><span></span><span></span><span></span></button>
    </div>
  </div>
  <div class="menu-movil" id="menu-movil" hidden>
    <div class="wrap">
      <ul>${links}<li><a href="${c.u('/contacto/')}">Contacto</a></li><li><a href="${c.u('/comprueba-que-somos-nosotros/')}">Comprueba que somos nosotros</a></li></ul>
      <div class="menu-movil__cta">
        <a class="btn btn--call btn--block" href="${EMPRESA.telefonoHref}">${icon('phone', 18)} Llamar al ${EMPRESA.telefono}</a>
        <a class="btn btn--wa btn--block" href="${EMPRESA.whatsapp}" rel="noopener">${icon('whatsapp', 18)} Escribir por WhatsApp</a>
      </div>
    </div>
  </div>
</header>`;
}

function footer(c) {
  const sit = ORDEN_SITUACIONES.slice(0, 6).map((k) => `<li><a href="${c.u(SITUACIONES[k].slug)}">${SITUACIONES[k].titulo}</a></li>`).join('');
  return `
<section class="cta-final" aria-labelledby="cta-final-t">
  <div class="wrap cta-final__in">
    <div>
      <h2 id="cta-final-t">Cuéntanos qué te ha llegado y quién vive en la casa.</h2>
      <p>Te llamamos en menos de 24 horas. La primera valoración es gratuita y no te compromete a nada. Si hay una fecha de subasta o de desalojo, tu caso va primero.</p>
    </div>
    <div class="cta-final__btns">
      <a class="btn btn--call btn--lg" href="${EMPRESA.telefonoHref}">${icon('phone', 20)} ${EMPRESA.telefono}</a>
      <a class="btn btn--wa btn--lg" href="${EMPRESA.whatsapp}" rel="noopener">${icon('whatsapp', 20)} WhatsApp</a>
      <a class="btn btn--ghost-light btn--lg" href="${c.u('/contacto/')}">Escribirnos</a>
    </div>
  </div>
</section>
<footer class="footer">
  <div class="wrap footer__grid">
    <div class="footer__brand">
      ${logo(c, { claro: true })}
      <p>Asesoría jurídica y financiera para quien está a punto de perder su casa o ya la ha perdido. Siempre de parte de quien vive en ella.</p>
      <p class="footer__contact">
        <a href="${EMPRESA.telefonoHref}">${icon('phone', 16)} ${EMPRESA.telefono}</a>
        <a href="${EMPRESA.whatsapp}" rel="noopener">${icon('whatsapp', 16)} WhatsApp</a>
        <a href="mailto:${EMPRESA.correo}">${icon('mail', 16)} ${EMPRESA.correo}</a>
      </p>
    </div>
    <div>
      <h2 class="footer__h">Tu situación</h2>
      <ul>${sit}<li><a href="${c.u('/tu-situacion/')}">Ver todas</a></li></ul>
    </div>
    <div>
      <h2 class="footer__h">Te ayudamos</h2>
      <ul>
        <li><a href="${c.u('/servicios/')}">Cómo te ayudamos</a></li>
        <li><a href="${c.u('/servicios/como-trabajamos/')}">Cómo trabajamos</a></li>
        <li><a href="${c.u('/casos/')}">Casos reales</a></li>
        <li><a href="${c.u('/contacto/')}">Contacto</a></li>
      </ul>
      <h2 class="footer__h">Guías</h2>
      <ul>
        <li><a href="${c.u('/ayuda/proceso/')}">El procedimiento, paso a paso</a></li>
        <li><a href="${c.u('/ayuda/plazos/')}">Plazos</a></li>
        <li><a href="${c.u('/ayuda/glosario/')}">Glosario</a></li>
        <li><a href="${c.u('/ayuda/estafas/')}">Cómo detectar una estafa</a></li>
      </ul>
    </div>
    <div>
      <h2 class="footer__h">Quiénes somos</h2>
      <address>
        <strong>${EMPRESA.titular}</strong><br>
        CIF ${EMPRESA.cif}<br>
        ${EMPRESA.domicilio}<br>
        Despacho con cita previa
      </address>
      <a class="footer__verify" href="${c.u('/comprueba-que-somos-nosotros/')}">${icon('badge', 16)} Comprueba que somos nosotros</a>
    </div>
  </div>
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
    ? `<nav class="migas wrap" aria-label="Estás en"><ol><li><a href="${c.u('/')}">Inicio</a></li>${breadcrumbs.map(([t, h], i) => (i === breadcrumbs.length - 1 ? `<li aria-current="page">${esc(t)}</li>` : `<li><a href="${c.u(h)}">${esc(t)}</a></li>`)).join('')}</ol></nav>`
    : '';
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
<meta name="theme-color" content="#0d3b3f">
<link rel="icon" href="${c.asset('favicon.svg')}" type="image/svg+xml">
<link rel="preload" href="${c.asset('fonts/inter.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${c.asset('fonts/source-serif-4.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${c.asset('styles.css')}">
${schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : ''}
</head>
<body>
${header(c)}
<main id="contenido">
${crumbs}
${body}
</main>
${footer(c)}
<script src="${c.asset('main.js')}" defer></script>
</body>
</html>
`;
}
