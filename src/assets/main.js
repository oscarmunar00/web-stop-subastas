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
    window.matchMedia('(min-width: 1280px)').addEventListener('change', (m) => m.matches && set(false));
  }

  // Titular: la palabra tachada rota (el banco → el fondo buitre → el inversor) y la raya se dibuja en cada cambio.
  // Con «reducir movimiento» se queda fija en la primera, ya tachada.
  const rota = $('[data-rota]');
  if (rota && motionOk) {
    const palabras = $$('.tachado', rota);
    let actual = 0;
    document.documentElement.classList.add('js-rota');
    const tachar = (el) => setTimeout(() => el.classList.add('is-tachado'), 560);
    tachar(palabras[0]);
    if (palabras.length > 1) {
      setInterval(() => {
        if (document.hidden) return;
        palabras[actual].classList.remove('is-on', 'is-tachado');
        actual = (actual + 1) % palabras.length;
        palabras[actual].classList.add('is-on');
        tachar(palabras[actual]);
      }, 2500);
    }
  }

  // Hoja del juzgado: la escena (subrayado, sello, golpe) empieza cuando la hoja se ve.
  // En ordenador, la hoja se inclina un poco hacia el ratón, como un papel sobre la mesa.
  const hoja = $('.hero__notif');
  if (hoja) {
    if ('IntersectionObserver' in window) {
      const vio = new IntersectionObserver(([e]) => { if (e.isIntersecting) { hoja.classList.add('actua'); vio.disconnect(); } }, { threshold: .65 });
      vio.observe(hoja);
    } else hoja.classList.add('actua');
    const notif = $('[data-notif]', hoja);
    const hero = hoja.closest('.h');
    if (notif && hero && motionOk && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      let raf = 0;
      hero.addEventListener('pointermove', (e) => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const r = notif.getBoundingClientRect();
          const x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2)));
          const y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (innerHeight / 2)));
          notif.classList.add('inclina');
          notif.style.setProperty('--ry', (x * 6).toFixed(2) + 'deg');
          notif.style.setProperty('--rx', (-y * 4).toFixed(2) + 'deg');
        });
      });
      hero.addEventListener('pointerleave', () => { notif.style.setProperty('--ry', '0deg'); notif.style.setProperty('--rx', '0deg'); });
    }
  }

  // Aparición suave al hacer scroll (solo lo que aún no está a la vista).
  if (motionOk && 'IntersectionObserver' in window) {
    const targets = $$('.sec__head, .perfiles > li, .linea-tiempo > li, .roles > li, .equipo > li, .bloque, .checks, .faq-tema, .carta, .red > div, .red__datos > li, .faq-mas').filter((el) => !el.closest('[data-vis]'));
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

  // Secciones con entrada propia (portada): al verse, la tinta se posa. Lo que ya está a la vista al cargar no se oculta.
  // Las cifras reales (+15, +25 años) cuentan hasta su valor.
  const vis = $$('[data-vis]');
  if (vis.length && motionOk && 'IntersectionObserver' in window) {
    const contar = (el) => {
      const m = el.textContent.match(/^(\D*)(\d+)(.*)$/s);
      if (!m) return;
      const fin = Number(m[2]); const t0 = performance.now(); const dur = 1100;
      const paso = (t) => {
        const k = Math.min(1, (t - t0) / dur); const e = 1 - Math.pow(1 - k, 3);
        el.textContent = m[1] + Math.round(fin * e) + m[3];
        if (k < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    };
    const mostrar = (el) => {
      el.classList.add('vis');
      $$('.hechos strong', el).forEach((n, i) => setTimeout(() => contar(n), 250 + i * 120));
    };
    $$('[data-vis] .casos, [data-vis] .hechos ul, [data-vis] .faq').forEach((l) => [...l.children].forEach((h, k) => h.style.setProperty('--k', k)));
    const vio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { mostrar(e.target); vio.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    vis.forEach((el) => { if (el.getBoundingClientRect().top < innerHeight * .88) el.classList.add('vis'); else vio.observe(el); });
    document.documentElement.classList.add('vis-on');
  }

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

  // Escenas de la portada ligadas al scroll (sin librerías; solo variables CSS que mueven transform, opacity y clip-path).
  // 1. Sello → ventana: el sello STOP cae sobre el grafito y, al bajar, se abre como un octógono a la luz.
  // 2. Pasos: en ordenador la sección se queda fija y los cuatro pasos pasan en horizontal.
  // 3. Cierre: la frase se enciende palabra a palabra.
  // Con «reducir movimiento» no se activa nada y todo se ve quieto (html sin .esc-on).
  const escStop = $('[data-escena="stop"]');
  const escPasos = $('[data-escena="pasos"]');
  const escCierre = $('[data-escena="cierre"]');
  if ((escStop || escPasos || escCierre) && motionOk) {
    document.documentElement.classList.add('esc-on');
    const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const ancho = matchMedia('(min-width: 1000px) and (min-height: 560px)');
    const pista = escPasos && $('.pasos__pista', escPasos);
    const pasosLi = escPasos ? $$('.paso', escPasos) : [];
    const pals = escCierre ? $$('.pal', escCierre) : [];
    if (escCierre) $('.cierre__t', escCierre).style.setProperty('--n', pals.length);
    let recorrido = 0; let s0 = 200; let tick = 0;
    const medir = () => {
      const W = innerWidth; const H = innerHeight;
      if (escStop) { s0 = Math.round(lim(W * .26, 150, 250)); escStop.style.setProperty('--s0', s0 + 'px'); }
      if (escPasos) {
        const horiz = ancho.matches;
        escPasos.classList.toggle('horiz', horiz);
        pista.style.transform = '';
        recorrido = horiz ? Math.max(0, pista.scrollWidth - W) : 0;
        escPasos.style.height = horiz ? (H + recorrido) + 'px' : '';
      }
    };
    const pintar = () => {
      tick = 0;
      const W = innerWidth; const H = innerHeight;
      if (escStop) {
        const r = escStop.getBoundingClientRect();
        if (r.top < H * .6) escStop.classList.add('cae');
        if (r.bottom > 0 && r.top < H) {
          const p = lim(-r.top / (r.height - H));
          const a0 = s0 * 64 / 140;                                        // el octógono del sello, en px
          const aMax = Math.max(W / 2, H / 2, (W + H) / 2 / 1.4142) + 6;   // lo justo para cubrir la pantalla
          const e = lim((p - .08) / .6);
          const w0 = a0 * .82;                                             // la ventana nace dentro del sello
          const a = e <= 0 ? 0 : w0 + (aMax - w0) * e * e;
          escStop.style.setProperty('--r', (e >= 1 ? aMax + 60 : a).toFixed(1) + 'px');
          escStop.style.setProperty('--ss', (e <= 0 ? 1 : a / w0).toFixed(3));
          escStop.style.setProperty('--so', lim(1 - e * 2.4).toFixed(3));
          escStop.style.setProperty('--to', lim((p - .52) / .24).toFixed(3));
        }
      }
      if (escPasos) {
        const r = escPasos.getBoundingClientRect();
        if (r.bottom > 0 && r.top < H) {
          let p;
          if (recorrido) { p = lim(-r.top / (r.height - H)); pista.style.transform = `translate3d(${(-p * recorrido).toFixed(1)}px,0,0)`; }
          else p = lim((H * .7 - r.top) / r.height);
          escPasos.style.setProperty('--p', p.toFixed(3));
          pasosLi.forEach((li) => { const b = li.getBoundingClientRect(); li.classList.toggle('is-on', recorrido ? b.left < W * .66 : b.top < H * .62); });
        }
      }
      if (escCierre) {
        const r = escCierre.getBoundingClientRect();
        if (r.bottom > 0 && r.top < H) escCierre.style.setProperty('--p', lim((H * .92 - r.top) / (H * .62)).toFixed(3));
      }
    };
    const pedir = () => { if (!tick) tick = requestAnimationFrame(pintar); };
    medir(); pintar();
    addEventListener('scroll', pedir, { passive: true });
    addEventListener('resize', () => { medir(); pintar(); });
    if (document.fonts) document.fonts.ready.then(() => { medir(); pintar(); });
  }

  // Cuestionario de «Tu situación»: elegir caso → preguntas (una por pantalla) → resultado → datos de contacto.
  // La puntuación interna se calcula aquí con las reglas de diagnostico.json y solo viaja en el formulario.
  const diag = $('[data-diag]');
  const datosEl = $('#diag-datos');
  if (diag && datosEl) {
    const D = JSON.parse(datosEl.textContent);
    const T = D.textos;
    const panels = Object.fromEntries($$('[data-panel]', diag).map((p) => [p.dataset.panel, p]));
    const steps = $$('.diag__steps li', diag);
    const bar = $('[data-diag-bar]', diag);
    const ayuda = $('[data-diag-ayuda]', diag);
    let perfil = null;
    let i = 0;
    let resp = [];   // por pregunta: lista de índices elegidos, o { anio } si escribió el año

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
      if (Math.abs(window.scrollY - top) > 40) window.scrollTo({ top, behavior: motionOk ? 'smooth' : 'auto' });
    };
    const elegir = () => { perfil = null; mostrar('elegir', 1, 8); };
    const siguiente = () => { const P = D.perfiles[perfil]; if (i + 1 < P.preguntas.length) { i++; pregunta(); } else resultado(); };
    const boton = (html, cls = 'opcion') => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.innerHTML = html; return b; };
    const letra = (k) => `<span class="opcion__l">${String.fromCharCode(65 + k)}</span>`;

    const pregunta = () => {
      const P = D.perfiles[perfil];
      const Q = P.preguntas[i];
      $$('[data-diag-perfil]', diag).forEach((el) => { el.innerHTML = P.titulo; });
      $('[data-diag-progreso]', diag).textContent = T.progreso.replace('{n}', i + 1).replace('{total}', P.preguntas.length);
      const h = $('[data-diag-q]', diag);
      h.innerHTML = Q.texto;
      const opts = $('[data-diag-opts]', diag);
      opts.innerHTML = '';
      opts.setAttribute('aria-label', h.textContent);
      opts.className = 'diag__opts' + (Q.tipo === 'varias' ? ' diag__opts--varias' : '');
      ayuda.hidden = Q.tipo !== 'varias';
      ayuda.innerHTML = Q.tipo === 'varias' ? T.varias : '';
      const previa = resp[i];

      if (Q.tipo === 'año') {
        // El visitante escribe el año; también puede contestar «No lo sé».
        const fila = document.createElement('div');
        fila.className = 'opcion-anio';
        const idIn = `diag-anio-${i}`;
        fila.innerHTML = `<label for="${idIn}" class="visually-hidden">${T.anio}</label><input id="${idIn}" type="text" inputmode="numeric" maxlength="4" placeholder="${T.anio}" autocomplete="off">`;
        const input = $('input', fila);
        const seguir = boton(T.continuar, 'btn btn--granate');
        const valido = () => /^(19|20)\d\d$/.test(input.value.trim()) && Number(input.value) <= new Date().getFullYear();
        if (previa && previa.anio) input.value = previa.anio;
        seguir.disabled = !valido();
        input.addEventListener('input', () => { input.value = input.value.replace(/\D/g, '').slice(0, 4); seguir.disabled = !valido(); });
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && valido()) seguir.click(); });
        seguir.addEventListener('click', () => { resp[i] = { anio: input.value.trim() }; siguiente(); });
        fila.appendChild(seguir);
        opts.appendChild(fila);
        Q.respuestas.forEach((r, k) => {
          const b = boton(`${letra(k)}<span>${r.texto}</span>`);
          b.addEventListener('click', () => { resp[i] = [k]; siguiente(); });
          opts.appendChild(b);
        });
      } else if (Q.tipo === 'varias') {
        // Varias respuestas; «No lo sé» es excluyente.
        const elegidas = new Set(Array.isArray(previa) ? previa : []);
        const seguir = boton(T.continuar, 'btn btn--granate diag__seguir');
        const pintar = () => {
          $$('.opcion', opts).forEach((b, k) => b.setAttribute('aria-pressed', String(elegidas.has(k))));
          seguir.disabled = !elegidas.size;
        };
        Q.respuestas.forEach((r, k) => {
          const exclusiva = r.etiquetas.includes('nolose');
          const b = boton(`<span class="opcion__l opcion__l--check" aria-hidden="true"></span><span>${r.texto}</span>`);
          b.addEventListener('click', () => {
            if (elegidas.has(k)) elegidas.delete(k);
            else {
              if (exclusiva) elegidas.clear();
              else Q.respuestas.forEach((x, j) => { if (x.etiquetas.includes('nolose')) elegidas.delete(j); });
              elegidas.add(k);
            }
            pintar();
          });
          opts.appendChild(b);
        });
        seguir.addEventListener('click', () => { resp[i] = [...elegidas].sort(); siguiente(); });
        opts.appendChild(seguir);
        pintar();
      } else {
        Q.respuestas.forEach((r, k) => {
          const b = boton(`${letra(k)}<span>${r.texto}</span>`);
          if (Array.isArray(previa) && previa.includes(k)) b.classList.add('is-previa');
          b.addEventListener('click', () => { resp[i] = [k]; siguiente(); });
          opts.appendChild(b);
        });
      }
      mostrar('pregunta', 2, 15 + (70 * i) / P.preguntas.length);
      panels.pregunta.style.animation = 'none'; void panels.pregunta.offsetWidth; panels.pregunta.style.animation = '';
      h.focus({ preventScroll: true });
      scrollArriba();
    };

    // Puntuación interna (reglas en diagnostico.json → «puntuacion»). El visitante no la ve.
    const valorar = () => {
      const P = D.perfiles[perfil];
      const R = D.puntuacion;
      const etiquetas = [];
      let dudas = 0;
      P.preguntas.forEach((Q, j) => {
        const r = resp[j];
        if (!Array.isArray(r)) return;
        const et = r.flatMap((k) => Q.respuestas[k].etiquetas);
        if (et.includes('nolose') || et.includes('otra')) dudas++;
        etiquetas.push(...et);
      });
      const tiene = (x) => etiquetas.includes(x);
      const num = (pref) => { const e = etiquetas.find((x) => x.startsWith(pref)); return e ? Number(e.slice(pref.length)) : null; };
      const deuda = num('deuda-hasta:');
      const valor = num('valor-desde:');
      const patrimonio = tiene('patrimonio') || (deuda !== null && valor !== null && valor >= deuda);
      const urgencia = tiene('urgencia-alta') ? 'alta' : tiene('urgencia-media') ? 'media' : 'baja';
      const acreedor = tiene('acreedor-fondo') ? 'fondo o gestora' : tiene('acreedor-banco') ? 'banco original' : tiene('acreedor-particular') ? 'particular' : 'sin dato';
      const capacidad = tiene('capacidad-si') ? 'sí' : tiene('capacidad-no') ? 'ahora no' : 'sin dato';
      const encajeBajo = tiene('vacia') && tiene('capacidad-no');
      const puntos = Object.entries(R.puntos).reduce((n, [k, v]) => n + ((k === 'patrimonio' ? patrimonio : tiene(k)) ? v : 0), 0);
      const proporcion = dudas / P.preguntas.length;
      const clave = encajeBajo ? 'casoParticular'
        : urgencia === 'alta' ? 'prioritario'
        : proporcion >= R.casoParticularDesde ? 'casoParticular'
        : puntos >= R.interesanteDesde ? 'interesante' : 'seguimiento';
      const indicadores = [`Urgencia: ${urgencia}`, `Patrimonio a proteger: ${patrimonio ? 'sí' : 'no'}`, `Acreedor: ${acreedor}`, `Capacidad de pago: ${capacidad}`,
        `Encaje: ${encajeBajo ? 'bajo (vivienda vacía y sin capacidad de pago)' : 'normal'}`, `Puntos: ${puntos}`, `«No lo sé» u «Otra»: ${dudas} de ${P.preguntas.length}`].join(' · ');
      const respuestas = P.preguntas.map((Q, j) => {
        const r = resp[j];
        const txt = r && !Array.isArray(r) ? r.anio : (r || []).map((k) => Q.respuestas[k].plano).join(', ');
        return `${j + 1}. ${Q.plano}\n   → ${txt || '—'}`;
      }).join('\n');
      return { clave, indicadores, respuestas };
    };

    const resultado = () => {
      const P = D.perfiles[perfil];
      const v = valorar();
      const R = D.resultados[v.clave];
      $$('[data-diag-perfil]', diag).forEach((el) => { el.innerHTML = P.titulo; });
      $('[data-diag-texto]', diag).innerHTML = R.texto;
      $('[data-diag-pagina]', diag).href = P.pagina;
      const f = $('#form-diag');
      if (f) {
        $('[data-diag-situacion]', f).value = P.plano;
        $('[data-diag-valoracion]', f).value = R.nombre;
        $('[data-diag-indicadores]', f).value = v.indicadores;
        $('[data-diag-respuestas]', f).value = v.respuestas;
      }
      mostrar('resultado', 3, 100);
      $('[data-diag-rt]', diag).focus({ preventScroll: true });
      scrollArriba();
    };
    const empezar = (id) => { if (!D.perfiles[id]) return elegir(); perfil = id; i = 0; resp = []; pregunta(); };

    $$('[data-elegir]', diag).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); empezar(a.dataset.elegir); }));
    $('[data-diag-atras]', diag).addEventListener('click', () => { if (i > 0) { i--; pregunta(); } else elegir(); });
    $$('[data-diag-reset]', diag).forEach((b) => b.addEventListener('click', () => { elegir(); scrollArriba(); }));

    const pre = new URLSearchParams(location.search).get('perfil');
    if (pre && D.perfiles[pre]) empezar(pre); else elegir();
  }
})();
