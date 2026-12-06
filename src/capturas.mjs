// Capturas de revisión en capturas/ (móvil 375 px y ordenador 1440 px, página entera).
// Uso: npm run capturas            → todas las páginas
//      npm run capturas -- /  /contacto/   → solo esas rutas
// Necesita Playwright con Chromium (ya instalado en el entorno de trabajo de Claude).
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { readdirSync, statSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = join(ROOT, 'site');
const OUT = join(ROOT, 'capturas');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };

// Rutas: todas las carpetas de site/ con index.html (menos 404).
const todas = [];
(function recorrer(dir, ruta) {
  for (const n of readdirSync(dir)) {
    const f = join(dir, n);
    if (statSync(f).isDirectory() && n !== 'assets' && n !== '404') recorrer(f, `${ruta}${n}/`);
    else if (n === 'index.html') todas.push(ruta);
  }
})(SITE, '/');
const rutas = process.argv.slice(2).length ? process.argv.slice(2) : todas.sort();
const nombre = (r) => (r === '/' ? 'inicio' : r.replace(/^\/|\/$/g, '').replace(/\//g, '-'));
// Con todas las páginas, también el cuestionario (perfil propietario): la primera pregunta, una pregunta de varias
// respuestas (con dos marcadas) y un resultado. 'respuestas': índice de la opción que se pulsa en cada pregunta.
const estados = process.argv.slice(2).length ? [] : [
  ['tu-situacion-pregunta-1', [], []],
  ['tu-situacion-pregunta-varias', [0, 0, 0, 1, 2, 1], [1, 2]],
  ['tu-situacion-resultado', [2, 1, 0, 1, 2, 1, [1, 2], 0, 0], []],
];

const server = http.createServer(async (req, res) => {
  let f = join(SITE, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  try {
    if ((await stat(f)).isDirectory()) f = join(f, 'index.html');
    res.writeHead(200, { 'content-type': TIPOS[extname(f)] || 'application/octet-stream' });
    res.end(await readFile(f));
  } catch { res.writeHead(404); res.end(); }
}).listen(0);
const base = `http://localhost:${server.address().port}`;

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
let errores = 0;
for (const r of rutas) {
  for (const [disp, w, h] of [['movil', 375, 812], ['ordenador', 1440, 900]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const pg = await ctx.newPage();
    pg.on('pageerror', (e) => { errores++; console.log(`✗ ${r} (${disp}): ${e.message}`); });
    await pg.goto(base + r, { waitUntil: 'networkidle' });
    // Recorre la página para que aparezcan los bloques con animación de entrada.
    await pg.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((ok) => setTimeout(ok, 40)); } window.scrollTo(0, 0); });
    await pg.addStyleTag({ content: '.barra-movil{display:none!important}' });
    await pg.waitForTimeout(1500);
    await pg.screenshot({ path: join(OUT, `${nombre(r)}-${disp}.png`), fullPage: true });
    await ctx.close();
  }
  console.log(`✓ ${r}`);
}
for (const [archivo, respuestas, marcar] of estados) {
  for (const [disp, w, h] of [['movil', 375, 812], ['ordenador', 1440, 900]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const pg = await ctx.newPage();
    await pg.goto(`${base}/tu-situacion/?perfil=propietario`, { waitUntil: 'networkidle' });
    await pg.waitForTimeout(400);
    for (const r of respuestas) {
      for (const k of [].concat(r)) await pg.locator('[data-diag-opts] .opcion').nth(k).click();
      if (Array.isArray(r)) await pg.click('.diag__seguir');
      await pg.waitForTimeout(120);
    }
    for (const k of marcar) await pg.locator('[data-diag-opts] .opcion').nth(k).click();
    await pg.evaluate(() => window.scrollTo(0, 0));
    await pg.addStyleTag({ content: '.barra-movil{display:none!important}' });
    await pg.waitForTimeout(800);
    await pg.screenshot({ path: join(OUT, `${archivo}-${disp}.png`), fullPage: true });
    await ctx.close();
  }
  console.log(`✓ ${archivo}`);
}
await browser.close();
server.close();
if (errores) process.exit(1);
