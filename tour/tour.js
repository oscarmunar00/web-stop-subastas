/* ============================================================
   STOP SUBASTAS — Tour virtual 360°
   Carga propiedades/<slug>/tour.json y monta el recorrido.
   URL: tour/index.html?p=<slug>[&s=<escena>]
   ============================================================ */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const slug = (params.get('p') || 'demo').replace(/[^a-z0-9_-]/gi, '');
  const isPreview = params.get('preview') === '1';
  const base = isPreview ? '' : `propiedades/${slug}/`;

  let cfg, viewer, rotating = true, gyroOn = false, current = null, coneRaf = 0;

  const resolve = (src) => (!src || /^(https?:|blob:|data:|\/)/.test(src) ? src : base + src);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2200);
  }

  function fail(msg) {
    $('loaderText').textContent = msg;
    document.querySelector('.loader-ring').style.display = 'none';
  }

  async function loadConfig() {
    if (isPreview) {
      try {
        const raw = localStorage.getItem('stopsubastas-tour-preview');
        if (raw) return JSON.parse(raw);
      } catch (e) { /* almacenamiento no disponible */ }
      throw new Error('No hay vista previa disponible. Vuelve al editor y pulsa «Vista previa».');
    }
    const res = await fetch(`${base}tour.json`, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`No se encontró el tour «${slug}».`);
    return res.json();
  }

  /* ---------- Hotspots ---------- */
  function navHotspot(div, p) {
    div.classList.add('hs-nav');
    div.append(el('span', 'pulse'), el('span', 'ring'), el('span', 'label', p.texto || `Ir a ${cfg.escenas[p.destino]?.nombre || ''}`));
    div.setAttribute('role', 'button');
    div.setAttribute('aria-label', p.texto || 'Cambiar de estancia');
  }
  function infoHotspot(div, p) {
    div.classList.add('hs-info');
    div.append(el('span', 'dot', 'i'), el('span', 'label', p.titulo || 'Información'));
    div.setAttribute('role', 'button');
    div.setAttribute('aria-label', p.titulo || 'Información');
  }

  function goTo(destId, via) {
    const from = cfg.escenas[current];
    const to = cfg.escenas[destId];
    if (!to) return;
    let yaw, pitch;
    if (via && via.yawDestino != null) { yaw = via.yawDestino; pitch = via.pitchDestino ?? to.vista?.pitch ?? 0; }
    else if (from && from.nortePlano != null && to.nortePlano != null) {
      // Mantiene la orientación real al cruzar la puerta (efecto "caminar")
      yaw = viewer.getYaw() + from.nortePlano - to.nortePlano;
      pitch = to.vista?.pitch ?? 0;
    }
    const load = () => viewer.loadScene(destId, pitch ?? 'same', yaw ?? undefined, to.vista?.hfov ?? 100);
    if (via) {
      // Pequeño "zoom de avance" hacia la puerta antes de cambiar
      try { viewer.lookAt(Math.max(via.pitch, -20), via.yaw, Math.max(viewer.getHfov() - 35, 55), 550, load); }
      catch (e) { load(); }
    } else load();
  }

  function openInfo(p) {
    $('infoTitle').textContent = p.titulo || '';
    $('infoText').textContent = p.texto || '';
    $('infoCard').hidden = false;
  }

  function buildScenes() {
    const scenes = {};
    for (const [id, s] of Object.entries(cfg.escenas)) {
      scenes[id] = {
        type: 'equirectangular',
        panorama: resolve(s.imagen),
        title: s.nombre,
        yaw: s.vista?.yaw ?? 0,
        pitch: s.vista?.pitch ?? 0,
        hfov: s.vista?.hfov ?? 100,
        // Solo para fotos que no son 360° completas (por ejemplo panorámicas del móvil)
        ...(s.haov ? { haov: s.haov } : {}), ...(s.vaov ? { vaov: s.vaov } : {}), ...(s.vOffset ? { vOffset: s.vOffset } : {}),
        hotSpots: (s.puntos || []).map((p) => p.tipo === 'escena'
          ? { pitch: p.pitch, yaw: p.yaw, type: 'info', cssClass: 'hs', createTooltipFunc: navHotspot, createTooltipArgs: p, clickHandlerFunc: () => goTo(p.destino, p) }
          : { pitch: p.pitch, yaw: p.yaw, type: 'info', cssClass: 'hs', createTooltipFunc: infoHotspot, createTooltipArgs: p, clickHandlerFunc: () => openInfo(p) })
      };
    }
    return scenes;
  }

  /* ---------- UI ---------- */
  function fillProperty() {
    document.title = `${cfg.titulo || 'Tour virtual'} | Tour 360°`;
    $('propTitle').textContent = cfg.titulo || 'Tour virtual';
    $('propAddress').textContent = cfg.direccion || '';
    $('propPrice').textContent = cfg.precio || '';
    $('sheetTitle').textContent = cfg.titulo || '';
    $('sheetAddress').textContent = cfg.direccion || '';
    $('sheetPrice').textContent = cfg.precio || '';
    $('sheetDesc').textContent = cfg.descripcion || '';
    const ul = $('sheetFeatures'); ul.replaceChildren(...(cfg.caracteristicas || []).map((f) => el('li', null, f)));

    const c = cfg.contacto || {};
    const msg = encodeURIComponent(`Hola, me interesa el inmueble «${cfg.titulo || ''}» (${location.href.split('&preview')[0]}). ¿Podemos concertar una visita?`);
    const cta = $('sheetCta'); cta.replaceChildren();
    const add = (href, text, cls) => { const a = el('a', cls, text); a.href = href; if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } cta.append(a); };
    if (c.whatsapp) add(`https://wa.me/${String(c.whatsapp).replace(/\D/g, '')}?text=${msg}`, 'Escribir por WhatsApp', 'wa');
    if (c.telefono) add(`tel:${String(c.telefono).replace(/[^\d+]/g, '')}`, `Llamar ${c.telefono}`);
    if (c.web) add(c.web, 'Solicitar visita', 'primary');
    const main = $('ctaMain');
    if (c.whatsapp) { main.href = `https://wa.me/${String(c.whatsapp).replace(/\D/g, '')}?text=${msg}`; main.target = '_blank'; main.rel = 'noopener'; }
    else if (c.web) main.href = c.web;
    if (cfg.modelo3d) { $('btn3d').hidden = false; }
  }

  function buildRooms() {
    const wrap = $('rooms');
    wrap.replaceChildren();
    for (const [id, s] of Object.entries(cfg.escenas)) {
      const b = el('button', 'room-thumb');
      b.dataset.id = id;
      b.setAttribute('role', 'tab');
      b.style.backgroundImage = `url("${resolve(s.miniatura || s.imagen)}")`;
      b.append(el('span', null, s.nombre || id));
      b.addEventListener('click', () => { if (id !== current) goTo(id); });
      wrap.append(b);
    }
    if (Object.keys(cfg.escenas).length < 2) wrap.hidden = true;
  }

  function buildPlan() {
    if (!cfg.plano) { $('btnPlan').hidden = true; return; }
    $('planImg').src = resolve(cfg.plano);
    const canvas = $('planCanvas');
    for (const [id, s] of Object.entries(cfg.escenas)) {
      if (!s.posicionPlano) continue;
      const [x, y] = s.posicionPlano;
      const m = el('button', 'plan-marker');
      m.dataset.id = id; m.title = s.nombre || id; m.setAttribute('aria-label', s.nombre || id);
      m.style.left = x + '%'; m.style.top = y + '%';
      m.addEventListener('click', () => { if (id !== current) goTo(id); });
      canvas.append(m);
    }
    const cone = el('div', 'plan-cone'); cone.id = 'planCone'; canvas.append(cone);
    if (window.innerWidth > 760) $('plan').hidden = false;
    $('btnPlan').classList.toggle('active', !$('plan').hidden);
  }

  function updateCone() {
    const s = cfg.escenas[current];
    const cone = $('planCone');
    if (cone && s && s.posicionPlano && viewer) {
      cone.hidden = false;
      cone.style.left = s.posicionPlano[0] + '%';
      cone.style.top = s.posicionPlano[1] + '%';
      cone.style.transform = `rotate(${viewer.getYaw() + (s.nortePlano || 0)}deg)`;
    } else if (cone) cone.hidden = true;
    coneRaf = requestAnimationFrame(updateCone);
  }

  function onScene(id) {
    current = id;
    const s = cfg.escenas[id];
    $('roomName').textContent = s?.nombre || id;
    document.querySelectorAll('.room-thumb').forEach((b) => b.classList.toggle('active', b.dataset.id === id));
    document.querySelectorAll('.plan-marker').forEach((b) => b.classList.toggle('active', b.dataset.id === id));
    document.querySelector(`.room-thumb[data-id="${CSS.escape(id)}"]`)?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    $('infoCard').hidden = true;
    if (!isPreview) {
      const u = new URL(location.href); u.searchParams.set('p', slug); u.searchParams.set('s', id);
      history.replaceState(null, '', u);
    }
  }

  function bindTools() {
    $('btnRotate').addEventListener('click', () => {
      rotating = !rotating;
      $('btnRotate').classList.toggle('active', rotating);
      if (rotating) viewer.startAutoRotate(cfg.autorotacion || -1.5); else viewer.stopAutoRotate();
    });
    $('btnFull').addEventListener('click', () => viewer.toggleFullscreen());
    $('btnPlan').addEventListener('click', () => { $('plan').hidden = !$('plan').hidden; $('btnPlan').classList.toggle('active', !$('plan').hidden); if (!$('plan').hidden) $('sheet').hidden = true, $('btnInfo').classList.remove('active'); });
    $('planClose').addEventListener('click', () => { $('plan').hidden = true; $('btnPlan').classList.remove('active'); });
    $('btnInfo').addEventListener('click', () => { $('sheet').hidden = !$('sheet').hidden; $('btnInfo').classList.toggle('active', !$('sheet').hidden); if (!$('sheet').hidden) $('plan').hidden = true, $('btnPlan').classList.remove('active'); });
    $('sheetClose').addEventListener('click', () => { $('sheet').hidden = true; $('btnInfo').classList.remove('active'); });
    $('infoClose').addEventListener('click', () => { $('infoCard').hidden = true; });
    $('btn3d').addEventListener('click', () => { location.href = `3d.html?p=${encodeURIComponent(slug)}`; });
    $('btnShare').addEventListener('click', async () => {
      const url = location.href;
      if (navigator.share) { try { await navigator.share({ title: cfg.titulo, text: 'Mira este tour virtual 360°', url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
      try { await navigator.clipboard.writeText(url); toast('Enlace copiado'); } catch (e) { prompt('Copia el enlace:', url); }
    });
    if (matchMedia('(pointer: coarse)').matches && 'DeviceOrientationEvent' in window) {
      $('btnGyro').hidden = false;
      $('btnGyro').addEventListener('click', async () => {
        try {
          if (!gyroOn && typeof DeviceOrientationEvent.requestPermission === 'function') {
            const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') return toast('Permiso de movimiento denegado');
          }
          gyroOn = !gyroOn;
          if (gyroOn) viewer.startOrientation(); else viewer.stopOrientation();
          $('btnGyro').classList.toggle('active', gyroOn);
        } catch (e) { toast('Tu dispositivo no permite el giroscopio'); }
      });
    }
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { $('infoCard').hidden = true; $('sheet').hidden = true; $('btnInfo').classList.remove('active'); } });
  }

  async function init() {
    try { cfg = await loadConfig(); } catch (e) { return fail(e.message); }
    if (!cfg.escenas || !Object.keys(cfg.escenas).length) return fail('El tour no tiene escenas.');

    fillProperty();
    buildRooms();
    buildPlan();

    const requested = params.get('s');
    const first = cfg.escenas[requested] ? requested : (cfg.escenas[cfg.primeraEscena] ? cfg.primeraEscena : Object.keys(cfg.escenas)[0]);

    viewer = pannellum.viewer('pano', {
      default: {
        firstScene: first,
        sceneFadeDuration: 900,
        autoLoad: true,
        autoRotate: cfg.autorotacion || -1.5,
        autoRotateInactivityDelay: 6000,
        showControls: false,
        compass: false,
        friction: 0.12,
        minHfov: 45,
        maxHfov: 120,
        mouseZoom: true,
        keyboardZoom: true,
        strings: { loadingLabel: 'Cargando…', bylineLabel: '' }
      },
      scenes: buildScenes()
    });

    let firstLoad = true;
    viewer.on('load', () => {
      if (firstLoad) { firstLoad = false; $('loader').classList.add('done'); }
      if (!rotating) viewer.stopAutoRotate();
    });
    viewer.on('scenechange', onScene);
    viewer.on('error', (msg) => fail(`No se pudo cargar la imagen 360°: ${msg}`));
    onScene(first);
    bindTools();
    updateCone();
  }

  init();
})();
