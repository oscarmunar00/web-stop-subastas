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
const slug = (params.get('p') || 'demo').replace(/[^a-z0-9_-]/gi, '');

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
  entrada: { ancho: 0.9, alto: 2.1, alfeizar: 0 }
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
  estanteria: { tam: [0.8, 0.32, 1.8], color: '#d8c3a5', build(g, [w, d, h], c) {
    const m = mat(c, { roughness: 0.6 }); g.add(box(0.025, h, d, m, -w / 2 + 0.0125)); g.add(box(0.025, h, d, m, w / 2 - 0.0125));
    const n = Math.round(h / 0.38); for (let i = 0; i <= n; i++) g.add(box(w, 0.025, d, m, 0, (i * (h - 0.025)) / n));
    const cols = ['#a33', '#2f5d8a', '#d9b44a', '#3a7d5c', '#ddd', '#5a4a6a'];
    for (let i = 0; i < n; i++) { let x = -w / 2 + 0.04; while (x < w / 2 - 0.1) { const bw = 0.025 + rnd() * 0.03, bh = 0.2 + rnd() * 0.1; if (rnd() > 0.2) g.add(box(bw, bh, d * 0.75, mat(cols[Math.floor(rnd() * cols.length)]), x + bw / 2, (i * (h - 0.025)) / n + 0.025)); x += bw + 0.004; } }
  } },
  muebletv: { tam: [1.8, 0.42, 0.48], color: '#b08358', build(g, [w, d, h], c) {
    g.add(rbox(w, h - 0.1, d, mat(c, { roughness: 0.5 }), 0, 0.1, 0, 0.01)); legs(g, w, d, 0.1, mat('#222'), 0.015, 0.06);
    g.add(box(1.2, 0.7, 0.04, mat('#0d0d0f', { roughness: 0.15 }), 0, h + 0.08, -d / 2 + 0.1)); g.add(box(0.3, 0.08, 0.15, mat('#222'), 0, h, -d / 2 + 0.1));
  } },
  tv: { tam: [1.2, 0.05, 0.7], color: '#0d0d0f', build(g, [w, d, h], c) { g.add(box(w, h, d, mat(c, { roughness: 0.15 }))); } },
  cocina: { tam: [2.4, 0.62, 0.9], color: '#26323f', build(g, [w, d, h], c, f) {
    const cab = mat(c, { roughness: 0.45 }), top = mat(f.encimera || '#ece9e3', { roughness: 0.25 });
    g.add(box(w, h - 0.1, d - 0.02, cab, 0, 0.1, 0.01)); g.add(box(w, 0.1, d - 0.08, mat('#1b1b1b'), 0, 0, 0)); g.add(box(w + 0.02, 0.04, d + 0.02, top, 0, h - 0.04 + 0.04, 0));
    const n = Math.max(2, Math.round(w / 0.6)); for (let i = 1; i < n; i++) g.add(box(0.006, h - 0.14, 0.01, mat(shade(c, 0.6)), -w / 2 + (w / n) * i, 0.12, d / 2));
    g.add(box(0.55, 0.02, 0.42, mat('#c0c4c8', { metalness: 0.9, roughness: 0.25 }), w * 0.18, h + 0.04, 0.02)); g.add(cyl(0.015, 0.015, 0.3, mat('#c0c4c8', { metalness: 0.9, roughness: 0.25 }), w * 0.18, h + 0.04, -d / 2 + 0.08, 8));
    g.add(box(0.6, 0.01, 0.5, mat('#111', { roughness: 0.1 }), -w * 0.22, h + 0.04, 0.02));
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
FURNITURE['sofá'] = FURNITURE.sofa; FURNITURE['sillón'] = FURNITURE.sillon; FURNITURE['bañera'] = FURNITURE.banera; FURNITURE['lámpara'] = FURNITURE.lampara;

function buildFurniture(f) {
  const def = FURNITURE[f.tipo] || FURNITURE.caja;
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
  const H = cfg.alturaTecho || 2.6, T = cfg.grosorMuro || 0.12;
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
    if (!r.exterior) { const cg = new THREE.ShapeGeometry(sh); cg.rotateX(-Math.PI / 2); const ceil = new THREE.Mesh(cg, mat('#fbfaf7', { roughness: 1, side: THREE.DoubleSide })); ceil.position.y = H; ceilings.add(ceil); }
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
    const hs = L.huecos.map(hueco);
    for (const [a0, b0] of L.interior) {
      const a = a0 - T / 2, b = b0 + T / 2;
      const cuts = hs.filter((h) => h.t > a && h.t < b).map((h) => [h.t - h.ancho / 2, h.t + h.ancho / 2, h]).sort((x, y) => x[0] - y[0]);
      let cur = a;
      for (const [s, e, h] of cuts) {
        placeAlong(L, cur, s, 0, H, T, wallMat);
        placeAlong(L, s, e, 0, h.alfeizar, T, wallMat);
        placeAlong(L, s, e, h.alfeizar + h.alto, H, T, wallMat);
        buildJoinery(L, s, e, h, T, placeAlong, frameMat, doorMat, home);
        cur = e;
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

  // Muebles
  for (const f of cfg.muebles || []) home.add(buildFurniture(f));

  ceilings.visible = false; home.add(ceilings);
  return { home, ceilings, floors, lines, H };
}

function buildJoinery(L, s, e, h, T, placeAlong, frameMat, doorMat, home) {
  const y0 = h.alfeizar, y1 = h.alfeizar + h.alto, f = 0.05;
  if (h.tipo === 'ventana' || h.tipo === 'balconera') {
    placeAlong(L, s, e, y0, y0 + f, T * 0.6, frameMat); placeAlong(L, s, e, y1 - f, y1, T * 0.6, frameMat);
    placeAlong(L, s, s + f, y0, y1, T * 0.6, frameMat); placeAlong(L, e - f, e, y0, y1, T * 0.6, frameMat);
    const leaves = h.hojas || (e - s > 1.3 ? 2 : 1);
    for (let i = 1; i < leaves; i++) { const m = s + ((e - s) * i) / leaves; placeAlong(L, m - f / 2, m + f / 2, y0, y1, T * 0.6, frameMat); }
    const g = placeAlong(L, s + f, e - f, y0 + f, y1 - f, 0.012, GLASS()); if (g) g.castShadow = false;
    if (h.tipo === 'ventana') placeAlong(L, s - 0.03, e + 0.03, y0 - 0.03, y0, T + 0.06, mat('#e9e6df', { roughness: 0.5 }));
  } else if (h.tipo === 'puerta' || h.tipo === 'entrada') {
    for (const [a, b] of [[s - 0.06, s], [e, e + 0.06]]) placeAlong(L, a, b, 0, y1 + 0.06, T + 0.03, doorMat);
    placeAlong(L, s - 0.06, e + 0.06, y1, y1 + 0.06, T + 0.03, doorMat);
    // Hoja abierta 80° hacia el lado indicado
    const side = h.abre === 'fuera' ? -1 : 1, w = e - s, ang = THREE.MathUtils.degToRad(80);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(w - 0.01, y1 - 0.01, 0.04), h.tipo === 'entrada' ? mat('#6b4f3a', { roughness: 0.5 }) : doorMat);
    const right = h.bisagra === 'derecha';
    leaf.castShadow = true; leaf.geometry.translate(((right ? -1 : 1) * (w - 0.01)) / 2, (y1 - 0.01) / 2, 0);
    // Pivote en la bisagra: eje x local = dirección del muro, eje z local = normal del muro
    const pivot = new THREE.Group(), hinge = right ? e : s;
    pivot.position.set(L.d[0] * hinge + L.n[0] * (L.c + (side * T) / 2), 0, L.d[1] * hinge + L.n[1] * (L.c + (side * T) / 2));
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
    if (['cuadro', 'tv', 'pizarra', 'alfombra', 'lampara', 'lámpara'].includes(f.tipo)) continue;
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
        seg(L, cur, s, T, '#1d2330'); cur = e;
        if (h.tipo === 'ventana' || h.tipo === 'balconera') { seg(L, s, e, T, '#ffffff'); seg(L, s, e, 0.025, '#5b8fb9'); seg(L, s, e, T, 'rgba(91,143,185,.18)'); }
        if (h.tipo === 'puerta' || h.tipo === 'entrada') {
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
  $('dlPlan').addEventListener('click', () => planCanvas.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `plano-${slug}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); }));
  $('btnShot').addEventListener('click', () => { renderer.render(scene, camera); renderer.domElement.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `maqueta-${slug}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); }); toast('Imagen descargada'); });
  $('btnTour').addEventListener('click', () => (walk.tour ? stopTour() : startTour()));
  $('btnFull').addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()));
  $('btnShare').addEventListener('click', async () => {
    const url = location.href;
    if (navigator.share) { try { await navigator.share({ title: cfg.titulo, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); toast('Enlace copiado'); } catch (e) { prompt('Copia el enlace:', url); }
  });
  const c = cfg.contacto || {};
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
