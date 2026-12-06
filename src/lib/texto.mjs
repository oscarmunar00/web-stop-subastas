// Convierte los textos de contenido/*.json en HTML.
// - Un texto que empieza por «PENDIENTE:» se pinta como marcador visible de pendiente.
// - ~~palabra~~ → tachado · **palabra** → negrita · *palabra* → destacado (cursiva granate) · una línea en blanco separa párrafos.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const esPendiente = (s) => /^\s*PENDIENTE\s*:/i.test(String(s ?? ''));

// Lista de todos los pendientes encontrados durante la generación (para el informe final).
export const PENDIENTES = [];
let paginaActual = '';
export const setPagina = (p) => { paginaActual = p; };

const formato = (s) => esc(s)
  .replace(/~~(.+?)~~/g, '<s class="tachado">$1</s>')
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\*(.+?)\*/g, '<em>$1</em>');

function marcador(s, bloque = false) {
  const que = String(s).replace(/^\s*PENDIENTE\s*:\s*/i, '');
  PENDIENTES.push([paginaActual, que]);
  const tag = bloque ? 'div' : 'span';
  return `<${tag} class="pend${bloque ? ' pend--bloque' : ''}" role="note"><b class="pend__k">Pendiente</b><span class="pend__t">${esc(que)}</span></${tag}>`;
}

// Texto en línea (titulares, botones, etiquetas).
export const t = (s) => (esPendiente(s) ? marcador(s) : formato(s));

// Texto de párrafo(s).
export const p = (s, cls = '') => {
  if (!s) return '';
  if (esPendiente(s)) return marcador(s, true);
  return String(s).split(/\n\s*\n/).map((x) => `<p${cls ? ` class="${cls}"` : ''}>${formato(x.trim())}</p>`).join('');
};

// Texto plano para <title> y meta descripción (sin marcador).
export const plano = (s) => (esPendiente(s) ? '' : String(s ?? '').replace(/~~(.+?)~~/g, '').replace(/\*/g, '').replace(/\s+/g, ' ').trim());

export function cargar(root, nombre) {
  const f = join(root, 'contenido', nombre);
  try {
    return JSON.parse(readFileSync(f, 'utf8'));
  } catch (e) {
    console.error(`\n✗ Error en contenido/${nombre}: ${e.message}\n  Revisa comas y comillas cerca de esa posición.\n`);
    process.exit(1);
  }
}
