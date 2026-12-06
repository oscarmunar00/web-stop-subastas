// Páginas legales: texto literal aprobado por el cliente (contenido/legal/*.md, 6 dic 2026). No tocar sin permiso.
// Aquí solo se convierte ese texto sencillo (títulos ##, párrafos, listas con «-», tablas con «|» y **negrita**) a HTML.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { esc } from './texto.mjs';

// Negrita y enlaces automáticos (correos y la web de la AEPD), sin cambiar el texto.
const enLinea = (s) => esc(s)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\b([\w.+-]+@[\w-]+\.[\w.]+\w)/g, '<a href="mailto:$1">$1</a>')
  .replace(/\bwww\.aepd\.es\b/g, '<a href="https://www.aepd.es" rel="noopener">www.aepd.es</a>');

export function mdLegal(md) {
  const html = [];
  let parrafo = [];
  let lista = null;
  let tabla = null;
  const cerrar = () => {
    if (parrafo.length) { html.push(`<p>${enLinea(parrafo.join(' '))}</p>`); parrafo = []; }
    if (lista) { html.push(`<ul>${lista.map((x) => `<li>${enLinea(x)}</li>`).join('')}</ul>`); lista = null; }
    if (tabla) {
      const [cab, ...filas] = tabla.filter((f) => !f.every((c) => /^-+$/.test(c)));
      html.push(`<div class="legal__tabla"><table><thead><tr>${cab.map((c) => `<th scope="col">${enLinea(c)}</th>`).join('')}</tr></thead><tbody>${filas.map((f) => `<tr>${f.map((c, i) => `<td data-col="${esc(cab[i] || '')}">${enLinea(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      tabla = null;
    }
  };
  for (const linea of md.split('\n')) {
    const l = linea.trimEnd();
    if (!l.trim()) { cerrar(); continue; }
    if (l.startsWith('## ')) { cerrar(); html.push(`<h2>${enLinea(l.slice(3))}</h2>`); continue; }
    if (l.startsWith('|')) { if (parrafo.length || lista) cerrar(); (tabla ||= []).push(l.replace(/^\||\|$/g, '').split('|').map((c) => c.trim())); continue; }
    if (l.startsWith('- ')) { if (parrafo.length || tabla) cerrar(); (lista ||= []).push(l.slice(2)); continue; }
    if (lista || tabla) cerrar();
    parrafo.push(l.trim());
  }
  cerrar();
  return html.join('\n');
}

export function paginasLegales(legal, root) {
  const L = JSON.parse(readFileSync(join(root, 'contenido/legal.json'), 'utf8'));
  for (const pg of L.paginas) {
    const md = readFileSync(join(root, 'contenido/legal', pg.archivo), 'utf8');
    legal(pg.ruta, pg.titulo, pg.descripcion, mdLegal(md), L.fecha);
  }
}
