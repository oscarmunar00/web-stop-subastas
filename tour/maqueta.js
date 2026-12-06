/* ============================================================
   STOP SUBASTAS — Maqueta 3D generada por código
   Lee propiedades/<slug>/maqueta.json (estancias, huecos y muebles)
   y construye la vivienda: maqueta, plano exacto y recorrido.
   URL: tour/maqueta.html?p=<slug>
   ============================================================ */
import * as THREE from 'three';
import { OrbitControls } from './vendor/addons/OrbitControls.js';
import { RoomEnvironment } from './vendor/addons/RoomEnvironment.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const slug = (params.get('p') || location.hash.slice(1) || window.MAQUETA_DEFAULT || 'demo').replace(/[^a-z0-9_-]/gi, '');

/* ============================================================
   Geometría 2D
   ============================================================ */
const area = (poly) => Math.abs(poly.reduce((s, p, i) => { const q = poly[(i + 1) % poly.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
function centroid(poly) {
  let a = 0, cx = 0, cz = 0;
  poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length]; const f = p[0] * q[1] - q[0] * p[1]; a += f; cx += (p[0] + q[0]) * f; cz += (p[1] + q[1]) * f; });
  if (Math.abs(a) < 1e-9) return poly[0];
  return [cx / (3 * a), cz / (3 * a)];
}
function inside(pt, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > pt[1]) !== (zj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}

/* Muros a partir de los bordes de las estancias (se fusionan los compartidos) */
function buildWallLines(rooms) {
  const lines = new Map();
  for (const r of rooms) {
    const poly = r.poligono;
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length];
      let dx = q[0] - p[0], dz = q[1] - p[1]; const len = Math.hypot(dx, dz); if (len < 0.01) continue;
      dx /= len; dz /= len;
      if (dx < -1e-6 || (Math.abs(dx) < 1e-6 && dz < 0)) { dx = -dx; dz = -dz; }
      const nx = -dz, nz = dx, c = nx * p[0] + nz * p[1];
      const key = `${Math.round(Math.atan2(dz, dx) * 1000)}|${Math.round(c * 50)}`;
      if (!lines.has(key)) lines.set(key, { d: [dx, dz], n: [nx, nz], c, interior: [], exterior: [] });
      const L = lines.get(key);
      const t0 = dx * p[0] + dz * p[1], t1 = dx * q[0] + dz * q[1];
      (r.exterior ? L.exterior : L.interior).push([Math.min(t0, t1), Math.max(t0, t1)]);
    }
  }
  const merge = (iv) => { iv.sort((a, b) => a[0] - b[0]); const o = []; for (const s of iv) { if (o.length && s[0] <= o[o.length - 1][1] + 0.02) o[o.length - 1][1] = Math.max(o[o.length - 1][1], s[1]); else o.push([...s]); } return o; };
  const subtract = (iv, cut) => { let res = iv.map((s) => [...s]); for (const [a, b] of cut) { res = res.flatMap(([x, y]) => (b <= x || a >= y ? [[x, y]] : [[x, Math.max(x, a)], [Math.min(y, b), y]].filter(([u, v]) => v - u > 0.02))); } return res; };
  const out = [];
  for (const L of lines.values()) {
    L.interior = merge(L.interior);
    L.exterior = subtract(merge(L.exterior), L.interior);
    out.push(L);
  }
  return out;
}

/* Asocia cada hueco (puerta, ventana…) al muro más cercano */
function assignOpenings(lines, huecos) {
  for (const L of lines) L.huecos = [];
  for (const h of huecos || []) {
    let best = null, bd = 0.35;
    for (const L of lines) {
      const dist = Math.abs(L.n[0] * h.pos[0] + L.n[1] * h.pos[1] - L.c);
      const t = L.d[0] * h.pos[0] + L.d[1] * h.pos[1];
      const onWall = L.interior.some(([a, b]) => t >= a - 0.05 && t <= b + 0.05) || L.exterior.some(([a, b]) => t >= a - 0.05 && t <= b + 0.05);
      if (onWall && dist < bd) { bd = dist; best = L; }
    }
    if (best) best.huecos.push({ ...h, t: best.d[0] * h.pos[0] + best.d[1] * h.pos[1] });
  }
}

const OPENING_DEFAULTS = {
  puerta: { ancho: 0.82, alto: 2.05, alfeizar: 0 },
  paso: { ancho: 0.9, alto: 2.1, alfeizar: 0 },
  ventana: { ancho: 1.2, alto: 1.2, alfeizar: 0.95 },
  balconera: { ancho: 1.6, alto: 2.2, alfeizar: 0 },
  entrada: { ancho: 0.9, alto: 2.1, alfeizar: 0 },
  mampara: { ancho: 2.0, alto: 50, alfeizar: 0 }
};
const hueco = (h) => ({ ...OPENING_DEFAULTS[h.tipo] || OPENING_DEFAULTS.paso, ...h });

/* ============================================================
   Materiales
   ============================================================ */
const texCache = new Map();
function canvasTex(key, w, h, draw, repeat = 1) {
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.repeat.set(repeat, repeat); texCache.set(key, t); return t;
}
let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const shade = (hex, f) => { const c = new THREE.Color(hex); c.multiplyScalar(f); return '#' + c.getHexString(); };
const FLOORS = {
  madera: (col = '#b98d63') => canvasTex('madera' + col, 1024, 1024, (g, w, h) => {
    g.fillStyle = col; g.fillRect(0, 0, w, h); const rows = 8, ph = h / rows;
    for (let r = 0; r < rows; r++) { let x = -rnd() * w * 0.5; while (x < w) { const pw = w * (0.35 + rnd() * 0.4);
      g.fillStyle = shade(col, 0.86 + rnd() * 0.24); g.fillRect(x, r * ph, pw - 2, ph - 2);
      for (let k = 0; k < 6; k++) { g.strokeStyle = `rgba(70,40,15,${0.04 + rnd() * 0.06})`; g.lineWidth = 1 + rnd() * 2; const y = r * ph + rnd() * ph; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + pw / 3, y + rnd() * 6 - 3, x + (2 * pw) / 3, y + rnd() * 6 - 3, x + pw, y); g.stroke(); }
      x += pw; } }
  }, 0.55),
  baldosa: (col = '#e7e3dc') => canvasTex('baldosa' + col, 512, 512, (g, w, h) => {
    const n = 4, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = shade(col, 0.96 + rnd() * 0.06); g.fillRect(i * s, j * s, s, s); }
    g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
  }, 0.42),
  porcelanico: (col = '#cfcac2') => FLOORS.baldosa(col),
  exterior: (col = '#c9c3b8') => FLOORS.baldosa(col),
  moqueta: (col = '#9a9690') => canvasTex('moqueta' + col, 256, 256, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? 255 : 0},${rnd() > 0.5 ? 255 : 0},${rnd() > 0.5 ? 255 : 0},.04)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }, 1),
  hormigon: (col = '#b8b6b1') => canvasTex('hormigon' + col, 512, 512, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * 0.05})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, rnd() * 3, 0, 7); g.fill(); } }, 0.4)
};
function floorMaterial(spec, color) {
  const f = FLOORS[spec] || FLOORS.madera;
  return new THREE.MeshStandardMaterial({ map: f(color), roughness: spec === 'madera' ? 0.55 : 0.4 });
}
const MAT = {};
function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!MAT[key]) MAT[key] = new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...opts });
  return MAT[key];
}
const WALL = () => mat('#f3f1ec', { roughness: 0.92 });

/* Acabados con textura: piedra laja, ladrillo y panel de madera. `len` y `h` en metros fijan la repetición */
const FINISH_TEX = {
  piedra: () => canvasTex('fin-piedra', 512, 512, (g, w, h) => {
    g.fillStyle = '#4b4a44'; g.fillRect(0, 0, w, h);
    const pal = ['#5d6b66', '#7b7466', '#8a7a5c', '#4e5a5e', '#9a8f7a', '#6f6a5e', '#7f8a7e', '#a08a66'];
    let y = 0; while (y < h) { const rh = 14 + rnd() * 16; let x = -rnd() * 60; while (x < w) { const pw = 40 + rnd() * 110;
      g.fillStyle = pal[Math.floor(rnd() * pal.length)]; g.fillRect(x + 1, y + 1, pw - 2, rh - 2);
      g.fillStyle = `rgba(255,255,255,${rnd() * 0.08})`; g.fillRect(x + 1, y + 1, pw - 2, 2); x += pw; } y += rh; }
  }),
  laja: () => canvasTex('fin-laja2', 512, 512, (g, w, h) => {
    // Mampostería de laja irregular: celdas de Voronoi con junta clara
    g.fillStyle = '#cfc9bd'; g.fillRect(0, 0, w, h);
    const pal = ['#56534d', '#6e6a61', '#4a4f52', '#7a6f60', '#5f5a50', '#837b6c', '#6b5a48', '#8b8a82'];
    const pts = []; for (let i = 0; i < 70; i++) pts.push([rnd() * w, rnd() * h, pal[Math.floor(rnd() * pal.length)]]);
    const img = g.getImageData(0, 0, w, h), d = img.data;
    const col = pts.map((p) => { const c = new THREE.Color(p[2]); return [c.r * 255, c.g * 255, c.b * 255]; });
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let b1 = 1e9, b2 = 1e9, bi = 0;
      for (let i = 0; i < pts.length; i++) { let dx = Math.abs(x - pts[i][0]), dy = Math.abs(y - pts[i][1]); dx = Math.min(dx, w - dx); dy = Math.min(dy, h - dy); const dd = dx * dx + dy * dy; if (dd < b1) { b2 = b1; b1 = dd; bi = i; } else if (dd < b2) b2 = dd; }
      const k = (y * w + x) * 4; if (Math.sqrt(b2) - Math.sqrt(b1) < 3.2) continue;
      const v = 0.9 + ((x * 7 + y * 13) % 17) / 100; d[k] = col[bi][0] * v; d[k + 1] = col[bi][1] * v; d[k + 2] = col[bi][2] * v;
    }
    g.putImageData(img, 0, 0);
  }),
  ladrillo: () => canvasTex('fin-ladrillo', 512, 512, (g, w, h) => {
    g.fillStyle = '#cfc6b6'; g.fillRect(0, 0, w, h); const bh = 32, bw = 120;
    for (let r = 0; r * bh < h; r++) for (let x = (r % 2) * -bw / 2; x < w; x += bw) { g.fillStyle = shade('#efe6d4', 0.93 + rnd() * 0.1); g.fillRect(x + 3, r * bh + 3, bw - 6, bh - 6); }
  }),
  panel: () => canvasTex('fin-panel', 512, 512, (g, w, h) => {
    const pw = 64; for (let x = 0; x < w; x += pw) { g.fillStyle = shade('#8a5634', 0.85 + rnd() * 0.25); g.fillRect(x, 0, pw, h);
      for (let k = 0; k < 10; k++) { g.strokeStyle = `rgba(40,20,5,${0.06 + rnd() * 0.08})`; g.lineWidth = 1 + rnd() * 2; const xx = x + rnd() * pw; g.beginPath(); g.moveTo(xx, 0); g.bezierCurveTo(xx + 6, h / 3, xx - 6, (2 * h) / 3, xx, h); g.stroke(); }
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, 0, 3, h); }
  })
};
FINISH_TEX.listones = () => canvasTex('fin-listones', 512, 512, (g, w, h) => {
  g.fillStyle = '#2a2420'; g.fillRect(0, 0, w, h); const sw = 512 / 12;
  for (let x = 0; x < w; x += sw) { g.fillStyle = shade('#b48a5f', 0.9 + rnd() * 0.18); g.fillRect(x + 7, 0, sw - 14, h);
    for (let k = 0; k < 4; k++) { g.strokeStyle = `rgba(60,35,15,${0.08 + rnd() * 0.08})`; g.lineWidth = 1; const xx = x + 8 + rnd() * (sw - 16); g.beginPath(); g.moveTo(xx, 0); g.lineTo(xx + rnd() * 4 - 2, h); g.stroke(); } }
});
const FINISH_SIZE = { piedra: 0.9, laja: 1.4, ladrillo: 0.9, panel: 1.2, listones: 0.6 };
function finishMat(acabado, color, len = 1, h = 1) {
  if (!FINISH_TEX[acabado]) return mat(color || '#f3f1ec', { roughness: 0.9 });
  const t = FINISH_TEX[acabado]().clone(); t.needsUpdate = true; const sz = FINISH_SIZE[acabado];
  t.repeat.set(Math.max(0.2, len / sz), Math.max(0.2, h / sz));
  return new THREE.MeshStandardMaterial({ map: t, roughness: acabado === 'panel' ? 0.6 : 0.85 });
}
const GLASS = () => mat('#bcd6e6', { roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.28, depthWrite: false });

/* ============================================================
   Mobiliario (todas las medidas en metros, frente hacia +z)
   ============================================================ */
function box(w, h, d, m, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; return o;
}
function rbox(w, h, d, m, x = 0, y = 0, z = 0, r = 0.04) {
  const shape = new THREE.Shape(); const W = w / 2 - r, D = d / 2 - r;
  shape.moveTo(-W, -D - r); shape.lineTo(W, -D - r); shape.quadraticCurveTo(W + r, -D - r, W + r, -D); shape.lineTo(W + r, D); shape.quadraticCurveTo(W + r, D + r, W, D + r);
  shape.lineTo(-W, D + r); shape.quadraticCurveTo(-W - r, D + r, -W - r, D); shape.lineTo(-W - r, -D); shape.quadraticCurveTo(-W - r, -D - r, -W, -D - r);
  const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: true, bevelThickness: Math.min(r, h / 3), bevelSize: Math.min(r, h / 3) * 0.6, bevelSegments: 3, curveSegments: 6 });
  g.rotateX(-Math.PI / 2); g.translate(0, Math.min(r, h / 3), 0); g.scale(1, h / (h + 2 * Math.min(r, h / 3)), 1);
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o;
}
function cyl(rt, rb, h, m, x = 0, y = 0, z = 0, seg = 24) {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; return o;
}
const legs = (g, w, d, h, m, r = 0.02, inset = 0.05) => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(cyl(r, r, h, m, sx * (w / 2 - inset), 0, sz * (d / 2 - inset), 8)); };

const FURNITURE = {
  sofa: { tam: [2.2, 0.92, 0.82], color: '#8b9099', build(g, [w, d, h], c) {
    const m = mat(c, { roughness: 0.95 }), dark = mat(shade(c, 0.85), { roughness: 0.95 });
    g.add(rbox(w, 0.22, d, dark, 0, 0.08, 0, 0.05)); legs(g, w, d, 0.08, mat('#2b2b2b'), 0.02, 0.08);
    const n = Math.max(1, Math.round((w - 0.36) / 0.75)), cw = (w - 0.36) / n;
    for (let i = 0; i < n; i++) g.add(rbox(cw - 0.02, 0.16, d - 0.28, m, -w / 2 + 0.18 + cw * (i + 0.5), 0.3, 0.1, 0.06));
    g.add(rbox(w - 0.02, h - 0.3, 0.24, m, 0, 0.3, -d / 2 + 0.12, 0.08));
    for (const s of [-1, 1]) g.add(rbox(0.18, 0.36, d, m, s * (w / 2 - 0.09), 0.3, 0, 0.06));
    g.add(rbox(0.42, 0.38, 0.14, mat('#e2a54a', { roughness: 1 }), -w / 2 + 0.45, 0.42, -d / 2 + 0.33, 0.06));
  } },
  sillon: { tam: [0.85, 0.85, 0.8], color: '#a88f74', build: (g, t, c) => FURNITURE.sofa.build(g, t, c) },
  cama: { tam: [1.6, 2.05, 0.5], color: '#f4f2ee', build(g, [w, d, h], c) {
    const wood = mat('#a77c55', { roughness: 0.6 });
    g.add(box(w + 0.06, 0.28, d, wood, 0, 0, 0.02));
    g.add(rbox(w, 0.24, d - 0.08, mat('#fbfaf7', { roughness: 1 }), 0, 0.28, 0.04, 0.05));
    g.add(rbox(w + 0.04, 0.06, d * 0.62, mat(c === '#f4f2ee' ? '#7f8f84' : c, { roughness: 1 }), 0, 0.5, d * 0.19, 0.03));
    const np = w > 1.2 ? 2 : 1;
    for (let i = 0; i < np; i++) g.add(rbox(w / np - 0.12, 0.13, 0.38, mat('#ffffff', { roughness: 1 }), -w / 2 + (w / np) * (i + 0.5), 0.52, -d / 2 + 0.3, 0.06));
    g.add(rbox(w + 0.1, 1.0, 0.08, mat('#6d7b72', { roughness: 1 }), 0, 0.05, -d / 2 - 0.02, 0.03));
  } },
  mesita: { tam: [0.45, 0.4, 0.5], color: '#f1efe9', build(g, [w, d, h], c) {
    g.add(rbox(w, h, d, mat(c, { roughness: 0.5 }), 0, 0, 0, 0.015));
    g.add(cyl(0.06, 0.09, 0.05, mat('#c9b79c'), 0, h, 0)); g.add(cyl(0.012, 0.012, 0.22, mat('#c9b79c'), 0, h + 0.05, 0, 8));
    g.add(cyl(0.1, 0.13, 0.16, mat('#f6efe1', { emissive: '#ffdca0', emissiveIntensity: 0.35 }), 0, h + 0.25, 0));
  } },
  mesa: { tam: [1.6, 0.9, 0.75], color: '#b08358', build(g, [w, d, h], c) {
    g.add(rbox(w, 0.04, d, mat(c, { roughness: 0.45 }), 0, h - 0.04, 0, 0.02)); legs(g, w, d, h - 0.04, mat('#2b2f36', { roughness: 0.4 }), 0.022, 0.08);
  } },
  mesacentro: { tam: [1.1, 0.6, 0.4], color: '#b08358', build: (g, t, c) => FURNITURE.mesa.build(g, t, c) },
  escritorio: { tam: [1.4, 0.7, 0.75], color: '#d9c4a5', build(g, [w, d, h], c) {
    FURNITURE.mesa.build(g, [w, d, h], c);
    g.add(box(0.6, 0.36, 0.03, mat('#111', { roughness: 0.2 }), 0, h + 0.12, -d / 2 + 0.12)); g.add(box(0.05, 0.12, 0.05, mat('#333'), 0, h, -d / 2 + 0.12));
  } },
  silla: { tam: [0.45, 0.5, 0.85], color: '#3d3f44', build(g, [w, d, h], c) {
    const m = mat(c, { roughness: 0.6 }); g.add(rbox(w, 0.05, d, m, 0, 0.44, 0, 0.02)); g.add(rbox(w, h - 0.5, 0.04, m, 0, 0.5, -d / 2 + 0.03, 0.02));
    legs(g, w, d, 0.44, mat('#222'), 0.012, 0.04);
  } },
  sillaoficina: { tam: [0.6, 0.6, 1.1], color: '#222428', build(g, [w, d, h], c) {
    const m = mat(c, { roughness: 0.6 }); g.add(cyl(0.3, 0.3, 0.04, mat('#333'), 0, 0.04, 0, 5)); g.add(cyl(0.025, 0.025, 0.4, mat('#888', { metalness: 0.8, roughness: 0.3 }), 0, 0.06, 0, 8));
    g.add(rbox(0.5, 0.08, 0.5, m, 0, 0.46, 0, 0.04)); g.add(rbox(0.46, 0.55, 0.06, m, 0, 0.56, -0.24, 0.04));
  } },
  armario: { tam: [1.2, 0.6, 2.2], color: '#f1efe9', build(g, [w, d, h], c) {
    g.add(box(w, h, d, mat(c, { roughness: 0.45 })));
    const n = Math.max(2, Math.round(w / 0.5)); for (let i = 1; i < n; i++) g.add(box(0.006, h - 0.04, 0.01, mat(shade(c, 0.75)), -w / 2 + (w / n) * i, 0.02, d / 2));
    for (let i = 0; i < n; i++) g.add(box(0.015, 0.25, 0.02, mat('#9a9a9a', { metalness: 0.8 }), -w / 2 + (w / n) * (i + 0.5) + (i % 2 ? -0.06 : 0.06), h / 2 - 0.12, d / 2 + 0.01));
  } },
  estanteria: { tam: [0.8, 0.32, 1.8], color: '#d8c3a5', build(g, [w, d, h], c, f) {
    const m = mat(c, { roughness: 0.6 }); g.add(box(0.025, h, d, m, -w / 2 + 0.0125)); g.add(box(0.025, h, d, m, w / 2 - 0.0125));
    const n = Math.round(h / 0.38); for (let i = 0; i <= n; i++) g.add(box(w, 0.025, d, m, 0, (i * (h - 0.025)) / n));
    const cols = typeof f.libros === 'string' ? [f.libros, shade(f.libros, 0.94)] : ['#a33', '#2f5d8a', '#d9b44a', '#3a7d5c', '#ddd', '#5a4a6a'];
    if (f.libros !== false) for (let i = 0; i < n; i++) { let x = -w / 2 + 0.04; while (x < w / 2 - 0.1) { const bw = 0.025 + rnd() * 0.03, bh = 0.2 + rnd() * 0.1; if (rnd() > 0.2) g.add(box(bw, bh, d * 0.75, mat(cols[Math.floor(rnd() * cols.length)]), x + bw / 2, (i * (h - 0.025)) / n + 0.025)); x += bw + 0.004; } }
  } },
  muebletv: { tam: [1.8, 0.42, 0.48], color: '#b08358', build(g, [w, d, h], c) {
    g.add(rbox(w, h - 0.1, d, mat(c, { roughness: 0.5 }), 0, 0.1, 0, 0.01)); legs(g, w, d, 0.1, mat('#222'), 0.015, 0.06);
    g.add(box(1.2, 0.7, 0.04, mat('#0d0d0f', { roughness: 0.15 }), 0, h + 0.08, -d / 2 + 0.1)); g.add(box(0.3, 0.08, 0.15, mat('#222'), 0, h, -d / 2 + 0.1));
  } },
  tv: { tam: [1.2, 0.05, 0.7], color: '#0d0d0f', build(g, [w, d, h], c) { g.add(box(w, h, d, mat(c, { roughness: 0.15 }))); } },
  cocina: { tam: [2.4, 0.62, 0.9], color: '#26323f', build(g, [w, d, h], c, f) {
    const cab = f.acabado ? finishMat(f.acabado, null, w, h) : mat(c, { roughness: 0.45 }), top = mat(f.encimera || '#ece9e3', { roughness: 0.25 });
    g.add(box(w, h - 0.1, d - 0.02, cab, 0, 0.1, 0.01)); g.add(box(w, 0.1, d - 0.08, mat('#1b1b1b'), 0, 0, 0)); g.add(box(w + 0.02, 0.04, d + 0.02, top, 0, h - 0.04 + 0.04, 0));
    const n = Math.max(2, Math.round(w / 0.6)); if (!f.acabado) for (let i = 1; i < n; i++) g.add(box(0.006, h - 0.14, 0.01, mat(shade(c, 0.6)), -w / 2 + (w / n) * i, 0.12, d / 2));
    if (f.fregadero !== false) g.add(box(0.55, 0.02, 0.42, mat('#c0c4c8', { metalness: 0.9, roughness: 0.25 }), w * 0.18, h + 0.04, 0.02)); g.add(cyl(0.015, 0.015, f.fregadero === false ? 0.001 : 0.3, mat('#c0c4c8', { metalness: 0.9, roughness: 0.25 }), w * 0.18, h + 0.04, -d / 2 + 0.08, 8));
    if (f.placa !== false) g.add(box(0.6, 0.01, 0.5, mat('#111', { roughness: 0.1 }), -w * 0.22, h + 0.04, 0.02));
    if (f.altos !== false) { g.add(box(w, 0.7, 0.35, cab, 0, 1.5, -d / 2 + 0.175)); for (let i = 1; i < n; i++) g.add(box(0.006, 0.68, 0.01, mat(shade(c, 0.6)), -w / 2 + (w / n) * i, 1.51, -d / 2 + 0.355)); }
  } },
  isla: { tam: [1.8, 0.9, 0.92], color: '#26323f', build(g, t, c, f) { FURNITURE.cocina.build(g, t, c, { ...f, altos: false }); } },
  nevera: { tam: [0.7, 0.7, 1.9], color: '#c9ccd1', build(g, [w, d, h], c) {
    g.add(rbox(w, h, d, mat(c, { metalness: 0.6, roughness: 0.3 }), 0, 0, 0, 0.02)); g.add(box(w - 0.02, 0.006, 0.01, mat('#777'), 0, h * 0.62, d / 2 + 0.005));
    g.add(box(0.02, 0.4, 0.03, mat('#888', { metalness: 0.9 }), w / 2 - 0.08, h * 0.68, d / 2 + 0.015));
  } },
  inodoro: { tam: [0.38, 0.65, 0.78], color: '#ffffff', build(g, [w, d, h], c) {
    const m = mat(c, { roughness: 0.15 }); g.add(rbox(w, 0.4, d * 0.62, m, 0, 0, 0.08, 0.12)); g.add(rbox(w, 0.38, 0.18, m, 0, 0.4, -d / 2 + 0.09, 0.03));
  } },
  lavabo: { tam: [0.6, 0.46, 0.85], color: '#ffffff', build(g, [w, d, h], c) {
    g.add(box(w, h - 0.12, d, mat('#b08358', { roughness: 0.5 }), 0, 0, 0)); g.add(rbox(w, 0.12, d, mat(c, { roughness: 0.12 }), 0, h - 0.12, 0, 0.03));
    g.add(box(w * 0.9, 0.7, 0.02, mat('#dfe9ef', { metalness: 0.9, roughness: 0.05 }), 0, h + 0.35, -d / 2 + 0.01));
  } },
  ducha: { tam: [0.9, 0.9, 2.0], color: '#ffffff', build(g, [w, d, h], c) {
    g.add(box(w, 0.05, d, mat(c, { roughness: 0.2 }))); g.add(box(w, h - 0.05, 0.01, GLASS(), 0, 0.05, d / 2 - 0.005)); g.add(cyl(0.1, 0.1, 0.02, mat('#bbb', { metalness: 0.9 }), 0, h - 0.1, -d / 2 + 0.15));
  } },
  banera: { tam: [1.7, 0.75, 0.55], color: '#ffffff', build(g, [w, d, h], c) {
    const m = mat(c, { roughness: 0.15 }); g.add(rbox(w, h, d, m, 0, 0, 0, 0.05)); g.add(rbox(w - 0.14, 0.02, d - 0.14, mat('#cfe1ea', { roughness: 0.05 }), 0, h - 0.06, 0, 0.1));
  } },
  lavadora: { tam: [0.6, 0.6, 0.85], color: '#f4f4f4', build(g, [w, d, h], c) { g.add(rbox(w, h, d, mat(c, { roughness: 0.3 }), 0, 0, 0, 0.02)); const p = cyl(0.2, 0.2, 0.02, mat('#333', { roughness: 0.1 }), 0, 0, 0); p.rotation.x = Math.PI / 2; p.position.set(0, h * 0.45, d / 2); g.add(p); } },
  planta: { tam: [0.5, 0.5, 1.2], color: '#3f7d3a', build(g, [w, d, h], c) {
    g.add(cyl(w * 0.36, w * 0.28, h * 0.3, mat('#d9cfc2'), 0, 0, 0)); const lm = mat(c, { roughness: 0.8 });
    for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(w * (0.22 + rnd() * 0.14), 1), lm); s.position.set((rnd() - 0.5) * w * 0.6, h * (0.42 + rnd() * 0.5), (rnd() - 0.5) * w * 0.6); s.scale.y = 1.3; s.castShadow = true; g.add(s); }
  } },
  lampara: { tam: [0.4, 0.4, 1.6], color: '#f5efe3', build(g, [w, d, h], c) {
    g.add(cyl(0.14, 0.14, 0.02, mat('#222'), 0, 0, 0)); g.add(cyl(0.012, 0.012, h - 0.3, mat('#222'), 0, 0.02, 0, 8));
    g.add(cyl(w * 0.35, w / 2, 0.3, mat(c, { emissive: '#ffd9a0', emissiveIntensity: 0.5, side: THREE.DoubleSide }), 0, h - 0.3, 0));
  } },
  alfombra: { tam: [2.0, 1.4, 0.01], color: '#d8d0c4', build(g, [w, d], c) { const o = box(w, 0.012, d, mat(c, { roughness: 1 })); o.castShadow = false; g.add(o); } },
  cuadro: { tam: [0.9, 0.03, 0.6], color: '#e0b15a', build(g, [w, d, h], c) {
    g.add(box(w, h, d, mat('#2b2f36'))); const cv = canvasTex('art' + c, 256, 256, (x, W, H) => { x.fillStyle = '#f4efe6'; x.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) { x.fillStyle = shade(c, 0.6 + rnd() * 0.8); x.globalAlpha = 0.8; x.beginPath(); x.arc(rnd() * W, rnd() * H, 20 + rnd() * 70, 0, 7); x.fill(); } });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.06, h - 0.06), new THREE.MeshStandardMaterial({ map: cv, roughness: 0.8 })); p.position.set(0, h / 2, d / 2 + 0.001); g.add(p);
  } },
  pizarra: { tam: [1.8, 0.03, 1.1], color: '#ffffff', build(g, [w, d, h], c) { g.add(box(w, h, d, mat(c, { roughness: 0.2 }))); g.add(box(w + 0.04, 0.03, 0.06, mat('#aaa', { metalness: 0.7 }), 0, -0.01, 0.02)); } },
  radiador: { tam: [0.8, 0.08, 0.6], color: '#f4f4f4', build(g, [w, d, h], c) { const n = Math.round(w / 0.08); for (let i = 0; i < n; i++) g.add(box(0.06, h, d, mat(c, { roughness: 0.4 }), -w / 2 + 0.04 + i * (w / n))); } },
  caja: { tam: [0.6, 0.6, 0.6], color: '#cccccc', build(g, [w, d, h], c) { g.add(rbox(w, h, d, mat(c, { roughness: 0.6 }), 0, 0, 0, 0.01)); } }
};
Object.assign(FURNITURE, {
  escalera: { tam: [0.95, 3.4, 2.7], color: '#9b6a3f', build(g, [w, d, h], c, f) {
    // Escalera recta que sube hacia el fondo (-z); peldaños de madera sobre obra blanca y pasamanos de acero
    const n = Math.max(3, Math.round(h / 0.18)), rise = h / n, run = d / n, tread = mat(c, { roughness: 0.5 }), body = mat('#efede8', { roughness: 0.9 });
    const steel = mat('#c9ccd1', { metalness: 0.85, roughness: 0.25 });
    for (let i = 0; i < n; i++) {
      const z = d / 2 - run * (i + 0.5), y = rise * (i + 1);
      g.add(box(w, rise * 0.75, run, body, 0, y - rise, z)); g.add(box(w + 0.02, 0.04, run + 0.03, tread, 0, y - 0.04, z));
    }
    const side = f.pasamanos === 'izquierda' ? -1 : 1, x = (side * w) / 2 - side * 0.04;
    const len = Math.hypot(d, h), rail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, len, 10), steel);
    rail.position.set(x, h / 2 + 0.9, 0); rail.rotation.x = -Math.atan2(d, h); rail.castShadow = true; g.add(rail);
    for (let i = 0; i < n; i += 3) { const z = d / 2 - run * (i + 0.5), y = rise * (i + 1); g.add(cyl(0.015, 0.015, 0.9, steel, x, y, z, 8)); }
  } },
  campana: { tam: [0.9, 0.6, 0.75], color: '#b9bec4', build(g, [w, d, h], c, f) {
    const steel = mat(c, { metalness: 0.85, roughness: 0.25 }), H = f.techo || 2.6, y0 = H - h - 0.5;
    g.add(box(w, 0.06, d, steel, 0, y0)); const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, w * 0.55, 0.22, 4, 1), steel); sk.rotation.y = Math.PI / 4; sk.position.y = y0 + 0.17; sk.scale.z = d / w; g.add(sk);
    g.add(box(0.28, H - y0 - 0.28, 0.24, steel, 0, y0 + 0.28));
  } },
  barra: { tam: [1.8, 0.55, 1.05], color: '#8a6a45', build(g, [w, d, h], c, f) {
    g.add(box(w, h - 0.06, d - 0.12, finishMat(f.acabado || 'ladrillo', null, w, h), 0, 0, -0.03));
    g.add(box(w + 0.1, 0.07, d, mat(c, { roughness: 0.55 }), 0, h - 0.07));
  } },
  banco: { tam: [2.0, 0.55, 0.45], color: '#f1efe9', build(g, [w, d, h], c) { g.add(box(w, 0.08, d, mat(c, { roughness: 0.8 }), 0, h - 0.08)); g.add(box(w - 0.1, h - 0.08, d - 0.12, mat(shade(c, 0.9), { roughness: 0.9 }), 0, 0, -0.04)); } },
  arcon: { tam: [1.0, 0.6, 0.85], color: '#f4f4f2', build(g, [w, d, h], c) { g.add(rbox(w, h, d, mat(c, { roughness: 0.35 }), 0, 0, 0, 0.02)); g.add(box(w + 0.01, 0.01, d + 0.01, mat('#9a9a9a'), 0, h - 0.08)); } },
  viga: { tam: [4.0, 0.14, 0.16], color: '#a8743f', build(g, [w, d, h], c) { g.add(box(w, h, d, mat(c, { roughness: 0.7 }))); } },
  columnahorno: { tam: [0.62, 0.6, 2.2], color: '#ece4cf', build(g, [w, d, h], c) {
    g.add(box(w, h, d, mat(c, { roughness: 0.45 }))); const st = mat('#c3c7cc', { metalness: 0.85, roughness: 0.25 }), gl = mat('#111', { roughness: 0.1 });
    g.add(box(w - 0.06, 0.58, 0.02, st, 0, 0.85, d / 2)); g.add(box(w - 0.16, 0.36, 0.02, gl, 0, 0.95, d / 2 + 0.006));
    g.add(box(w - 0.06, 0.38, 0.02, st, 0, 1.5, d / 2)); g.add(box(w - 0.24, 0.26, 0.02, gl, -0.04, 1.56, d / 2 + 0.006));
  } },
  papasan: { tam: [1.0, 1.0, 0.8], color: '#f1ead9', build(g, [w, d, h], c) {
    const rat = mat('#b8874f', { roughness: 0.8 }); g.add(cyl(0.3, 0.38, 0.32, rat, 0, 0, 0)); const bowl = new THREE.Mesh(new THREE.SphereGeometry(w / 2, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#c99a5e', { roughness: 0.8, side: THREE.DoubleSide }));
    bowl.position.y = h; bowl.rotation.x = -0.35; bowl.castShadow = true; g.add(bowl);
    const cu = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.45, w * 0.42, 0.14, 24), mat(c, { roughness: 1 })); cu.position.y = h - 0.16; cu.rotation.x = -0.35; cu.castShadow = true; g.add(cu);
  } }
});
Object.assign(FURNITURE, {
  rotulo: { tam: [2.0, 0.05, 1.2], color: '#b48a5f', build(g, [w, d, h], c, f) {
    // Rótulo retroiluminado: panel (de listones o liso), tira LED perimetral y texto en una o varias líneas
    if (f.panel !== false) g.add(box(w, h, d, f.listones === false ? mat(c, { roughness: 0.6 }) : finishMat('listones', null, w, h)));
    if (f.led !== false) { const led = new THREE.MeshBasicMaterial({ color: '#fff3d6' }); for (const [sx, sy, px, py] of [[w + 0.04, 0.02, 0, h], [w + 0.04, 0.02, 0, -0.02], [0.02, h + 0.04, -w / 2 - 0.02, -0.02], [0.02, h + 0.04, w / 2 + 0.02, -0.02]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, 0.01), led); m.position.set(px, py + sy / 2, -d / 2 + 0.005); g.add(m); } }
    const lines = f.lineas || [[[f.texto || '', f.colorTexto || '#ffffff']]], W2 = 1024, H2 = Math.round((1024 * h) / w);
    const tx = canvasTex('rot' + JSON.stringify(lines) + w + h, W2, H2, (x, cw, ch) => {
      x.clearRect(0, 0, cw, ch); const lh = ch / (lines.length + 1);
      lines.forEach((parts, i) => {
        const size = Math.round(lh * (i === 0 ? 0.95 : 0.45) * (f.escalaTexto || 1)); x.font = `800 ${size}px Inter, Arial, sans-serif`; x.textBaseline = 'middle';
        const total = parts.reduce((t, [txt]) => t + x.measureText(txt).width, 0); let px = (cw - total) / 2;
        for (const [txt, col] of parts) { x.fillStyle = col; x.shadowColor = col; x.shadowBlur = size * 0.25; x.fillText(txt, px, lh * (i + 1) + (i ? lh * 0.15 : 0)); px += x.measureText(txt).width; }
      });
    });
    tx.repeat.set(1, 1); tx.wrapS = tx.wrapT = THREE.ClampToEdgeWrapping;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false })); p.position.set(0, h / 2, d / 2 + 0.004); g.add(p);
  } },
  tiraled: { tam: [3.0, 0.02, 0.02], color: '#fff1d0', build(g, [w, d, h], c) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: c })); m.position.y = h / 2; g.add(m); } },
  plafon: { tam: [0.6, 0.6, 0.03], color: '#ffffff', build(g, [w, d, h]) {
    const tx = canvasTex('plafon', 128, 128, (x, cw, ch) => { x.fillStyle = '#d9dde2'; x.fillRect(0, 0, cw, ch); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = '#ffffff'; x.fillRect(8 + i * 30, 8 + j * 30, 22, 22); } });
    tx.repeat.set(1, 1); const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ map: tx })); m.position.y = h / 2; g.add(m);
  } },
  extintor: { tam: [0.18, 0.18, 0.55], color: '#c8102e', build(g, [w, d, h], c) { g.add(cyl(w / 2.4, w / 2.4, h, mat(c, { roughness: 0.3 }), 0, 0, 0)); g.add(cyl(0.025, 0.03, 0.08, mat('#222'), 0, h, 0, 10)); g.add(box(0.03, h * 0.7, 0.03, mat('#111'), w / 2.2, 0.05, 0)); } },
  papelera: { tam: [0.28, 0.28, 0.32], color: '#2f5fb0', build(g, [w, d, h], c) { g.add(cyl(w / 2, w / 2.4, h, mat(c, { roughness: 0.5 }), 0, 0, 0)); } },
  mesadireccion: { tam: [1.8, 0.85, 0.75], color: '#c28a4c', build(g, [w, d, h], c) {
    const top = mat(c, { roughness: 0.45 }), leg = mat('#8c9096', { metalness: 0.6, roughness: 0.35 });
    g.add(rbox(w - 0.45, 0.04, d, top, -0.22, h - 0.04, 0, 0.02));
    const ext = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.04, 48, 1, false, 0, Math.PI), top); ext.position.set(w / 2 - 0.45, h - 0.02, 0.0); ext.rotation.y = 0; ext.scale.z = (d / 1.24) * 1.15; ext.castShadow = ext.receiveShadow = true; g.add(ext);
    g.add(box(0.04, h - 0.04, d - 0.1, leg, -w / 2 + 0.12, 0, 0)); g.add(box(0.04, h - 0.04, 0.5, leg, w / 2, 0, 0)); g.add(box(w - 0.6, 0.42, 0.02, top, -0.1, 0.25, -d / 2 + 0.06));
  } },
  sillondireccion: { tam: [0.65, 0.65, 1.15], color: '#141414', build(g, [w, d, h], c) {
    const m = mat(c, { roughness: 0.35 }); g.add(cyl(0.32, 0.32, 0.04, mat('#2a2a2a'), 0, 0.04, 0, 5)); g.add(cyl(0.03, 0.03, 0.38, mat('#888', { metalness: 0.8, roughness: 0.3 }), 0, 0.06, 0, 8));
    g.add(rbox(0.56, 0.12, 0.55, m, 0, 0.44, 0.02, 0.06)); g.add(rbox(0.54, 0.62, 0.14, m, 0, 0.55, -0.24, 0.07)); for (const sx of [-1, 1]) g.add(rbox(0.07, 0.06, 0.38, m, sx * 0.3, 0.68, 0.02, 0.03));
  } }
});
FURNITURE['sofá'] = FURNITURE.sofa; FURNITURE['sillón'] = FURNITURE.sillon; FURNITURE['bañera'] = FURNITURE.banera; FURNITURE['lámpara'] = FURNITURE.lampara;

let CEILING_H = 2.6;
function buildFurniture(f) {
  const def = FURNITURE[f.tipo] || FURNITURE.caja;
  if (f.tipo === 'campana' && f.techo == null) f = { ...f, techo: CEILING_H };
  const t = f.tam || def.tam;
  const g = new THREE.Group();
  def.build(g, t, f.color || def.color, f);
  g.position.set(f.pos[0], f.y || 0, f.pos[1]);
  g.rotation.y = -THREE.MathUtils.degToRad(f.rot || 0);
  return g;
}

/* ============================================================
   Construcción de la vivienda
   ============================================================ */
function buildHome(cfg) {
  seed = 7;
  const H = cfg.alturaTecho || 2.6, T = cfg.grosorMuro || 0.12; CEILING_H = H;
  const home = new THREE.Group(), ceilings = new THREE.Group(), floors = [];
  const rooms = cfg.estancias;

  // Suelos, forjado y techos
  for (const r of rooms) {
    const sh = new THREE.Shape(r.poligono.map(([x, z]) => new THREE.Vector2(x, -z)));
    const fg = new THREE.ShapeGeometry(sh); fg.rotateX(-Math.PI / 2);
    const floor = new THREE.Mesh(fg, floorMaterial(r.suelo || (r.exterior ? 'exterior' : 'madera'), r.colorSuelo)); floor.position.y = 0.002; floor.receiveShadow = true; floor.userData.room = r;
    home.add(floor); floors.push(floor);
    const slab = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.25, bevelEnabled: false }), mat('#eeece7', { roughness: 0.9 }));
    slab.geometry.rotateX(-Math.PI / 2); slab.position.y = -0.25; slab.receiveShadow = true; home.add(slab);
    if (!r.exterior) { const cg = new THREE.ShapeGeometry(sh); cg.rotateX(-Math.PI / 2);
      const ceilMat = cfg.techo === 'reticula' ? new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.95, map: canvasTex('techo60', 256, 256, (g2, w2, h2) => { g2.fillStyle = '#f4f4f2'; g2.fillRect(0, 0, w2, h2); g2.fillStyle = '#c9ccd0'; g2.fillRect(0, 0, w2, 5); g2.fillRect(0, 0, 5, h2); for (let i = 0; i < 900; i++) { g2.fillStyle = `rgba(0,0,0,${rnd() * 0.05})`; g2.fillRect(rnd() * w2, rnd() * h2, 2, 2); } }, 1 / 0.6) }) : mat('#fbfaf7', { roughness: 1, side: THREE.DoubleSide });
      const ceil = new THREE.Mesh(cg, ceilMat); ceil.position.y = H; ceilings.add(ceil); }
  }

  // Muros, huecos, carpintería y barandillas
  const lines = buildWallLines(rooms);
  assignOpenings(lines, cfg.huecos);
  const wallMat = WALL(), frameMat = mat(cfg.colorCarpinteria || '#3a3d42', { roughness: 0.4, metalness: 0.3 }), doorMat = mat(cfg.colorPuertas || '#f2efe8', { roughness: 0.5 });
  const placeAlong = (L, t0, t1, y0, y1, thick, m, offN = 0) => {
    const len = t1 - t0; if (len <= 0.005 || y1 - y0 <= 0.005) return null;
    const o = new THREE.Mesh(new THREE.BoxGeometry(len, y1 - y0, thick), m);
    const tm = (t0 + t1) / 2; o.position.set(L.d[0] * tm + L.n[0] * (L.c + offN), (y0 + y1) / 2, L.d[1] * tm + L.n[1] * (L.c + offN));
    o.rotation.y = -Math.atan2(L.d[1], L.d[0]); o.castShadow = o.receiveShadow = true; home.add(o); return o;
  };
  for (const L of lines) {
    const hs = L.huecos.map((x) => ({ ...hueco(x), H }));
    for (const [a0, b0] of L.interior) {
      const a = a0 - T / 2, b = b0 + T / 2;
      const cuts = hs.filter((h) => h.t > a && h.t < b).map((h) => [h.t - h.ancho / 2, h.t + h.ancho / 2, h]).sort((x, y) => x[0] - y[0]);
      // Puertas dentro de una mampara: la mampara deja el hueco y no se levanta muro encima
      const mamp = cuts.filter((c) => c[2].tipo === 'mampara');
      const inM = (c) => c[2].tipo !== 'mampara' && mamp.some((m) => c[0] >= m[0] - 0.01 && c[1] <= m[1] + 0.01);
      for (const m of mamp) m[2]._doors = cuts.filter((d) => inM(d) && d[0] >= m[0] - 0.01 && d[1] <= m[1] + 0.01).map((d) => [d[0], d[1]]);
      let cur = a;
      for (const [s, e, h] of cuts) {
        const inside = inM([s, e, h]);
        if (!inside) {
          placeAlong(L, cur, s, 0, H, T, wallMat);
          placeAlong(L, s, e, 0, h.alfeizar, T, wallMat);
          placeAlong(L, s, e, h.alfeizar + h.alto, H, T, wallMat);
        }
        buildJoinery(L, s, e, h, T, placeAlong, frameMat, doorMat, home);
        if (!inside) cur = Math.max(cur, e);
      }
      placeAlong(L, cur, b, 0, H, T, wallMat);
    }
    for (const [a, b] of L.exterior) { // barandilla de vidrio
      placeAlong(L, a, b, 0, 1.0, 0.02, GLASS());
      placeAlong(L, a, b, 1.0, 1.04, 0.05, frameMat);
      const cuts = hs.filter((h) => h.t > a && h.t < b);
      for (const h of cuts) buildJoinery(L, h.t - h.ancho / 2, h.t + h.ancho / 2, h, 0.05, placeAlong, frameMat, doorMat, home);
    }
  }

  // Revestimientos: pintura o acabado sobre una cara de muro, del lado de la estancia indicada
  for (const rv of cfg.revestimientos || []) {
    const [p, q] = [rv.de, rv.a], len = Math.hypot(q[0] - p[0], q[1] - p[1]); if (len < 0.05) continue;
    const dd = [(q[0] - p[0]) / len, (q[1] - p[1]) / len];
    const L = lines.find((l) => Math.abs(l.d[0] * dd[0] + l.d[1] * dd[1]) > 0.999 && Math.abs(l.n[0] * p[0] + l.n[1] * p[1] - l.c) < 0.08);
    const room = rooms.find((r) => r.id === rv.estancia); if (!L || !room) continue;
    const [cx, cz] = centroid(room.poligono), sideS = Math.sign(L.n[0] * cx + L.n[1] * cz - L.c) || 1, off = sideS * (T / 2 + 0.006);
    const t0 = Math.min(L.d[0] * p[0] + L.d[1] * p[1], L.d[0] * q[0] + L.d[1] * q[1]), t1 = Math.max(L.d[0] * p[0] + L.d[1] * p[1], L.d[0] * q[0] + L.d[1] * q[1]);
    const y0 = rv.desde || 0, y1 = rv.hasta || H;
    const m = (a, b, ya, yb) => { if (b - a > 0.01 && yb - ya > 0.01) placeAlong(L, a, b, ya, yb, 0.012, finishMat(rv.acabado, rv.color, b - a, yb - ya), off); };
    const cuts = L.huecos.map(hueco).map((h) => [h.t - h.ancho / 2, h.t + h.ancho / 2, h]).filter(([a, b]) => b > t0 && a < t1).sort((a, b) => a[0] - b[0]);
    let cur = t0;
    for (const [a, b, h] of cuts) { m(cur, Math.max(cur, a), y0, y1); m(Math.max(a, t0), Math.min(b, t1), y0, Math.min(y1, h.alfeizar)); m(Math.max(a, t0), Math.min(b, t1), Math.max(y0, h.alfeizar + h.alto), y1); cur = Math.max(cur, Math.min(b, t1)); }
    m(cur, t1, y0, y1);
  }

  // Muebles
  for (const f of cfg.muebles || []) (f.tipo === 'plafon' ? ceilings : home).add(buildFurniture(f.tipo === 'plafon' && f.y == null ? { ...f, y: H - 0.035 } : f));

  ceilings.visible = false; home.add(ceilings);
  return { home, ceilings, floors, lines, H };
}

function buildJoinery(L, s, e, h, T, placeAlong, frameMat, doorMat, home) {
  const y0 = h.alfeizar, y1 = h.alfeizar + h.alto, f = 0.05;
  if (h.tipo === 'mampara') {
    // Mampara de aluminio y vidrio: zócalo opcional, travesaño a la altura de puerta, banda esmerilada y montantes cada ~1 m
    const Hh = h.H || 2.6, fm = mat(h.colorPerfil || '#eef0ef', { roughness: 0.35, metalness: 0.35 }), th = 0.06, z = h.zocalo || 0, tr = h.dintel ?? 2.1;
    const frost = mat('#f4f6f7', { roughness: 0.6, transparent: true, opacity: 0.72 });
    const glass = (a, b, ya, yb) => { const g = placeAlong(L, a, b, ya, yb, 0.012, GLASS()); if (g) g.castShadow = false; };
    const gaps = (h._doors || []).slice().sort((p, q) => p[0] - q[0]), spans = []; let c = s;
    for (const [ds, de] of gaps) { if (ds > c) spans.push([c, ds]); c = Math.max(c, de); } if (e > c) spans.push([c, e]);
    placeAlong(L, s, e, Hh - 0.04, Hh, th, fm); placeAlong(L, s, e, tr - 0.03, tr + 0.03, th, fm); glass(s, e, tr + 0.03, Hh - 0.04);
    const nU = Math.max(1, Math.round((e - s) / 1.0)); for (let i = 0; i <= nU; i++) { const x = s + ((e - s) * i) / nU; placeAlong(L, x - 0.025, x + 0.025, tr, Hh, th, fm); }
    for (const [a, b] of spans) {
      placeAlong(L, a, b, 0, 0.07, th, fm);
      if (z > 0) { placeAlong(L, a, b, 0.07, z, 0.04, mat('#f5f5f3', { roughness: 0.5 })); placeAlong(L, a, b, z - 0.02, z + 0.02, th, fm); }
      glass(a, b, Math.max(z + 0.02, 0.07), tr - 0.03);
      if (h.esmerilado) placeAlong(L, a, b, h.esmerilado[0], h.esmerilado[1], 0.016, frost);
      const n = Math.max(1, Math.round((b - a) / 1.0)); for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n; placeAlong(L, x - 0.025, x + 0.025, 0, tr, th, fm); }
    }
  } else if (h.tipo === 'ventana' || h.tipo === 'balconera') {
    placeAlong(L, s, e, y0, y0 + f, T * 0.6, frameMat); placeAlong(L, s, e, y1 - f, y1, T * 0.6, frameMat);
    placeAlong(L, s, s + f, y0, y1, T * 0.6, frameMat); placeAlong(L, e - f, e, y0, y1, T * 0.6, frameMat);
    const leaves = h.hojas || (e - s > 1.3 ? 2 : 1);
    for (let i = 1; i < leaves; i++) { const m = s + ((e - s) * i) / leaves; placeAlong(L, m - f / 2, m + f / 2, y0, y1, T * 0.6, frameMat); }
    const g = placeAlong(L, s + f, e - f, y0 + f, y1 - f, 0.012, GLASS()); if (g) g.castShadow = false;
    if (h.tipo === 'ventana') placeAlong(L, s - 0.03, e + 0.03, y0 - 0.03, y0, T + 0.06, mat('#e9e6df', { roughness: 0.5 }));
  } else if (h.tipo === 'puerta' || h.tipo === 'entrada') {
    if (h.color) doorMat = mat(h.color, { roughness: 0.5 });
    for (const [a, b] of [[s - 0.06, s], [e, e + 0.06]]) placeAlong(L, a, b, 0, y1 + 0.06, T + 0.03, doorMat);
    placeAlong(L, s - 0.06, e + 0.06, y1, y1 + 0.06, T + 0.03, doorMat);
    // Hoja abierta 80° hacia el lado indicado
    const side = h.abre === 'fuera' ? -1 : 1, w = e - s, ang = h.cerrada ? 0 : THREE.MathUtils.degToRad(80);
    const leafMat = h.vidrio ? mat('#dfe8ee', { roughness: 0.1, transparent: true, opacity: 0.45 }) : h.tipo === 'entrada' ? mat('#6b4f3a', { roughness: 0.5 }) : doorMat;
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(w - 0.01, y1 - 0.01, 0.04), leafMat);
    const right = h.bisagra === 'derecha';
    leaf.castShadow = true; leaf.geometry.translate(((right ? -1 : 1) * (w - 0.01)) / 2, (y1 - 0.01) / 2, 0);
    // Pivote en la bisagra: eje x local = dirección del muro, eje z local = normal del muro
    const pivot = new THREE.Group(), hinge = right ? e : s;
    const offT = h.cerrada ? 0 : (side * T) / 2;
    pivot.position.set(L.d[0] * hinge + L.n[0] * (L.c + offT), 0, L.d[1] * hinge + L.n[1] * (L.c + offT));
    pivot.rotation.y = -Math.atan2(L.d[1], L.d[0]);
    leaf.rotation.y = (right ? 1 : -1) * side * ang;
    pivot.add(leaf); home.add(pivot);
  }
}

/* ============================================================
   Entorno
   ============================================================ */
function buildSurroundings(bounds, scene) {
  const size = Math.max(bounds.max.x - bounds.min.x, bounds.max.z - bounds.min.z);
  const cx = (bounds.min.x + bounds.max.x) / 2, cz = (bounds.min.z + bounds.max.z) / 2;
  const ground = new THREE.Mesh(new THREE.CircleGeometry(size * 4, 64), mat('#dfe2dc', { roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(cx, -0.26, cz); ground.receiveShadow = true; scene.add(ground);
  seed = 3; const leaf = mat('#7fae5c', { roughness: 0.9 }), trunk = mat('#7a5a3e');
  for (let i = 0; i < 9; i++) {
    const a = rnd() * Math.PI * 2, r = size * (0.85 + rnd() * 0.7), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, s = 0.8 + rnd() * 0.7;
    const t = cyl(0.08 * s, 0.11 * s, 1.4 * s, trunk, x, -0.26, z, 8); scene.add(t);
    const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1 * s, 1), leaf); c.position.set(x, 1.9 * s, z); c.castShadow = true; scene.add(c);
  }
}

/* ============================================================
   Plano 2D exacto (a partir de los mismos datos)
   ============================================================ */
function drawPlan2D(cfg, lines, scale = 2) {
  const rooms = cfg.estancias, T = cfg.grosorMuro || 0.12;
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const r of rooms) for (const [x, z] of r.poligono) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const ppm = 70 * scale, pad = 60 * scale, foot = 70 * scale;
  const W = Math.ceil((x1 - x0) * ppm + pad * 2), Hh = Math.ceil((z1 - z0) * ppm + pad * 2 + foot);
  const c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d');
  const X = (x) => pad + (x - x0) * ppm, Z = (z) => pad + (z - z0) * ppm;
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, Hh);
  const fills = { madera: '#f3e7d6', baldosa: '#eef0f1', porcelanico: '#eceae6', exterior: '#eef1ea', moqueta: '#ecebe8', hormigon: '#ecebe9' };
  for (const r of rooms) {
    g.beginPath(); r.poligono.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.closePath();
    g.fillStyle = fills[r.suelo || (r.exterior ? 'exterior' : 'madera')] || '#f2f0ec'; g.fill();
  }
  // Muebles (huella)
  g.lineWidth = 1.2 * scale; g.strokeStyle = '#9aa1ab'; g.fillStyle = 'rgba(255,255,255,.7)';
  for (const f of cfg.muebles || []) {
    const def = FURNITURE[f.tipo] || FURNITURE.caja; const [w, d] = f.tam || def.tam;
    if (['cuadro', 'tv', 'pizarra', 'alfombra', 'lampara', 'lámpara', 'campana', 'viga', 'rotulo', 'tiraled', 'plafon', 'extintor'].includes(f.tipo) || (f.y || 0) > 1) continue;
    g.save(); g.translate(X(f.pos[0]), Z(f.pos[1])); g.rotate(THREE.MathUtils.degToRad(f.rot || 0));
    g.beginPath(); g.roundRect(-(w * ppm) / 2, -(d * ppm) / 2, w * ppm, d * ppm, 4 * scale); g.fill(); g.stroke();
    if (f.tipo === 'cama') { g.beginPath(); g.moveTo(-(w * ppm) / 2, -(d * ppm) / 2 + 0.4 * ppm); g.lineTo((w * ppm) / 2, -(d * ppm) / 2 + 0.4 * ppm); g.stroke(); }
    g.restore();
  }
  // Muros
  g.fillStyle = '#1d2330';
  const seg = (L, t0, t1, th, color) => {
    const p = (t, o) => [X(L.d[0] * t + L.n[0] * (L.c + o)), Z(L.d[1] * t + L.n[1] * (L.c + o))];
    const a = p(t0, -th / 2), b = p(t1, -th / 2), cc = p(t1, th / 2), d = p(t0, th / 2);
    g.fillStyle = color; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...cc); g.lineTo(...d); g.closePath(); g.fill();
  };
  for (const L of lines) {
    const hs = L.huecos.map(hueco);
    for (const [a0, b0] of L.interior) {
      const a = a0 - T / 2, b = b0 + T / 2; let cur = a;
      const cuts = hs.filter((h) => h.t > a && h.t < b).sort((x, y) => x.t - y.t);
      for (const h of cuts) {
        const s = h.t - h.ancho / 2, e = h.t + h.ancho / 2;
        seg(L, cur, s, T, '#1d2330'); cur = Math.max(cur, e);
        if (h.tipo === 'mampara') { seg(L, s, e, 0.07, '#ffffff'); seg(L, s, e, 0.03, '#5b8fb9'); continue; }
        if (h.tipo === 'ventana' || h.tipo === 'balconera') { seg(L, s, e, T, '#ffffff'); seg(L, s, e, 0.025, '#5b8fb9'); seg(L, s, e, T, 'rgba(91,143,185,.18)'); }
        if ((h.tipo === 'puerta' || h.tipo === 'entrada') && h.cerrada) seg(L, s, e, 0.04, '#1d2330');
        else if (h.tipo === 'puerta' || h.tipo === 'entrada') {
          const side = h.abre === 'fuera' ? -1 : 1, hinge = h.bisagra === 'derecha' ? e : s, far = h.bisagra === 'derecha' ? s : e;
          const hp = [X(L.d[0] * hinge + L.n[0] * (L.c + (side * T) / 2)), Z(L.d[1] * hinge + L.n[1] * (L.c + (side * T) / 2))];
          const fp = [X(L.d[0] * far + L.n[0] * (L.c + (side * T) / 2)), Z(L.d[1] * far + L.n[1] * (L.c + (side * T) / 2))];
          const op = [hp[0] + L.n[0] * side * h.ancho * ppm, hp[1] + L.n[1] * side * h.ancho * ppm];
          g.strokeStyle = '#8a93a0'; g.lineWidth = 1.2 * scale; g.setLineDash([4 * scale, 3 * scale]);
          const a1 = Math.atan2(fp[1] - hp[1], fp[0] - hp[0]), a2 = Math.atan2(op[1] - hp[1], op[0] - hp[0]);
          let diff = a2 - a1; while (diff > Math.PI) diff -= 2 * Math.PI; while (diff < -Math.PI) diff += 2 * Math.PI;
          g.beginPath(); g.arc(hp[0], hp[1], h.ancho * ppm, a1, a2, diff < 0); g.stroke(); g.setLineDash([]);
          g.strokeStyle = '#1d2330'; g.lineWidth = 2 * scale; g.beginPath(); g.moveTo(...hp); g.lineTo(...op); g.stroke();
        }
      }
      seg(L, cur, b, T, '#1d2330');
    }
    for (const [a, b] of L.exterior) seg(L, a, b, 0.04, '#5b8fb9');
  }
  // Etiquetas
  let total = 0;
  for (const r of rooms) {
    const A = area(r.poligono); if (!r.exterior) total += A;
    const [cx, cz] = r.etiqueta || centroid(r.poligono);
    g.textAlign = 'center'; g.fillStyle = '#0F2554'; g.font = `700 ${13 * scale}px Inter, Arial, sans-serif`;
    g.fillText((r.nombre || '').toUpperCase(), X(cx), Z(cz) - 2 * scale);
    g.fillStyle = '#6B7280'; g.font = `500 ${11.5 * scale}px Inter, Arial, sans-serif`;
    g.fillText(`${A.toFixed(1).replace('.', ',')} m²`, X(cx), Z(cz) + 14 * scale);
  }
  // Pie: escala, superficie, norte
  const fy = Hh - foot + 22 * scale;
  g.fillStyle = '#0F2554'; g.fillRect(pad, fy, ppm, 6 * scale); g.fillStyle = '#E8A020'; g.fillRect(pad + ppm, fy, ppm, 6 * scale);
  g.fillStyle = '#0F2554'; g.font = `600 ${11 * scale}px Inter, Arial, sans-serif`; g.textAlign = 'left';
  g.fillText('0', pad - 3 * scale, fy + 22 * scale); g.fillText('1 m', pad + ppm - 10 * scale, fy + 22 * scale); g.fillText('2 m', pad + 2 * ppm - 10 * scale, fy + 22 * scale);
  g.textAlign = 'right'; g.font = `700 ${15 * scale}px Inter, Arial, sans-serif`;
  g.fillText(`Superficie útil interior: ${total.toFixed(1).replace('.', ',')} m²`, W - pad, fy + 8 * scale);
  g.font = `500 ${10.5 * scale}px Inter, Arial, sans-serif`; g.fillStyle = '#6B7280';
  g.fillText(cfg.titulo || '', W - pad, fy + 26 * scale);
  if (cfg.norte != null) {
    g.save(); g.translate(W - pad, pad - 22 * scale); g.rotate(THREE.MathUtils.degToRad(cfg.norte)); g.fillStyle = '#0F2554';
    g.beginPath(); g.moveTo(0, -14 * scale); g.lineTo(7 * scale, 8 * scale); g.lineTo(0, 3 * scale); g.lineTo(-7 * scale, 8 * scale); g.closePath(); g.fill();
    g.font = `700 ${10 * scale}px Inter`; g.textAlign = 'center'; g.fillText('N', 0, -18 * scale); g.restore();
  }
  return { canvas: c, total };
}

/* ============================================================
   Visor
   ============================================================ */
let cfg, renderer, scene, camera, orbit, built, bounds, center, radius, labels = [], mode = 'maqueta';
const walk = { yaw: 0, pitch: 0, pos: new THREE.Vector3(), target: null, keys: {}, tour: null };

// Guardar archivos: función de descargas de la plataforma si existe; si no, enlace de descarga normal
let platformDownloads = null;
if (window.claude && typeof window.claude.use === 'function') window.claude.use('downloads').then((d) => { platformDownloads = d; }).catch(() => {});
async function saveBlob(blob, name) {
  if (platformDownloads) { try { await platformDownloads.save({ filename: name, data: blob }); toast('Guardado'); } catch (e) { if (e && e.code !== 'declined') toast('No se pudo guardar el archivo aquí'); } return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); toast('Descargado');
}
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2400); }

async function init() {
  try {
    const res = await fetch(`propiedades/${slug}/maqueta.json`, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`No se encontró la maqueta «${slug}»`);
    cfg = await res.json();
  } catch (e) { $('loaderText').textContent = e.message; return; }

  $('propTitle').textContent = cfg.titulo || 'Maqueta 3D'; $('propAddress').textContent = cfg.direccion || ''; $('propPrice').textContent = cfg.precio || '';
  document.title = `${cfg.titulo || 'Maqueta 3D'} | Maqueta 3D`;

  renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  $('stage').appendChild(renderer.domElement);

  scene = new THREE.Scene(); scene.background = new THREE.Color('#e9edf0'); scene.fog = new THREE.Fog('#e9edf0', 30, 90);
  const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;

  built = buildHome(cfg); scene.add(built.home);
  bounds = new THREE.Box3().setFromObject(built.home); center = bounds.getCenter(new THREE.Vector3()); radius = bounds.getSize(new THREE.Vector3()).length() / 2;
  if (cfg.entorno !== false) buildSurroundings(bounds, scene);

  scene.add(new THREE.HemisphereLight('#ffffff', '#b9b2a6', 0.9));
  const sun = new THREE.DirectionalLight('#fff4e2', 2.4);
  sun.position.set(center.x - radius * 0.8, radius * 2.2, center.z - radius * 1.1); sun.target.position.copy(center);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  const sc = sun.shadow.camera; sc.left = sc.bottom = -radius * 1.3; sc.right = sc.top = radius * 1.3; sc.near = 0.5; sc.far = radius * 6;
  scene.add(sun, sun.target);

  camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.05, 400);
  orbit = new OrbitControls(camera, renderer.domElement); orbit.enableDamping = true; orbit.dampingFactor = 0.07; orbit.maxPolarAngle = Math.PI * 0.49; orbit.minDistance = 2; orbit.maxDistance = radius * 5;
  orbit.target.copy(center);
  const p = presetMaqueta(); camera.position.copy(p.pos); orbit.update();

  buildLabels(); buildPlanPanel(); bindUI();
  addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; setFov(mode === 'recorrido'); renderer.setSize(innerWidth, innerHeight); });
  $('loader').classList.add('done');
  renderer.setAnimationLoop(loop);
}

function presetMaqueta() {
  const portrait = Math.max(1, (innerHeight / innerWidth) * 0.85);
  return { pos: new THREE.Vector3(center.x + radius * 0.75 * portrait, radius * 1.75 * portrait, center.z + radius * 1.25 * portrait), target: new THREE.Vector3(center.x, 0, center.z) };
}
function presetPlanta() {
  const portrait = Math.max(1, (innerHeight / innerWidth) * 0.7);
  return { pos: new THREE.Vector3(center.x, radius * 2.6 * portrait, center.z + 0.01), target: center.clone() };
}

/* ---------- Etiquetas de estancias ---------- */
function buildLabels() {
  const wrap = $('labels');
  for (const r of cfg.estancias) {
    const [x, z] = r.etiqueta || centroid(r.poligono);
    const el = document.createElement('button'); el.className = 'room-label';
    const n = document.createElement('b'); n.textContent = r.nombre || ''; const a = document.createElement('span'); a.textContent = `${area(r.poligono).toFixed(1).replace('.', ',')} m²`;
    el.append(n, a); el.title = `Entrar en ${r.nombre}`;
    el.addEventListener('click', () => { const pt = [x, z]; pt.byLabel = true; enterWalk(pt); });
    wrap.append(el); labels.push({ el, pos: new THREE.Vector3(x, (cfg.alturaTecho || 2.6) + 0.35, z) });
  }
}
const v = new THREE.Vector3();
function updateLabels() {
  const show = mode !== 'recorrido';
  for (const l of labels) {
    v.copy(l.pos).project(camera);
    const vis = show && v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
    l.el.style.display = vis ? '' : 'none';
    if (vis) l.el.style.transform = `translate(-50%,-50%) translate(${((v.x + 1) / 2) * innerWidth}px, ${((1 - v.y) / 2) * innerHeight}px)`;
  }
}

/* ---------- Plano ---------- */
let planCanvas;
function buildPlanPanel() {
  const res = drawPlan2D(cfg, built.lines, 2); planCanvas = res.canvas;
  const img = new Image(); img.src = planCanvas.toDataURL('image/png'); img.alt = 'Plano de la vivienda';
  $('planCanvas').replaceChildren(img);
  $('stArea').textContent = res.total.toFixed(0);
  $('stRooms').textContent = cfg.estancias.filter((r) => !r.exterior).length;
  if (innerWidth > 760) { $('plan').hidden = false; $('btnPlan').classList.add('active'); }
}

/* ---------- Modos de cámara ---------- */
let fly = null;
function flyTo(pos, target, dur = 1100, done) {
  fly = { p0: camera.position.clone(), t0: orbit.target.clone(), p1: pos, t1: target, start: performance.now(), dur, done };
}
function setMode(m) {
  stopTour();
  document.querySelectorAll('#views button').forEach((b) => b.classList.toggle('active', b.dataset.view === m));
  if (m === 'recorrido') { enterWalk(); return; }
  leaveWalk(); mode = m;
  const p = m === 'planta' ? presetPlanta() : presetMaqueta();
  orbit.maxPolarAngle = m === 'planta' ? 0.01 : Math.PI * 0.49;
  flyTo(p.pos, p.target);
  if (m === 'planta' && innerWidth > 760) { $('plan').hidden = false; $('btnPlan').classList.add('active'); }
}

function roomAt(pt) { return cfg.estancias.find((r) => inside(pt, r.poligono)); }
function bestYaw(from) {
  let best = 0, bd = -1; const r = new THREE.Raycaster(); r.far = 30;
  const targets = built.home.children.filter((o) => o !== built.ceilings);
  for (let i = 0; i < 24; i++) {
    const yaw = (i / 24) * Math.PI * 2; r.set(from, new THREE.Vector3(-Math.sin(yaw), -0.08, -Math.cos(yaw)));
    const hit = r.intersectObjects(targets, true)[0]; const d = hit ? hit.distance : 30;
    if (d > bd) { bd = d; best = yaw; }
  }
  return best;
}
// Punto de entrada a una estancia: junto a su puerta, mirando hacia el centro (como una foto inmobiliaria)
function roomEntry(r) {
  const c = r.etiqueta || centroid(r.poligono);
  for (const L of built.lines) for (const h of L.huecos) {
    if (!['puerta', 'paso', 'entrada', 'balconera'].includes(h.tipo)) continue;
    for (const sgn of [1, -1]) {
      const p = [h.pos[0] + L.n[0] * sgn * 0.7, h.pos[1] + L.n[1] * sgn * 0.7];
      if (inside(p, r.poligono) && Math.hypot(c[0] - p[0], c[1] - p[1]) > 0.8) return { p, yaw: Math.atan2(-(c[0] - p[0]), -(c[1] - p[1])) };
    }
  }
  return null;
}
function enterWalk(at) {
  const first = cfg.estancias.find((r) => r.id === cfg.inicio) || cfg.estancias.find((r) => !r.exterior) || cfg.estancias[0];
  const room = at ? roomAt(at) : first;
  const entry = room && (!at || at.byLabel) ? roomEntry(room) : null;
  const [x, z] = entry ? entry.p : at || first.etiqueta || centroid(first.poligono);
  mode = 'recorrido'; orbit.enabled = false; setFov(true); built.ceilings.visible = true; scene.fog.near = 60;
  document.querySelectorAll('#views button').forEach((b) => b.classList.toggle('active', b.dataset.view === 'recorrido'));
  walk.pos.set(x, 1.6, z);
  // mira hacia la dirección con más espacio libre de la estancia
  walk.yaw = entry ? entry.yaw : bestYaw(new THREE.Vector3(x, 1.5, z)); walk.pitch = -0.1; walk.target = null;
  const target = walk.pos.clone().add(new THREE.Vector3(-Math.sin(walk.yaw), Math.sin(walk.pitch), -Math.cos(walk.yaw)));
  flyTo(walk.pos.clone(), target, 1300, () => { walk.ready = true; });
  walk.ready = false; $('hint').textContent = 'Arrastra para mirar · Toca el suelo para caminar · Teclas W A S D';
  $('btnTour').hidden = false; $('plan').hidden = true; $('btnPlan').classList.remove('active');
}
// Campo de visión: más amplio al caminar (y aún más en móvil vertical) para ver la estancia completa
function setFov(walking) {
  const portrait = innerHeight > innerWidth;
  camera.fov = walking ? (portrait ? 82 : 66) : 42; camera.updateProjectionMatrix();
}
function leaveWalk() {
  setFov(false); orbit.enabled = true; built.ceilings.visible = false; walk.ready = false; walk.keys = {}; scene.fog.near = 30; $('btnTour').hidden = true;
  $('hint').textContent = 'Arrastra para girar · Rueda o pellizco para acercarte · Toca una estancia para entrar';
  if (mode === 'recorrido') { orbit.target.copy(center); }
}

/* ---------- Recorrido guiado: de estancia en estancia por las puertas ---------- */
function tourRoute() {
  const adj = new Map(cfg.estancias.map((r) => [r, []]));
  for (const L of built.lines) for (const h of L.huecos) {
    if (!['puerta', 'paso', 'balconera'].includes(h.tipo)) continue;
    const a = roomAt([h.pos[0] + L.n[0] * 0.3, h.pos[1] + L.n[1] * 0.3]), b = roomAt([h.pos[0] - L.n[0] * 0.3, h.pos[1] - L.n[1] * 0.3]);
    if (a && b && a !== b) { adj.get(a).push([b, h.pos]); adj.get(b).push([a, h.pos]); }
  }
  const start = roomAt([walk.pos.x, walk.pos.z]) || cfg.estancias[0];
  const pts = [], seen = new Set();
  const c = (r) => r.etiqueta || centroid(r.poligono);
  (function dfs(r) {
    seen.add(r); pts.push({ p: c(r), look: true });
    for (const [nb, door] of adj.get(r)) if (!seen.has(nb)) { pts.push({ p: door }); dfs(nb); pts.push({ p: door }); pts.push({ p: c(r) }); }
  })(start);
  while (pts.length && !pts[pts.length - 1].look) pts.pop();
  return pts;
}
function startTour() {
  if (mode !== 'recorrido') enterWalk();
  walk.tour = { route: tourRoute(), i: 1, pause: 0 }; $('btnTour').classList.add('active'); $('btnTour').textContent = 'Detener recorrido';
}
function stopTour() { if (!walk.tour) return; walk.tour = null; $('btnTour').classList.remove('active'); $('btnTour').textContent = 'Recorrido guiado'; }

/* ---------- Bucle ---------- */
let last = performance.now();
const ray = new THREE.Raycaster();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (fly) {
    const k = Math.min(1, (now - fly.start) / fly.dur), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    camera.position.lerpVectors(fly.p0, fly.p1, e); orbit.target.lerpVectors(fly.t0, fly.t1, e); camera.lookAt(orbit.target);
    if (k >= 1) { const d = fly.done; fly = null; d && d(); }
  } else if (mode === 'recorrido' && walk.ready) {
    const T = walk.tour;
    if (T) {
      const step = T.route[T.i];
      if (!step) stopTour();
      else if (T.pause > 0) { T.pause -= dt; walk.yaw += dt * 0.55; }
      else {
        const dx = step.p[0] - walk.pos.x, dz = step.p[1] - walk.pos.z, dist = Math.hypot(dx, dz);
        if (dist < 0.06) { T.i++; if (step.look) T.pause = 4.5; }
        else {
          const sp = Math.min(dist, 0.85 * dt); walk.pos.x += (dx / dist) * sp; walk.pos.z += (dz / dist) * sp;
          const want = Math.atan2(-dx, -dz); let d = want - walk.yaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
          walk.yaw += d * Math.min(1, dt * 2.5); walk.pitch += (-0.06 - walk.pitch) * dt * 2;
        }
      }
    } else {
      const k = walk.keys, sp = 1.6 * dt; let mx = 0, mz = 0;
      if (k.w || k.arrowup) mz -= 1; if (k.s || k.arrowdown) mz += 1; if (k.a || k.arrowleft) mx -= 1; if (k.d || k.arrowright) mx += 1;
      if (mx || mz) { walk.target = null; const c = Math.cos(walk.yaw), s = Math.sin(walk.yaw); walk.pos.x += (mx * c + mz * s) * sp; walk.pos.z += (-mx * s + mz * c) * sp; }
      if (walk.target) { const dx = walk.target.x - walk.pos.x, dz = walk.target.z - walk.pos.z, d = Math.hypot(dx, dz); if (d < 0.05) walk.target = null; else { const m = Math.min(d, Math.max(0.6, d * 2.2) * dt); walk.pos.x += (dx / d) * m; walk.pos.z += (dz / d) * m; } }
    }
    camera.position.copy(walk.pos); camera.rotation.set(walk.pitch, walk.yaw, 0, 'YXZ');
  } else orbit.update();
  updateLabels();
  renderer.render(scene, camera);
}

/* ---------- Interacción ---------- */
function bindUI() {
  document.querySelectorAll('#views button').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.view)));
  $('btnPlan').addEventListener('click', () => { $('plan').hidden = !$('plan').hidden; $('btnPlan').classList.toggle('active', !$('plan').hidden); });
  $('planClose').addEventListener('click', () => { $('plan').hidden = true; $('btnPlan').classList.remove('active'); });
  $('dlPlan').addEventListener('click', () => planCanvas.toBlob((b) => saveBlob(b, `plano-${slug}.png`)));
  $('btnShot').addEventListener('click', () => { renderer.render(scene, camera); renderer.domElement.toBlob((b) => saveBlob(b, `maqueta-${slug}.png`)); });
  $('btnTour').addEventListener('click', () => (walk.tour ? stopTour() : startTour()));
  $('btnFull').addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()));
  $('btnShare').addEventListener('click', async () => {
    const url = location.href;
    if (navigator.share) { try { await navigator.share({ title: cfg.titulo, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); toast('Enlace copiado'); } catch (e) { prompt('Copia el enlace:', url); }
  });
  const c = cfg.contacto || {};
  if (!cfg.contacto) $('ctaMain').hidden = true;
  if (c.whatsapp) { const msg = encodeURIComponent(`Hola, me interesa «${cfg.titulo || ''}» (${location.href}). ¿Podemos concertar una visita?`); $('ctaMain').href = `https://wa.me/${String(c.whatsapp).replace(/\D/g, '')}?text=${msg}`; $('ctaMain').target = '_blank'; $('ctaMain').rel = 'noopener'; }
  else if (c.web) $('ctaMain').href = c.web;

  // Mirar / caminar en primera persona
  const el = renderer.domElement; let down = null;
  el.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, moved: false }; if (mode === 'recorrido') stopTour(); });
  el.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.abs(dx) + Math.abs(dy) > 4) down.moved = true;
    if (mode !== 'recorrido' || !walk.ready) return;
    walk.yaw += dx * 0.0042; walk.pitch = THREE.MathUtils.clamp(walk.pitch + dy * 0.0042, -1.2, 1.2); down.x = e.clientX; down.y = e.clientY;
  });
  addEventListener('pointerup', (e) => {
    if (down && !down.moved && e.target === el) {
      const m = new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
      ray.setFromCamera(m, camera); const hit = ray.intersectObjects(built.floors, false)[0];
      if (hit && mode === 'recorrido') walk.target = new THREE.Vector3(hit.point.x, 0, hit.point.z);
    }
    down = null;
  });
  // En la maqueta, doble clic sobre el suelo para entrar en ese punto
  el.addEventListener('dblclick', (e) => {
    if (mode === 'recorrido') return;
    ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera);
    const hit = ray.intersectObjects(built.floors, false)[0]; if (hit) enterWalk([hit.point.x, hit.point.z]);
  });
  el.addEventListener('wheel', (e) => { if (mode !== 'recorrido') return; e.preventDefault(); stopTour(); const s = -e.deltaY * 0.0025; walk.pos.x -= Math.sin(walk.yaw) * s; walk.pos.z -= Math.cos(walk.yaw) * s; walk.target = null; }, { passive: false });
  addEventListener('keydown', (e) => { if (mode === 'recorrido') { walk.keys[e.key.toLowerCase()] = true; stopTour(); } if (e.key === 'Escape' && mode === 'recorrido') setMode('maqueta'); });
  addEventListener('keyup', (e) => { walk.keys[e.key.toLowerCase()] = false; });
}

init();
