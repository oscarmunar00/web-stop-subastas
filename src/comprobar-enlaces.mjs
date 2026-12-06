// Comprueba que todos los enlaces internos de site/ llevan a un archivo existente. Uso: npm run check
import { readdirSync, statSync, readFileSync, existsSync } from 'node:fs'; import { join, dirname, resolve, relative } from 'node:path';
const ROOT = resolve(process.argv[2] || 'site'); const files = [];
const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); }); walk(ROOT);
let bad = 0, n = 0; const seen = new Set();
for (const f of files) { if (f.endsWith('/404.html')) continue; const html = readFileSync(f, 'utf8');
  for (const [, u] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|tel:|#|data:)/.test(u)) continue; n++;
    let p = resolve(dirname(f), u.split(/[?#]/)[0]); if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
    if (!existsSync(p)) { bad++; console.log('ROTO', relative(ROOT, f), '→', u); } else seen.add(relative(ROOT, p)); } }
const orphan = files.filter((f) => !f.endsWith('404.html') && !f.includes('/404/') && !seen.has(relative(ROOT, f)));
console.log(`${files.length} páginas, ${n} enlaces internos comprobados, ${bad} rotos. Huérfanas: ${orphan.map((f) => relative(ROOT, f)).join(', ') || 'ninguna'}`);
process.exitCode = bad ? 1 : 0;
