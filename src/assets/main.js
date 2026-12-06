// STOP Subastas — interacción. La web se puede leer entera sin JavaScript.
document.documentElement.classList.remove('no-js');
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const motionOk = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Cabecera con línea al hacer scroll + barra de cita en móvil
  const header = $('#header');
  const barra = $('.barra-movil');
  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 4);
    if (barra) {
      const finPagina = window.innerHeight + y > document.body.scrollHeight - 420;
      barra.classList.toggle('is-visible', y > 520 && !finPagina);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Menú móvil
  const btn = $('.menu-btn');
  const menu = $('#menu-movil');
  if (btn && menu) {
    const set = (open) => { btn.setAttribute('aria-expanded', String(open)); btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); menu.hidden = !open; };
    btn.addEventListener('click', () => set(menu.hidden));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); } });
    window.matchMedia('(min-width: 1140px)').addEventListener('change', (m) => m.matches && set(false));
  }

  // Titular: la raya del tachado se dibuja al cargar.
  const tachar = $('[data-tachar]');
  if (tachar && motionOk) {
    document.documentElement.classList.add('js-tachar');
    setTimeout(() => tachar.classList.add('is-tachado'), 550);
  }

  // Boceto «Notificación»: el sello de STOP Subastas cae sobre el papel.
  const sello = $('.notif__sello');
  const ponerSello = () => {
    if (!sello || !motionOk || !sello.offsetParent) return;
    document.documentElement.classList.add('js-sello');
    sello.classList.remove('is-puesto');
    void sello.offsetWidth;
    setTimeout(() => sello.classList.add('is-puesto'), 500);
  };
  ponerSello();

  // Aparición suave al hacer scroll (solo lo que aún no está a la vista).
  if (motionOk && 'IntersectionObserver' in window) {
    const targets = $$('.sec__head, .perfiles > li, .datos > li, .pasos-linea > li, .faq-inicio .faq, .intro > div, .linea-tiempo > li, .roles > li, .equipo > li, .bloque, .checks, .cierre__in, .faq-tema');
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('rv-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    targets.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      const i = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
      el.style.setProperty('--d', Math.min(i, 4) * 80 + 'ms');
      el.classList.add('rv');
      io.observe(el);
    });
  }

  // Selector de bocetos de portada (vista previa): cambia sin recargar.
  $$('.bocetos a').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const v = a.dataset.variante;
    document.documentElement.setAttribute('data-v', v);
    try { history.replaceState(null, '', v === '1' ? location.pathname : `${location.pathname}?v=${v}`); } catch (x) { /* vista previa en un marco */ }
    ponerSello();
  }));

  // Buscador de preguntas frecuentes
  const q = $('[data-faq-buscar]');
  if (q) {
    const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
    const vacio = $('[data-faq-vacio]');
    q.addEventListener('input', () => {
      const v = norm(q.value);
      let alguna = false;
      $$('[data-faq-tema]').forEach((tema) => {
        let visibles = 0;
        $$('[data-faq-item]', tema).forEach((it) => {
          const ok = !v || norm(it.textContent).includes(v);
          it.hidden = !ok;
          if (ok) visibles++;
          if (v && ok) it.open = true;
        });
        tema.hidden = !visibles;
        alguna ||= visibles > 0;
      });
      vacio.hidden = alguna;
    });
  }

  // Formularios de cita: validan y envían a enviar.php (script propio en Hostinger).
  // Sin JavaScript, el formulario se envía igual y enviar.php muestra una página de respuesta.
  const abierto = String(Date.now());
  $$('[data-form-t]').forEach((i) => { i.value = abierto; });
  $$('[data-form-cita]').forEach((form) => {
    const err = $('.form__err', form);
    const ok = $('.form__ok', form);
    const boton = $('button[type=submit]', form);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const bad = $$('[required]', form).filter((f) => (f.type === 'checkbox' ? !f.checked : !f.value.trim()));
      $$('[aria-invalid]', form).forEach((f) => f.removeAttribute('aria-invalid'));
      if (bad.length) {
        bad.forEach((f) => f.setAttribute('aria-invalid', 'true'));
        err.textContent = form.dataset.err;
        err.hidden = false;
        bad[0].focus();
        return;
      }
      err.hidden = true;
      const txt = boton.innerHTML;
      boton.disabled = true;
      boton.textContent = form.dataset.enviando;
      try {
        const r = await fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
        const j = await r.json();
        if (!j.ok) { err.textContent = j.mensaje || form.dataset.errEnvio; err.hidden = false; return; }
        form.reset();
        $$('.field, .form__row, .form__legal, button[type=submit]', form).forEach((el) => { el.hidden = true; });
        ok.hidden = false;
        ok.focus();
      } catch (x) {
        err.textContent = form.dataset.errEnvio;
        err.hidden = false;
      } finally {
        boton.disabled = false;
        boton.innerHTML = txt;
      }
    });
  });

  // Diagnóstico de «Tu situación»: elegir caso → preguntas → resultado.
  const diag = $('[data-diag]');
  const datosEl = $('#diag-datos');
  if (diag && datosEl) {
    const D = JSON.parse(datosEl.textContent);
    const panels = Object.fromEntries($$('[data-panel]', diag).map((p) => [p.dataset.panel, p]));
    const steps = $$('.diag__steps li', diag);
    const bar = $('[data-diag-bar]', diag);
    const formSel = $('#form-diag select[name=situacion]');
    let perfil = null;
    let i = 0;
    let respuestas = [];

    const mostrar = (nombre, paso, pct) => {
      Object.entries(panels).forEach(([k, p]) => { p.hidden = k !== nombre; });
      steps.forEach((s, j) => {
        s.classList.toggle('hecho', j + 1 < paso);
        if (j + 1 === paso) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current');
      });
      bar.style.setProperty('--p', pct + '%');
    };
    const scrollArriba = () => {
      const top = diag.getBoundingClientRect().top + window.scrollY - (header ? header.offsetHeight : 0) - 16;
      if (window.scrollY > top) window.scrollTo({ top, behavior: motionOk ? 'smooth' : 'auto' });
    };
    const elegir = () => { perfil = null; mostrar('elegir', 1, 8); };
    const pregunta = () => {
      const P = D.perfiles[perfil];
      if (!P.preguntas.length) return resultado();
      const Q = P.preguntas[i];
      $$('[data-diag-perfil]', diag).forEach((el) => { el.innerHTML = P.titulo; });
      $('[data-diag-progreso]', diag).textContent = D.progreso.replace('{n}', i + 1).replace('{total}', P.preguntas.length);
      const h = $('[data-diag-q]', diag);
      h.innerHTML = Q.texto;
      const opts = $('[data-diag-opts]', diag);
      opts.innerHTML = '';
      opts.setAttribute('aria-label', h.textContent);
      Q.respuestas.forEach((r, k) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'opcion';
        b.innerHTML = `<span class="opcion__l">${String.fromCharCode(65 + k)}</span><span>${r.texto}</span>`;
        b.addEventListener('click', () => {
          respuestas[i] = k;
          if (i + 1 < P.preguntas.length) { i++; pregunta(); } else resultado();
        });
        opts.appendChild(b);
      });
      mostrar('pregunta', 2, 15 + (70 * i) / P.preguntas.length);
      panels.pregunta.style.animation = 'none'; void panels.pregunta.offsetWidth; panels.pregunta.style.animation = '';
      h.focus({ preventScroll: true });
      scrollArriba();
    };
    const resultado = () => {
      const P = D.perfiles[perfil];
      $$('[data-res]', diag).forEach((el) => { el.innerHTML = P.resultado[el.dataset.res] || ''; });
      $$('[data-diag-perfil]', diag).forEach((el) => { el.innerHTML = P.titulo; });
      const notas = respuestas.map((k, j) => P.preguntas[j] && P.preguntas[j].respuestas[k] && P.preguntas[j].respuestas[k].nota).filter(Boolean);
      $('[data-diag-notas]', diag).hidden = !notas.length;
      $('[data-diag-notas-in]', diag).innerHTML = notas.join('');
      $('[data-diag-pagina]', diag).href = P.pagina;
      if (formSel) { const o = formSel.querySelector(`option[data-id="${perfil}"]`); if (o) formSel.value = o.value; }
      mostrar('resultado', 3, 100);
      $('[data-diag-rt]', diag).focus({ preventScroll: true });
      scrollArriba();
    };
    const empezar = (id) => { if (!D.perfiles[id]) return elegir(); perfil = id; i = 0; respuestas = []; pregunta(); };

    $$('[data-elegir]', diag).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); empezar(a.dataset.elegir); }));
    $('[data-diag-atras]', diag).addEventListener('click', () => { if (i > 0) { i--; pregunta(); } else elegir(); });
    $$('[data-diag-reset]', diag).forEach((b) => b.addEventListener('click', () => { elegir(); scrollArriba(); }));

    const pre = new URLSearchParams(location.search).get('perfil');
    if (pre && D.perfiles[pre]) empezar(pre); else elegir();
  }
})();
