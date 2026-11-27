// STOP Subastas — interacción mínima. La web funciona sin JavaScript.
document.documentElement.classList.remove('no-js');
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Cabecera con sombra al hacer scroll
  const header = $('#header');
  const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 4);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Menú móvil
  const btn = $('.menu-btn');
  const menu = $('#menu-movil');
  if (btn && menu) {
    const set = (open) => { btn.setAttribute('aria-expanded', String(open)); btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); menu.hidden = !open; };
    btn.addEventListener('click', () => set(menu.hidden));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); } });
    window.matchMedia('(min-width: 1001px)').addEventListener('change', (m) => m.matches && set(false));
  }

  // Aparición suave al hacer scroll. Solo se ocultan los bloques que aún no
  // están a la vista, así la página nunca se queda en blanco.
  const motionOk = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (motionOk && 'IntersectionObserver' in window) {
    const targets = $$('.sec__head, .grid > li, .cards > li, .profiles > li, .qs > li, .verbs__list > li, .roles > li, .commit > li, .keys > li, .plazos > li, .index > li, .phases, .wins__list > li, .why__list > li, .deal__copy, .split-viz, .stance__grid > div, .verify__in > *, .timeline > li, .block, .panel, .idcard');
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('rv-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    targets.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      const i = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
      el.style.setProperty('--d', Math.min(i, 5) * 70 + 'ms');
      el.classList.add('rv');
      io.observe(el);
    });
  }

  // Titular: la palabra tachada va rotando (el banco, un inversor, un fondo buitre).
  const rot = $('[data-rotator]');
  if (rot && motionOk) {
    const words = rot.dataset.words.split('|');
    let n = 0;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const cycle = async () => {
      await wait(2600);
      rot.classList.add('is-out');
      await wait(650);
      n = (n + 1) % words.length;
      rot.textContent = words[n];
      rot.classList.add('is-pre');
      rot.classList.remove('is-drawn', 'is-out');
      void rot.offsetWidth;
      rot.classList.remove('is-pre');
      await wait(700);
      rot.classList.add('is-drawn');
      cycle();
    };
    setTimeout(cycle, 900);
  }

  // Esquema del margen: alterna entre «sin nadie a tu lado» y «con STOP Subastas».
  $$('[data-viz]').forEach((viz) => {
    const say = $('[data-viz-say]', viz);
    const msg = {
      solo: 'Sin nadie a tu lado, casi todo el margen se lo quedan otros.',
      stop: 'Con nosotros, gran parte del margen vuelve a quien vive en la casa.',
    };
    const set = (mode) => {
      viz.dataset.mode = mode;
      $$('[data-viz-mode]', viz).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.vizMode === mode)));
      say.textContent = msg[mode];
    };
    $$('[data-viz-mode]', viz).forEach((b) => b.addEventListener('click', () => set(b.dataset.vizMode)));
    if (motionOk && 'IntersectionObserver' in window && viz.getBoundingClientRect().top > window.innerHeight) {
      set('solo');
      const io = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) { io.disconnect(); setTimeout(() => set('stop'), 1400); }
      }, { threshold: 0.6 });
      io.observe(viz);
    }
  });

  // Fases del procedimiento (pestañas accesibles)
  $$('[data-phases]').forEach((root) => {
    const tabs = $$('[role=tab]', root);
    const panels = $$('[role=tabpanel]', root);
    const select = (i, focus) => {
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; });
      panels.forEach((p, j) => p.toggleAttribute('data-hidden', i !== j));
      if (focus) tabs[i].focus();
      tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i));
      t.addEventListener('keydown', (e) => {
        const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (k) { e.preventDefault(); select((i + k + tabs.length) % tabs.length, true); }
        if (e.key === 'Home') { e.preventDefault(); select(0, true); }
        if (e.key === 'End') { e.preventDefault(); select(tabs.length - 1, true); }
      });
    });
  });

  // Buscador del glosario
  const q = $('[data-glos-search]');
  if (q) {
    const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
    const items = $$('[data-glos-item]');
    const secs = $$('[data-glos-sec]');
    const empty = $('[data-glos-empty]');
    q.addEventListener('input', () => {
      const v = norm(q.value);
      items.forEach((it) => { it.hidden = v && !it.dataset.k.includes(v); });
      let any = false;
      secs.forEach((s) => { const vis = $$('[data-glos-item]', s).some((i) => !i.hidden); s.hidden = !vis; any ||= vis; });
      empty.hidden = any;
    });
  }

  // Formulario de contacto: valida y prepara el correo.
  // PENDIENTE: conectar con el sistema de envío definitivo (servidor propio o servicio de formularios).
  const form = $('#form-contacto');
  if (form) {
    const err = $('.form__err', form);
    const ok = $('.form__ok', form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = $$('[required]', form).filter((f) => (f.type === 'radio' ? !form.querySelector(`[name="${f.name}"]:checked`) : f.type === 'checkbox' ? !f.checked : !f.value.trim()));
      $$('[aria-invalid]', form).forEach((f) => f.removeAttribute('aria-invalid'));
      if (bad.length) {
        bad.forEach((f) => f.setAttribute('aria-invalid', 'true'));
        err.textContent = 'Falta algún dato: revisa los campos marcados en rojo. Si lo prefieres, llámanos al 603 67 80 93.';
        err.hidden = false;
        bad[0].focus();
        return;
      }
      err.hidden = true;
      const d = new FormData(form);
      const lines = [
        ['Nombre', d.get('nombre')], ['Teléfono', d.get('telefono')], ['Correo', d.get('correo') || '—'],
        ['Quién es en la casa', d.get('quien')], ['Qué le ha llegado', d.get('llegado')],
        ['¿Fecha señalada?', d.get('fecha')], ['Provincia', d.get('provincia')], ['', ''], ['Mensaje', d.get('mensaje') || '—'],
      ].map(([k, v]) => (k ? `${k}: ${v}` : '')).join('\n');
      const subject = `Consulta web: ${d.get('llegado')} (${d.get('provincia')})`;
      window.location.href = `mailto:${form.dataset.mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines)}`;
      ok.hidden = false;
      ok.focus();
    });
  }
})();
