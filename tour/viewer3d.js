/* ============================================================
   STOP SUBASTAS — Visor de modelo 3D (Gaussian Splatting)
   URL: tour/3d.html?p=<slug>  → usa "modelo3d" de propiedades/<slug>/tour.json
        tour/3d.html           → permite arrastrar un modelo propio
   ============================================================ */
import * as GS from './vendor/gaussian-splats-3d.module.js';
import { parseModel, analyze, drawPlan, splitCeiling, plyToSplat } from './floorplan.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const slug = (params.get('p') || '').replace(/[^a-z0-9_-]/gi, '');

let viewer = null, cfg = null, model = null, info = null, planCanvas = null, invert = false, modelName = '', lastBuf = null, hasCeiling = false;
let anim = 0, current = 'maqueta';

function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600);
}
function loading(on, text, pct) {
  $('loader').classList.toggle('done', !on);
  if (text) $('loaderText').textContent = text;
  $('loaderBar').style.width = (pct ?? 0) + '%';
}

/* ---------- Carga ---------- */
async function fetchWithProgress(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`No se encontró el modelo (${res.status})`);
  const total = +res.headers.get('content-length') || 0;
  if (!res.body || !total) return res.arrayBuffer();
  const reader = res.body.getReader(); const chunks = []; let got = 0;
  for (;;) {
    const { done, value } = await reader.read(); if (done) break;
    chunks.push(value); got += value.length;
    loading(true, `Descargando modelo 3D… ${Math.round((got / total) * 100)}%`, (got / total) * 85);
  }
  const out = new Uint8Array(got); let o = 0; for (const c of chunks) { out.set(c, o); o += c.length; }
  return out.buffer;
}

const FORMATS = { ply: GS.SceneFormat.Ply, splat: GS.SceneFormat.Splat, ksplat: GS.SceneFormat.KSplat, spz: GS.SceneFormat.Spz };

async function openModel(buf, name) {
  modelName = name; lastBuf = buf;
  const ext = name.split('.').pop().toLowerCase();
  if (!(ext in FORMATS)) { toast('Formato no admitido. Usa .ply, .splat, .ksplat o .spz'); return; }
  $('drop').hidden = true;
  loading(true, 'Analizando la geometría…', 88);
  await new Promise((r) => setTimeout(r, 30));

  // 1) Análisis: suelo, techo, orientación y escala
  model = null; info = null;
  try { model = parseModel(buf, name); info = analyze(model, { alturaTecho: +$('ceil').value || 2.6, invertir: invert }); }
  catch (e) { console.warn(e); }

  // 2) Visor 3D
  if (viewer) { try { await viewer.dispose(); } catch (e) { /* ignore */ } $('stage').replaceChildren(); }
  const cam = cameraPresets();
  viewer = new GS.Viewer({
    rootElement: $('stage'),
    cameraUp: cam ? cam.up : [0, -1, 0],
    initialCameraPosition: cam ? cam.maqueta.pos : [0, -3, -6],
    initialCameraLookAt: cam ? cam.maqueta.target : [0, 0, 0],
    sharedMemoryForWorkers: false, // funciona en cualquier hosting (sin cabeceras COOP/COEP)
    sphericalHarmonicsDegree: 0,
    antialiased: true,
    dynamicScene: false,
    enableOptionalEffects: true, // permite ocultar el techo
    logLevel: GS.LogLevel.None
  });
  // Separamos el techo para poder ver la vivienda como una maqueta
  let parts = null;
  if (info) { try { parts = splitCeiling(buf, name, info); } catch (e) { console.warn(e); } }
  const bufs = parts ? [parts.low, parts.high].filter(Boolean) : [buf];
  hasCeiling = bufs.length === 2;
  const urls = bufs.map((b) => URL.createObjectURL(new Blob([b])));
  loading(true, 'Preparando el modelo 3D…', 95);
  try {
    await viewer.addSplatScenes(urls.map((u) => ({ path: u, format: FORMATS[ext], splatAlphaRemovalThreshold: 5 })), false);
  } catch (e) {
    loading(false); toast('No se pudo abrir el modelo: ' + (e.message || e)); $('drop').hidden = false; return;
  } finally { urls.forEach((u) => URL.revokeObjectURL(u)); }
  viewer.start();
  if (viewer.controls) { viewer.controls.enableDamping = true; viewer.controls.dampingFactor = 0.08; }
  loading(false);
  $('views').hidden = !cam; $('hint').hidden = false;
  setActiveView('maqueta'); setCeiling(false);

  // 3) Plano automático
  renderPlan();
  $('optimize').hidden = ext !== 'ply';
}

/* ---------- Cámaras ---------- */
function vec(a, ua, va, h, u, v) { const p = [0, 0, 0]; p[a] = h; p[ua] = u; p[va] = v; return p; }

function cameraPresets() {
  if (!info) return null;
  const { s, axis: a, ua, va, up, H, rot } = info;
  let cu = 0, cv = 0, n = 0;
  for (let i = 0; i < s.n; i += 7) if (info.t[i] > 0.3 && info.t[i] < 0.85) { cu += info.U[i]; cv += info.V[i]; n++; }
  cu /= n || 1; cv /= n || 1;
  let r = 0; for (let i = 0; i < s.n; i += 7) r = Math.max(r, Math.hypot(info.U[i] - cu, info.V[i] - cv));
  r = Math.min(r, Math.abs(H) * 6);
  // En pantallas verticales (móvil) alejamos la cámara para que quepa la vivienda
  const portrait = Math.max(1, (innerHeight / innerWidth) * 0.9);
  const R = r * portrait;
  const h = (k) => up.floor + H * k;
  const upv = info.upVec;
  // dirección horizontal alineada con las paredes
  const du = Math.cos(rot), dv = -Math.sin(rot);
  return {
    up: upv,
    maqueta: { pos: vec(a, ua, va, h(2.4 * portrait), cu - du * R * 0.9 - dv * R * 0.5, cv - dv * R * 0.9 + du * R * 0.5), target: vec(a, ua, va, h(0.2), cu, cv) },
    planta: { pos: vec(a, ua, va, h(Math.max(3.2, (R / Math.abs(H)) * 2.4)), cu + du * 0.002, cv + dv * 0.002), target: vec(a, ua, va, h(0), cu, cv) },
    interior: { pos: vec(a, ua, va, h(0.58), cu, cv), target: vec(a, ua, va, h(0.57), cu + du * Math.abs(H) * 0.08, cv + dv * Math.abs(H) * 0.08) }
  };
}

function flyTo(name) {
  const cam = cameraPresets(); if (!cam || !viewer) return;
  const c = viewer.camera, ctl = viewer.controls, p = cam[name];
  const p0 = c.position.toArray(), t0 = ctl.target.toArray(), start = performance.now(), dur = 1100;
  cancelAnimationFrame(anim);
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const step = (now) => {
    const k = ease(Math.min(1, (now - start) / dur));
    c.position.set(...p0.map((v, i) => v + (p.pos[i] - v) * k));
    ctl.target.set(...t0.map((v, i) => v + (p.target[i] - v) * k));
    ctl.update();
    if (k < 1) anim = requestAnimationFrame(step);
  };
  anim = requestAnimationFrame(step);
  // En "interior" se gira sobre uno mismo, como en un 360°
  ctl.minDistance = name === 'interior' ? 0.0001 : 0;
  ctl.enablePan = name !== 'interior';
}

function setCeiling(show) {
  if (!hasCeiling || !viewer) return;
  try { viewer.getSplatScene(1).visible = show; } catch (e) { /* ignore */ }
}

function setActiveView(name) {
  current = name;
  setCeiling(name === 'interior');
  document.querySelectorAll('#views button').forEach((b) => b.classList.toggle('active', b.dataset.view === name));
}

/* ---------- Plano ---------- */
function renderPlan() {
  const box = $('planCanvas');
  if (!model) {
    box.textContent = 'El plano automático necesita un modelo .ply o .splat.';
    ['stats', 'planCtl', 'dlPlan'].forEach((id) => ($(id).hidden = true));
    return;
  }
  try {
    info = analyze(model, { alturaTecho: +$('ceil').value || 2.6, invertir: invert });
    const res = drawPlan(info);
    planCanvas = res.canvas;
    box.replaceChildren(planCanvas);
    $('stArea').textContent = Math.round(res.area);
    $('stDim').textContent = `${res.widthM.toFixed(1)} × ${res.depthM.toFixed(1)}`;
    ['stats', 'planCtl', 'dlPlan'].forEach((id) => ($(id).hidden = false));
    if (window.innerWidth > 760) { $('plan').hidden = false; $('btnPlan').classList.add('active'); }
  } catch (e) {
    console.warn(e); box.textContent = 'No se pudo generar el plano de este modelo.';
  }
}

/* ---------- Eventos ---------- */
document.querySelectorAll('#views button').forEach((b) => b.addEventListener('click', () => { setActiveView(b.dataset.view); flyTo(b.dataset.view); }));
$('btnPlan').addEventListener('click', () => { $('plan').hidden = !$('plan').hidden; $('btnPlan').classList.toggle('active', !$('plan').hidden); });
$('planClose').addEventListener('click', () => { $('plan').hidden = true; $('btnPlan').classList.remove('active'); });
$('ceil').addEventListener('change', renderPlan);
$('flip').addEventListener('click', () => { invert = !invert; if (lastBuf) openModel(lastBuf, modelName); });
$('dlPlan').addEventListener('click', () => {
  if (!planCanvas) return;
  planCanvas.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'plano.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }, 'image/png');
});
$('optimize').addEventListener('click', async () => {
  if (!lastBuf) return;
  toast('Optimizando… puede tardar unos segundos');
  await new Promise((r) => setTimeout(r, 50));
  try {
    const out = plyToSplat(lastBuf);
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([out])); a.download = 'modelo.splat'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast(`Listo: ${(lastBuf.byteLength / 1048576).toFixed(0)} MB → ${(out.byteLength / 1048576).toFixed(0)} MB`);
  } catch (e) { toast(e.message); }
});
$('btnFull').addEventListener('click', () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); });
$('btnOpen').addEventListener('click', () => $('file').click());
$('btn360').addEventListener('click', () => { location.href = `index.html?p=${encodeURIComponent(slug)}`; });
$('btnShare').addEventListener('click', async () => {
  if (!slug) return toast('Publica el modelo en la carpeta de la propiedad para compartir su enlace');
  const url = location.href;
  if (navigator.share) { try { await navigator.share({ title: document.title, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); toast('Enlace copiado'); } catch (e) { prompt('Copia el enlace:', url); }
});

async function openFile(f) {
  if (!f) return;
  loading(true, `Leyendo ${f.name}…`, 40);
  try { await openModel(await f.arrayBuffer(), f.name); }
  catch (e) { loading(false); toast('Error al leer el archivo: ' + e.message); }
}
$('file').addEventListener('change', (e) => openFile(e.target.files[0]));
addEventListener('dragover', (e) => { e.preventDefault(); $('drop').classList.add('over'); });
addEventListener('dragleave', (e) => { if (!e.relatedTarget) $('drop').classList.remove('over'); });
addEventListener('drop', (e) => { e.preventDefault(); $('drop').classList.remove('over'); openFile(e.dataTransfer.files[0]); });

/* ---------- Inicio ---------- */
(async function init() {
  if (slug) {
    try {
      const res = await fetch(`propiedades/${slug}/tour.json`, { cache: 'no-cache' });
      if (res.ok) cfg = await res.json();
    } catch (e) { /* sin configuración */ }
  }
  if (cfg) {
    $('propTitle').textContent = cfg.titulo || 'Modelo 3D';
    $('propAddress').textContent = cfg.direccion || '';
    $('propPrice').textContent = cfg.precio || '';
    document.title = `${cfg.titulo || 'Modelo 3D'} | 3D`;
    if (cfg.alturaTecho) $('ceil').value = cfg.alturaTecho;
    if (cfg.escenas && Object.keys(cfg.escenas).length) $('btn360').hidden = false;
  }
  if (cfg && cfg.modelo3d) {
    loading(true, 'Descargando modelo 3D…', 2);
    const src = /^https?:/.test(cfg.modelo3d) ? cfg.modelo3d : `propiedades/${slug}/${cfg.modelo3d}`;
    try { await openModel(await fetchWithProgress(src), cfg.modelo3d.split('?')[0]); }
    catch (e) { loading(false); toast(e.message); $('drop').hidden = false; }
  } else {
    $('drop').hidden = false;
  }
})();
