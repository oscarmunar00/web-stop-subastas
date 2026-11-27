/* ============================================================
   STOP SUBASTAS — Plano automático a partir de un modelo 3D
   Lee un Gaussian Splat (.ply / .splat) generado desde un vídeo,
   detecta suelo, techo y paredes, y dibuja un plano cenital.
   ============================================================ */

/* ---------- Lectura de ficheros ---------- */

// .splat (formato antimatter15): 32 bytes por splat
export function parseSplat(buf) {
  const n = Math.floor(buf.byteLength / 32);
  const f = new Float32Array(buf, 0, Math.floor(buf.byteLength / 4));
  const u = new Uint8Array(buf);
  const pos = new Float32Array(n * 3), col = new Uint8Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = f[i * 8]; pos[i * 3 + 1] = f[i * 8 + 1]; pos[i * 3 + 2] = f[i * 8 + 2];
    col[i * 3] = u[i * 32 + 24]; col[i * 3 + 1] = u[i * 32 + 25]; col[i * 3 + 2] = u[i * 32 + 26];
  }
  return { n, pos, col };
}

// .ply binario (Gaussian Splat estándar 3DGS o nube de puntos con color)
export function parsePly(buf) {
  const head = new TextDecoder().decode(new Uint8Array(buf, 0, Math.min(buf.byteLength, 20000)));
  const end = head.indexOf('end_header');
  if (end < 0) throw new Error('PLY no válido');
  const lines = head.slice(0, end).split(/\r?\n/);
  if (!lines.some((l) => l.startsWith('format binary_little_endian'))) throw new Error('Solo se admite PLY binario little-endian');
  const sizes = { char: 1, uchar: 1, int8: 1, uint8: 1, short: 2, ushort: 2, int16: 2, uint16: 2, int: 4, uint: 4, int32: 4, uint32: 4, float: 4, float32: 4, double: 8, float64: 8 };
  let n = 0, inVertex = false; const props = []; let stride = 0, seenVertex = false;
  for (const l of lines) {
    const p = l.trim().split(/\s+/);
    if (p[0] === 'element') {
      inVertex = p[1] === 'vertex';
      if (inVertex) { n = +p[2]; seenVertex = true; }
      else if (!seenVertex) throw new Error('PLY con elementos antes de los vértices no soportado');
    } else if (p[0] === 'property' && inVertex) {
      if (p[1] === 'list') throw new Error('PLY con listas no soportado');
      props.push({ name: p[2], type: p[1], off: stride }); stride += sizes[p[1]];
    }
  }
  const dataStart = head.indexOf('\n', end) + 1;
  const dv = new DataView(buf, dataStart);
  const get = (t) => ({ float: 'getFloat32', float32: 'getFloat32', double: 'getFloat64', float64: 'getFloat64', uchar: 'getUint8', uint8: 'getUint8', char: 'getInt8', int8: 'getInt8', short: 'getInt16', int16: 'getInt16', ushort: 'getUint16', uint16: 'getUint16', int: 'getInt32', int32: 'getInt32', uint: 'getUint32', uint32: 'getUint32' })[t];
  const P = Object.fromEntries(props.map((p) => [p.name, p]));
  if (!P.x || !P.y || !P.z) throw new Error('El PLY no tiene coordenadas x/y/z');
  const rd = (p, base) => dv[get(p.type)](base + p.off, true);
  const pos = new Float32Array(n * 3), col = new Uint8Array(n * 3);
  const SH = 0.28209479177387814;
  let k = 0;
  for (let i = 0; i < n; i++) {
    const b = i * stride;
    if (P.opacity && 1 / (1 + Math.exp(-rd(P.opacity, b))) < 0.25) continue; // splats casi transparentes
    pos[k * 3] = rd(P.x, b); pos[k * 3 + 1] = rd(P.y, b); pos[k * 3 + 2] = rd(P.z, b);
    if (P.f_dc_0) {
      col[k * 3] = clamp255((0.5 + SH * rd(P.f_dc_0, b)) * 255);
      col[k * 3 + 1] = clamp255((0.5 + SH * rd(P.f_dc_1, b)) * 255);
      col[k * 3 + 2] = clamp255((0.5 + SH * rd(P.f_dc_2, b)) * 255);
    } else if (P.red) {
      col[k * 3] = rd(P.red, b); col[k * 3 + 1] = rd(P.green, b); col[k * 3 + 2] = rd(P.blue, b);
    } else col.fill(200, k * 3, k * 3 + 3);
    k++;
  }
  return { n: k, pos: pos.subarray(0, k * 3), col: col.subarray(0, k * 3) };
}
const clamp255 = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);

export function parseModel(buf, name) {
  const ext = (name.split('.').pop() || '').toLowerCase();
  if (ext === 'splat') return parseSplat(buf);
  if (ext === 'ply') return parsePly(buf);
  throw new Error('El plano automático necesita un modelo .ply o .splat');
}

/* ---------- Análisis geométrico ---------- */

function percentile(arr, p) {
  const s = Float32Array.from(arr).sort();
  return s[Math.min(s.length - 1, Math.max(0, Math.floor(p * (s.length - 1))))];
}

// Submuestreo para que el análisis sea rápido incluso con millones de splats
function sample(model, max = 300000) {
  const step = Math.max(1, Math.floor(model.n / max));
  const m = Math.ceil(model.n / step);
  const pos = new Float32Array(m * 3), col = new Uint8Array(m * 3);
  for (let i = 0, j = 0; i < model.n; i += step, j++) {
    pos.set(model.pos.subarray(i * 3, i * 3 + 3), j * 3);
    col.set(model.col.subarray(i * 3, i * 3 + 3), j * 3);
  }
  return { n: m, pos, col };
}

// El eje vertical es aquel cuyo histograma tiene dos grandes picos (suelo y techo)
function detectUp(s) {
  let best = null;
  for (let a = 0; a < 3; a++) {
    const vals = new Float32Array(s.n); for (let i = 0; i < s.n; i++) vals[i] = s.pos[i * 3 + a];
    const q0 = percentile(vals, 0.005), q1 = percentile(vals, 0.995), m = (q1 - q0) * 0.03;
    const lo = q0 - m, hi = q1 + m, B = 220, h = new Uint32Array(B);
    for (const v of vals) { const b = Math.floor(((v - lo) / (hi - lo)) * B); if (b >= 0 && b < B) h[b]++; }
    const peak = (excl) => { let bi = -1, bv = -1; for (let b = 0; b < B; b++) if ((excl < 0 || Math.abs(b - excl) > B * 0.35) && h[b] > bv) { bv = h[b]; bi = b; } return bi; };
    const p1 = peak(-1), p2 = peak(p1);
    const score = (h[p1] + h[p2]) / s.n;
    const at = (b) => lo + ((b + 0.5) / B) * (hi - lo);
    if (!best || score > best.score) best = { axis: a, score, h1: at(p1), h2: at(p2), vals };
  }
  // ¿Cuál de los dos picos es el suelo? El mobiliario se concentra en la mitad inferior.
  const { h1, h2, vals } = best; let near1 = 0, near2 = 0; const d = h2 - h1;
  for (const v of vals) { const t = (v - h1) / d; if (t > 0.08 && t < 0.4) near1++; else if (t > 0.6 && t < 0.92) near2++; }
  const floor = near1 >= near2 ? h1 : h2, ceil = near1 >= near2 ? h2 : h1;
  return { axis: best.axis, floor, ceil, confidence: best.score };
}

// Gira el plano para que las paredes queden alineadas con los ejes
function detectRotation(us, vs) {
  const n = us.length; if (!n) return 0;
  let cx = 0, cy = 0; for (let i = 0; i < n; i++) { cx += us[i]; cy += vs[i]; } cx /= n; cy /= n;
  let r = 0; for (let i = 0; i < n; i++) r = Math.max(r, Math.hypot(us[i] - cx, vs[i] - cy));
  const B = 400, score = (ang) => {
    const c = Math.cos(ang), s = Math.sin(ang), hx = new Uint32Array(B), hy = new Uint32Array(B);
    for (let i = 0; i < n; i++) {
      const x = (us[i] - cx) * c - (vs[i] - cy) * s, y = (us[i] - cx) * s + (vs[i] - cy) * c;
      hx[Math.min(B - 1, Math.max(0, Math.floor(((x + r) / (2 * r)) * B)))]++;
      hy[Math.min(B - 1, Math.max(0, Math.floor(((y + r) / (2 * r)) * B)))]++;
    }
    let t = 0; for (let b = 0; b < B; b++) t += hx[b] * hx[b] + hy[b] * hy[b]; return t;
  };
  let best = 0, bs = -1;
  for (let d = 0; d < 90; d += 1.5) { const sc = score((d * Math.PI) / 180); if (sc > bs) { bs = sc; best = d; } }
  for (let d = best - 1.5; d <= best + 1.5; d += 0.25) { const sc = score((d * Math.PI) / 180); if (sc > bs) { bs = sc; best = d; } }
  return (best * Math.PI) / 180;
}

/**
 * Analiza el modelo y devuelve la información geométrica.
 * opts.alturaTecho: altura real suelo-techo en metros (para escalar a metros).
 * opts.invertir: intercambia suelo y techo si la detección falló.
 */
export function analyze(model, opts = {}) {
  const s = sample(model);
  const up = detectUp(s);
  if (opts.invertir) [up.floor, up.ceil] = [up.ceil, up.floor];
  const a = up.axis, ua = (a + 1) % 3, va = (a + 2) % 3;
  const H = up.ceil - up.floor;
  const t = new Float32Array(s.n), U = new Float32Array(s.n), V = new Float32Array(s.n);
  for (let i = 0; i < s.n; i++) { t[i] = (s.pos[i * 3 + a] - up.floor) / H; U[i] = s.pos[i * 3 + ua]; V[i] = s.pos[i * 3 + va]; }
  const wu = [], wv = [];
  for (let i = 0; i < s.n; i += 3) if (t[i] > 0.3 && t[i] < 0.85) { wu.push(U[i]); wv.push(V[i]); }
  const rot = detectRotation(wu, wv);
  const metersPerUnit = (opts.alturaTecho || 2.6) / Math.abs(H);
  const upVec = [0, 0, 0]; upVec[a] = Math.sign(H);
  return { s, t, U, V, rot, up, axis: a, ua, va, H, metersPerUnit, upVec };
}

/* ---------- Dibujo del plano ---------- */

export function drawPlan(info, opts = {}) {
  const { s, t, U, V, metersPerUnit } = info;
  let rot = info.rot;
  // Orientación apaisada: si el plano sale más alto que ancho, lo giramos 90°
  {
    const c0 = Math.cos(rot), s0 = Math.sin(rot), ex = [], ey = [];
    for (let i = 0; i < s.n; i += 5) if (t[i] > 0.3 && t[i] < 0.85) { ex.push(U[i] * c0 - V[i] * s0); ey.push(U[i] * s0 + V[i] * c0); }
    if (percentile(ey, 0.997) - percentile(ey, 0.003) > percentile(ex, 0.997) - percentile(ex, 0.003)) rot += Math.PI / 2;
  }
  const c = Math.cos(rot), sn = Math.sin(rot);
  // Visto desde arriba, (u, v) forman un sistema dextrógiro; como el canvas tiene la Y hacia abajo,
  // hay que invertir la Y cuando el eje vertical es positivo para que el plano no salga en espejo.
  const flip = info.upVec[info.axis] > 0 ? -1 : 1;
  const X = new Float32Array(s.n), Y = new Float32Array(s.n);
  for (let i = 0; i < s.n; i++) { X[i] = U[i] * c - V[i] * sn; Y[i] = (U[i] * sn + V[i] * c) * flip; }

  // Límites a partir de las paredes
  const wx = [], wy = [];
  for (let i = 0; i < s.n; i++) if (t[i] > 0.3 && t[i] < 0.85) { wx.push(X[i]); wy.push(Y[i]); }
  const x0 = percentile(wx, 0.003), x1 = percentile(wx, 0.997), y0 = percentile(wy, 0.003), y1 = percentile(wy, 0.997);
  const cell = 0.035 / metersPerUnit; // celdas de 3,5 cm
  const pad = 14;
  const GW = Math.min(900, Math.ceil((x1 - x0) / cell) + pad * 2), GH = Math.min(900, Math.ceil((y1 - y0) / cell) + pad * 2);
  const cellX = (x1 - x0) / (GW - pad * 2), cellY = (y1 - y0) / (GH - pad * 2);
  const gx = (x) => Math.floor((x - x0) / cellX) + pad, gy = (y) => Math.floor((y - y0) / cellY) + pad;

  const N = GW * GH;
  const floorR = new Float32Array(N), floorG = new Float32Array(N), floorB = new Float32Array(N), floorN = new Float32Array(N);
  const wall = new Float32Array(N), furn = new Float32Array(N);
  for (let i = 0; i < s.n; i++) {
    const x = gx(X[i]), y = gy(Y[i]); if (x < 0 || y < 0 || x >= GW || y >= GH) continue;
    const k = y * GW + x, ti = t[i];
    if (ti > -0.05 && ti < 0.06) { floorR[k] += s.col[i * 3]; floorG[k] += s.col[i * 3 + 1]; floorB[k] += s.col[i * 3 + 2]; floorN[k]++; }
    else if (ti >= 0.3 && ti < 0.85) wall[k]++;
    else if (ti >= 0.06 && ti < 0.3) furn[k]++;
  }

  // Umbral de pared relativo a la densidad del propio modelo
  const nz = []; for (let k = 0; k < N; k++) if (wall[k] > 0) nz.push(wall[k]);
  const thr = Math.max(2, percentile(nz, 0.75) * 0.35);
  let wallMask = new Uint8Array(N); for (let k = 0; k < N; k++) wallMask[k] = wall[k] >= thr ? 1 : 0;
  wallMask = morph(morph(wallMask, GW, GH, 1, true), GW, GH, 1, false); // cierre: une huecos pequeños
  wallMask = morph(wallMask, GW, GH, 1, true); // engrosa las paredes (~10 cm)

  // Suelo: media de color por celda y relleno de huecos
  const fr = new Float32Array(N), fg = new Float32Array(N), fb = new Float32Array(N), fm = new Uint8Array(N);
  for (let k = 0; k < N; k++) if (floorN[k]) { fr[k] = floorR[k] / floorN[k]; fg[k] = floorG[k] / floorN[k]; fb[k] = floorB[k] / floorN[k]; fm[k] = 1; }
  for (let it = 0; it < 3; it++) fillHoles(fr, fg, fb, fm, GW, GH);
  // Área útil aproximada = celdas con suelo (sin paredes)
  let floorCells = 0; for (let k = 0; k < N; k++) if (fm[k] && !wallMask[k]) floorCells++;
  const area = floorCells * cellX * cellY * metersPerUnit * metersPerUnit;

  // Render a resolución baja y escalado suavizado
  const low = document.createElement('canvas'); low.width = GW; low.height = GH;
  const lx = low.getContext('2d'), img = lx.createImageData(GW, GH), d = img.data;
  const bg = [248, 246, 241];
  for (let k = 0; k < N; k++) {
    let r = bg[0], g = bg[1], b = bg[2];
    if (fm[k]) {
      // color del suelo real, aclarado para que se lea como plano
      const mix = opts.foto === false ? 0 : 0.55;
      r = 255 * (1 - mix) + fr[k] * mix; g = 255 * (1 - mix) + fg[k] * mix; b = 255 * (1 - mix) + fb[k] * mix;
      if (furn[k] > thr * 0.6) { r *= 0.86; g *= 0.86; b *= 0.88; }
    }
    if (wallMask[k]) { r = 15; g = 37; b = 84; }
    d[k * 4] = r; d[k * 4 + 1] = g; d[k * 4 + 2] = b; d[k * 4 + 3] = 255;
  }
  lx.putImageData(img, 0, 0);

  const S = Math.max(2, Math.floor(1600 / Math.max(GW, GH)));
  const out = document.createElement('canvas'); out.width = GW * S; out.height = GH * S + 70 * (S / 2);
  const o = out.getContext('2d');
  o.fillStyle = '#f8f6f1'; o.fillRect(0, 0, out.width, out.height);
  o.imageSmoothingEnabled = true; o.imageSmoothingQuality = 'high';
  o.drawImage(low, 0, 0, GW * S, GH * S);

  // Barra de escala y superficie
  const pxPerMeter = S / (cellX * metersPerUnit);
  const by = GH * S + 18 * (S / 2), bx = 24 * (S / 2), u = S / 2;
  o.fillStyle = '#0F2554';
  o.fillRect(bx, by, pxPerMeter, 6 * u); o.fillStyle = '#E8A020'; o.fillRect(bx + pxPerMeter, by, pxPerMeter, 6 * u);
  o.fillStyle = '#0F2554'; o.font = `600 ${11 * u}px Inter, Arial, sans-serif`;
  o.fillText('0', bx - 3 * u, by + 22 * u); o.fillText('1 m', bx + pxPerMeter - 8 * u, by + 22 * u); o.fillText('2 m', bx + 2 * pxPerMeter - 8 * u, by + 22 * u);
  o.textAlign = 'right';
  o.font = `700 ${13 * u}px Inter, Arial, sans-serif`;
  o.fillText(`≈ ${Math.round(area)} m² útiles (estimado)`, out.width - bx, by + 12 * u);
  o.font = `500 ${10 * u}px Inter, Arial, sans-serif`; o.fillStyle = '#6B7280';
  o.fillText('Plano generado automáticamente a partir del escaneo 3D', out.width - bx, by + 28 * u);

  return { canvas: out, area, widthM: (x1 - x0) * metersPerUnit, depthM: (y1 - y0) * metersPerUnit };
}

function morph(m, W, H, r, dilate) {
  const o = new Uint8Array(m.length);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let v = dilate ? 0 : 1;
    for (let dy = -r; dy <= r && (dilate ? !v : v); dy++) for (let dx = -r; dx <= r; dx++) {
      const xx = x + dx, yy = y + dy; const q = xx < 0 || yy < 0 || xx >= W || yy >= H ? 0 : m[yy * W + xx];
      if (dilate && q) { v = 1; break; } if (!dilate && !q) { v = 0; break; }
    }
    o[y * W + x] = v;
  }
  return o;
}

function fillHoles(r, g, b, m, W, H) {
  const add = [];
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x; if (m[k]) continue;
    let n = 0, sr = 0, sg = 0, sb = 0;
    for (const q of [k - 1, k + 1, k - W, k + W, k - W - 1, k - W + 1, k + W - 1, k + W + 1]) if (m[q]) { n++; sr += r[q]; sg += g[q]; sb += b[q]; }
    if (n >= 3) add.push([k, sr / n, sg / n, sb / n]);
  }
  for (const [k, sr, sg, sb] of add) { r[k] = sr; g[k] = sg; b[k] = sb; m[k] = 1; }
}

/* ---------- Separar el techo (vista "maqueta") ---------- */

/**
 * Divide el fichero original en dos: cuerpo (suelo, muebles, paredes) y techo.
 * Así el visor puede ocultar el techo para ver la vivienda como una maqueta.
 * Devuelve null si el formato no se puede dividir.
 */
export function splitCeiling(buf, name, info, tCut = 0.86) {
  const ext = (name.split('.').pop() || '').toLowerCase();
  const a = info.axis, f = info.up.floor, H = info.H;
  const isHigh = (p) => (p - f) / H > tCut;
  if (ext === 'splat') {
    const n = Math.floor(buf.byteLength / 32), fl = new Float32Array(buf, 0, n * 8), src = new Uint8Array(buf, 0, n * 32);
    let hiN = 0; for (let i = 0; i < n; i++) if (isHigh(fl[i * 8 + a])) hiN++;
    const low = new Uint8Array((n - hiN) * 32), high = new Uint8Array(hiN * 32);
    for (let i = 0, l = 0, h = 0; i < n; i++) {
      const rec = src.subarray(i * 32, i * 32 + 32);
      if (isHigh(fl[i * 8 + a])) high.set(rec, 32 * h++); else low.set(rec, 32 * l++);
    }
    return { low: low.buffer, high: hiN ? high.buffer : null };
  }
  if (ext === 'ply') {
    const head = new TextDecoder().decode(new Uint8Array(buf, 0, Math.min(buf.byteLength, 20000)));
    const end = head.indexOf('end_header'); const dataStart = head.indexOf('\n', end) + 1;
    const lines = head.slice(0, dataStart).split('\n');
    const sizes = { char: 1, uchar: 1, int8: 1, uint8: 1, short: 2, ushort: 2, int16: 2, uint16: 2, int: 4, uint: 4, int32: 4, uint32: 4, float: 4, float32: 4, double: 8, float64: 8 };
    let n = 0, inV = false, stride = 0, off = -1, type = 'float', other = false;
    const axisName = ['x', 'y', 'z'][a];
    for (const l of lines) {
      const p = l.trim().split(/\s+/);
      if (p[0] === 'element') { inV = p[1] === 'vertex'; if (inV) n = +p[2]; else other = true; }
      else if (p[0] === 'property' && inV) { if (p[2] === axisName) { off = stride; type = p[1]; } stride += sizes[p[1]] || 0; }
    }
    if (other || off < 0) return null;
    const dv = new DataView(buf, dataStart), src = new Uint8Array(buf, dataStart, n * stride);
    const rd = type === 'double' || type === 'float64' ? (b) => dv.getFloat64(b + off, true) : (b) => dv.getFloat32(b + off, true);
    let hiN = 0; for (let i = 0; i < n; i++) if (isHigh(rd(i * stride))) hiN++;
    const mk = (count) => {
      const h = new TextEncoder().encode(head.slice(0, dataStart).replace(/element vertex \d+/, `element vertex ${count}`));
      const out = new Uint8Array(h.length + count * stride); out.set(h); return { out, o: h.length };
    };
    const L = mk(n - hiN), Hh = mk(hiN);
    for (let i = 0; i < n; i++) {
      const rec = src.subarray(i * stride, (i + 1) * stride);
      if (isHigh(rd(i * stride))) { Hh.out.set(rec, Hh.o); Hh.o += stride; } else { L.out.set(rec, L.o); L.o += stride; }
    }
    return { low: L.out.buffer, high: hiN ? Hh.out.buffer : null };
  }
  return null;
}

/* ---------- Optimizar para web: .ply (3DGS) → .splat ---------- */

/**
 * Convierte un Gaussian Splat .ply (hasta ~250 bytes por splat) al formato .splat
 * (32 bytes por splat). Pierde los armónicos esféricos (reflejos que cambian con el
 * ángulo), algo apenas perceptible en interiores, y el archivo queda ~8 veces más ligero.
 */
export function plyToSplat(buf) {
  const head = new TextDecoder().decode(new Uint8Array(buf, 0, Math.min(buf.byteLength, 20000)));
  const end = head.indexOf('end_header'); const dataStart = head.indexOf('\n', end) + 1;
  const sizes = { char: 1, uchar: 1, short: 2, ushort: 2, int: 4, uint: 4, float: 4, double: 8, int8: 1, uint8: 1, int16: 2, uint16: 2, int32: 4, uint32: 4, float32: 4, float64: 8 };
  let n = 0, inV = false, stride = 0; const P = {};
  for (const l of head.slice(0, end).split(/\r?\n/)) {
    const p = l.trim().split(/\s+/);
    if (p[0] === 'element') { inV = p[1] === 'vertex'; if (inV) n = +p[2]; }
    else if (p[0] === 'property' && inV) { P[p[2]] = { off: stride, type: p[1] }; stride += sizes[p[1]]; }
  }
  const need = ['x', 'y', 'z', 'scale_0', 'scale_1', 'scale_2', 'rot_0', 'rot_1', 'rot_2', 'rot_3', 'opacity', 'f_dc_0', 'f_dc_1', 'f_dc_2'];
  if (!need.every((k) => P[k] && P[k].type.startsWith('float'))) throw new Error('Este .ply no es un Gaussian Splat estándar (o ya está comprimido)');
  const dv = new DataView(buf, dataStart);
  const f = (i, k) => dv.getFloat32(i * stride + P[k].off, true);
  const SH = 0.28209479177387814, cl = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
  // Ordenamos por "importancia" (tamaño × opacidad), como hace el formato de referencia
  const idx = [], imp = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const op = 1 / (1 + Math.exp(-f(i, 'opacity')));
    if (op < 0.02) continue;
    imp[i] = Math.exp(f(i, 'scale_0') + f(i, 'scale_1') + f(i, 'scale_2')) * op; idx.push(i);
  }
  idx.sort((a, b) => imp[b] - imp[a]);
  const out = new ArrayBuffer(idx.length * 32), fo = new Float32Array(out), uo = new Uint8Array(out);
  idx.forEach((i, j) => {
    fo[j * 8] = f(i, 'x'); fo[j * 8 + 1] = f(i, 'y'); fo[j * 8 + 2] = f(i, 'z');
    fo[j * 8 + 3] = Math.exp(f(i, 'scale_0')); fo[j * 8 + 4] = Math.exp(f(i, 'scale_1')); fo[j * 8 + 5] = Math.exp(f(i, 'scale_2'));
    uo[j * 32 + 24] = cl((0.5 + SH * f(i, 'f_dc_0')) * 255);
    uo[j * 32 + 25] = cl((0.5 + SH * f(i, 'f_dc_1')) * 255);
    uo[j * 32 + 26] = cl((0.5 + SH * f(i, 'f_dc_2')) * 255);
    uo[j * 32 + 27] = cl((1 / (1 + Math.exp(-f(i, 'opacity')))) * 255);
    const q = [f(i, 'rot_0'), f(i, 'rot_1'), f(i, 'rot_2'), f(i, 'rot_3')], len = Math.hypot(...q) || 1;
    for (let k = 0; k < 4; k++) uo[j * 32 + 28 + k] = cl((q[k] / len) * 128 + 128);
  });
  return out;
}
