import { EMPRESA, SITUACIONES, QUIEN_HACE, COMPROMISOS } from '../content/datos.mjs';
import { SERVICIOS } from '../content/servicios.mjs';
import { icon } from './icons.mjs';

export const pendiente = (txt) => `<p class="pendiente" role="note"><strong>Pendiente</strong> ${txt}</p>`;

// Subrayado de rotulador amarillo para la palabra clave de un titular.
export const mark = (t) => `<mark class="hl">${t}</mark>`;

export function hero({ eyebrow, title, lead, extra = '', meta = '', variant = '' }) {
  return `<section class="phero${variant ? ' phero--' + variant : ''}">
  <div class="wrap phero__in">
    ${eyebrow ? `<p class="kicker kicker--light">${eyebrow}</p>` : ''}
    <h1>${title}</h1>
    ${lead ? `<p class="lead">${lead}</p>` : ''}
    ${meta ? `<p class="phero__meta">${meta}</p>` : ''}
    ${extra}
  </div>
</section>`;
}

export function section(inner, { id = '', cls = '', title = '', intro = '', eyebrow = '', aside = '' } = {}) {
  const hid = id ? `${id}-t` : '';
  return `<section class="sec${cls ? ' ' + cls : ''}"${id ? ` id="${id}"` : ''}${hid && title ? ` aria-labelledby="${hid}"` : ''}>
  <div class="wrap">
    ${title ? `<div class="sec__head${aside ? ' sec__head--split' : ''}"><div>${eyebrow ? `<p class="kicker">${eyebrow}</p>` : ''}<h2${hid ? ` id="${hid}"` : ''}>${title}</h2>${intro ? `<p class="sec__intro">${intro}</p>` : ''}</div>${aside}</div>` : ''}
    ${inner}
  </div>
</section>`;
}

export function situCards(c, keys, { cols = 3 } = {}) {
  return `<ul class="grid grid--${cols} slips">${keys.map((k) => {
    const s = SITUACIONES[k];
    return `<li><a class="slip" href="${c.u(s.slug)}"><span class="slip__ico">${icon(s.icono, 22)}</span><strong>${s.titulo}</strong><span class="slip__d">${s.desc}</span><span class="slip__go">${icon('arrow', 20)}</span></a></li>`;
  }).join('')}</ul>`;
}

export function serviceCards(c, keys, { cols = 3 } = {}) {
  return `<ul class="grid grid--${cols}">${keys.map((k) => {
    const s = SERVICIOS[k];
    return `<li><a class="tile" href="${c.u(s.slug)}"><span class="tile__ico">${icon(s.icono, 24)}</span><h3>${s.titulo}</h3><p>${s.resumen}</p><span class="link-more">Ver cómo lo hacemos ${icon('arrow', 16)}</span></a></li>`;
  }).join('')}</ul>`;
}

export function quienHace() {
  return `<ol class="roles">${QUIEN_HACE.map((r, i) => `<li class="role role--${i + 1}">
    <p class="role__sub">${r.sub}</p>
    <h3>${r.titulo}</h3>
    <ul class="ticks">${r.items.map((t) => `<li>${icon('tick', 18)}${t}</li>`).join('')}</ul>
  </li>`).join('')}</ol>`;
}

export function compromisos() {
  return `<ul class="commit">${COMPROMISOS.map((x) => `<li><span class="commit__ico">${icon(x.icono, 22)}</span><h3>${x.titulo}</h3><p>${x.texto}</p></li>`).join('')}</ul>`;
}

export function faq(items) {
  return `<div class="faq">${items.map(([q, a]) => `<details><summary>${q}<span class="faq__sign" aria-hidden="true"></span></summary><div class="faq__a"><p>${a}</p></div></details>`).join('')}</div>`;
}

export function ticks(items) {
  return `<ul class="ticks">${items.map((t) => `<li>${icon('tick', 18)}${t}</li>`).join('')}</ul>`;
}

export function steps(items, { cls = '' } = {}) {
  return `<ol class="steps${cls ? ' ' + cls : ''}">${items.map((t) => (typeof t === 'string' ? `<li><p>${t}</p></li>` : `<li><h3>${t.titulo}</h3><p>${t.texto}</p></li>`)).join('')}</ol>`;
}

export function callout(title, text, { tone = 'info', ico = 'info' } = {}) {
  return `<aside class="callout callout--${tone}">${icon(ico, 22)}<div>${title ? `<h3>${title}</h3>` : ''}<p>${text}</p></div></aside>`;
}

// Bloque lateral de contacto para fichas de servicio y de situación.
export function contactAside(c, { title = '¿Te encaja?', text = 'La primera valoración es gratuita. Te decimos qué es realista en tu caso antes de empezar.' } = {}) {
  return `<aside class="aside-cta">
    <p class="aside-cta__t">${title}</p>
    <p>${text}</p>
    <a class="btn btn--red btn--block" href="${EMPRESA.telefonoHref}">${icon('phone', 18)} ${EMPRESA.telefono}</a>
    <a class="btn btn--line btn--block" href="${EMPRESA.whatsapp}" rel="noopener">${icon('whatsapp', 18)} WhatsApp</a>
    <a class="btn btn--line btn--block" href="${c.u('/contacto/')}">Escríbenos</a>
    <p class="aside-cta__small">${icon('clock', 15)} Te llamamos en menos de 24 horas.</p>
  </aside>`;
}

export function linkMore(c, href, text) {
  return `<a class="link-more" href="${c.u(href)}">${text} ${icon('arrow', 16)}</a>`;
}
