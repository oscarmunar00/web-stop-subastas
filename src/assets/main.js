// STOP Subastas — interacción. La web se puede leer entera sin JavaScript.
document.documentElement.classList.remove('no-js');
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const motionOk = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Apertura de la portada: el sello STOP tapa la pantalla y, al deslizar (rueda, dedo o teclado), crece y se abre
  // como una ventana octogonal hasta dejar ver la portada. La página no se mueve mientras tanto.
  // No se muestra si se prefiere sin movimiento, si se entra a un punto concreto (#…) o si la página ya estaba bajada.
  const intro = $('[data-intro]');
  if (intro) {
    const raiz = document.documentElement;
    if (!motionOk || location.hash || window.scrollY > 4) intro.remove();
    else {
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      raiz.classList.add('intro-on');
      const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
      let objetivo = 0; let p = 0; let raf = 0; let s0 = 200; let y0 = null; let hecho = false;
      // Logo completo (casa con el STOP y el nombre debajo, 782 × 382). La ventana nace en el octógono del STOP:
      // su centro está al 62,2 % del ancho y al 32,3 % del alto del logo, y mide el 25,2 % del ancho.
      let cx = 0; let cy = 0;
      const medir = () => {
        s0 = Math.round(lim(Math.min(innerWidth * .72, innerHeight * 1.1), 240, 480));
        intro.style.setProperty('--s0', s0 + 'px');
        cx = innerWidth / 2 + (.6222 - .5) * s0; cy = innerHeight / 2 + (.3234 - .5) * s0 * 382.2 / 782;
        intro.style.setProperty('--cx', cx.toFixed(1) + 'px'); intro.style.setProperty('--cy', cy.toFixed(1) + 'px');
      };
      const pintar = () => {
        const W = innerWidth; const H = innerHeight;
        const a0 = s0 * .2515 / 2 * .82;                                 // la ventana nace dentro del STOP del logo
        const dx = Math.max(cx, W - cx); const dy = Math.max(cy, H - cy);
        const aMax = Math.max(dx, dy, (dx + dy) / 1.4142) + 8;           // lo justo para cubrir la pantalla
        // Primero la vista se acerca a la señal STOP (zoom continuo); a partir de un tercio del recorrido se abre la
        // ventana dentro del octógono y crece con él hasta cubrir la pantalla.
        const ss = Math.pow(aMax * 1.35 / a0, p);                       // algo de margen: cubre antes de acabar
        const w = lim((p - .28) / .34); const suave = w * w * (3 - 2 * w);
        const a = a0 * ss * suave;
        intro.style.setProperty('--r', a.toFixed(1) + 'px');
        intro.style.setProperty('--ss', ss.toFixed(4));
        intro.style.setProperty('--so-baja', lim(p * 4).toFixed(3));
      };
      const fin = () => {
        if (hecho) return; hecho = true;
        raiz.classList.remove('intro-on');
        intro.remove();
        removeEventListener('wheel', rueda); removeEventListener('touchstart', toca); removeEventListener('touchmove', mueve); removeEventListener('keydown', tecla);
        window.scrollTo(0, 0);
      };
      const bucle = () => {
        p += (objetivo - p) * .085;
        if (Math.abs(objetivo - p) < .002) p = objetivo;
        pintar();
        if (p >= 1) return fin();
        raf = p === objetivo ? 0 : requestAnimationFrame(bucle);
      };
      // Pasado un poco, la apertura se completa sola (un gesto corto basta)
      const empuja = (d) => { objetivo = lim(objetivo + d); if (objetivo > .18) objetivo = 1; if (!raf) raf = requestAnimationFrame(bucle); };
      const rueda = (e) => { e.preventDefault(); const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY; empuja(d / (innerHeight * .8)); };
      const toca = (e) => { y0 = e.touches[0].clientY; };
      const mueve = (e) => { e.preventDefault(); if (y0 === null) return; const y = e.touches[0].clientY; empuja((y0 - y) / (innerHeight * .5)); y0 = y; };
      const tecla = (e) => {
        if (['ArrowDown', 'PageDown', ' ', 'End', 'Enter'].includes(e.key)) { e.preventDefault(); empuja(1); }
        else if (e.key === 'Tab') fin();
      };
      addEventListener('wheel', rueda, { passive: false });
      addEventListener('touchstart', toca, { passive: true });
      addEventListener('touchmove', mueve, { passive: false });
      addEventListener('keydown', tecla);
      intro.addEventListener('click', () => empuja(1));
      addEventListener('resize', () => { medir(); pintar(); });
      medir(); pintar();
    }
  }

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

  // Menú desplegable (arriba a la izquierda, en todas las pantallas)
  const btn = $('.menu-btn');
  const menu = $('#menu-movil');
  if (btn && menu) {
    const set = (open) => { btn.setAttribute('aria-expanded', String(open)); btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); menu.hidden = !open; };
    btn.addEventListener('click', () => set(menu.hidden));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); } });
    document.addEventListener('click', (e) => { if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) set(false); });
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  }

  // Hoja del juzgado: al tocarla (móvil) o hacer clic (ordenador) se amplía en el centro de la pantalla; al tocar otra
  // vez, deslizar o pulsar Esc vuelve a su sitio. En el móvil está pequeñita detrás del titular; en ordenador, al lado.
  const hojaBox = $('.hero__notif');
  const hojaIn = hojaBox && hojaBox.parentElement;
  if (hojaBox && hojaIn) {
    const movil = window.matchMedia('(max-width: 999px)');
    const raiz = document.documentElement;
    let abierta = false;
    const velo = document.createElement('div');
    velo.className = 'hoja-velo';
    velo.setAttribute('aria-hidden', 'true');
    hojaIn.appendChild(velo);
    // Anima del rectángulo «de» a la posición actual (técnica FLIP: solo transform)
    const hoja = $('.notif', hojaBox) || hojaBox;
    const hueco = document.createElement('div');
    hueco.setAttribute('aria-hidden', 'true');
    const anima = (de) => {
      hojaBox.style.transform = '';
      const a = hoja.getBoundingClientRect();
      hojaBox.style.transition = 'none';
      hojaBox.style.transformOrigin = '0 0';
      hojaBox.style.transform = `translate(${de.left - a.left}px, ${de.top - a.top}px) scale(${de.width / a.width}, ${de.height / a.height})`;
      hojaBox.getBoundingClientRect();
      hojaBox.style.transition = motionOk ? 'transform .45s cubic-bezier(.2, .8, .2, 1)' : 'none';
      hojaBox.style.transform = '';
    };
    const abrir = () => {
      const de = hoja.getBoundingClientRect();
      const z0 = parseFloat(getComputedStyle(hoja).zoom) || 1;
      const ancho = hojaBox.offsetWidth / z0, alto = hojaBox.offsetHeight / z0;
      const tope = movil.matches ? 1.15 : Math.max(1, 680 / ancho);
      const zg = Math.min((window.innerWidth - 32) / ancho, (window.innerHeight - 48) / alto, tope);
      hojaBox.style.setProperty('--zg', zg.toFixed(3));
      const w = ancho * zg, h = alto * zg;
      // En ordenador la hoja ocupa su columna: se deja un hueco del mismo tamaño para que el titular no se mueva
      if (!movil.matches) {
        hueco.style.width = hojaBox.offsetWidth + 'px'; hueco.style.height = hojaBox.offsetHeight + 'px';
        hojaBox.before(hueco);
        hoja.style.width = ancho + 'px'; hojaBox.style.width = 'auto';
      }
      hojaBox.classList.add('is-grande');
      raiz.classList.add('hoja-grande');
      hojaBox.style.left = Math.round((window.innerWidth - w) / 2) + 'px';
      hojaBox.style.top = Math.round(Math.max(16, (window.innerHeight - h) / 2)) + 'px';
      anima(de);
      abierta = true;
    };
    const cerrar = () => {
      if (!abierta) return;
      const de = hoja.getBoundingClientRect();
      hojaBox.classList.remove('is-grande');
      raiz.classList.remove('hoja-grande');
      hojaBox.style.left = ''; hojaBox.style.top = '';
      hueco.remove(); hoja.style.width = ''; hojaBox.style.width = '';
      anima(de);
      abierta = false;
    };
    hojaIn.addEventListener('click', (e) => {
      if (abierta) { e.preventDefault(); cerrar(); return; }
      if (e.target.closest('a, button, input, label, [contenteditable]')) return;
      const r = hojaBox.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) abrir();
    });
    window.addEventListener('scroll', cerrar, { passive: true });
    window.addEventListener('resize', cerrar);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
  }

  // Titular: la palabra tachada rota (el banco → el fondo buitre → el inversor) y la raya se dibuja en cada cambio.
  // Con «reducir movimiento» se queda fija en la primera, ya tachada.
  const rota = $('[data-rota]');
  if (rota && motionOk) {
    const palabras = $$('.tachado', rota);
    let actual = 0;
    document.documentElement.classList.add('js-rota');
    const tachar = (el) => setTimeout(() => el.classList.add('is-tachado'), 380);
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

  // Aparición suave al hacer scroll (solo lo que aún no está a la vista).
  if (motionOk && 'IntersectionObserver' in window) {
    const targets = $$('.sec__head, .perfiles > li, .datos > li, .faq-inicio .faq, .intro > div, .linea-tiempo > li, .roles > li, .equipo > li, .bloque, .checks, .cierre, .faq-tema, .socios > li, .carta, .red > div');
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
  // Antispam: se envían los milisegundos que la persona ha tenido abierta la página (no la hora de su reloj).
  const abierto = Date.now();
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
      $$('[data-form-t]', form).forEach((i) => { i.value = String(Date.now() - abierto); });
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

  // Portada: elegir caso. Al pulsar un caso se ven algunas de sus preguntas y el botón para empezar.
  const caso = $('[data-caso]');
  if (caso) {
    const tabs = $$('[data-caso-tab]', caso);
    const pista = $('[data-caso-pista]', caso);
    const ver = (id) => {
      tabs.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.casoTab === id)));
      $$('[data-caso-panel]', caso).forEach((p) => { p.hidden = p.dataset.casoPanel !== id; });
      if (pista) pista.hidden = true;
    };
    tabs.forEach((b, k) => {
      b.addEventListener('click', () => ver(b.dataset.casoTab));
      b.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!d) return;
        const n = tabs[(k + d + tabs.length) % tabs.length]; n.focus(); ver(n.dataset.casoTab);
      });
    });
  }

  // Cómo trabajamos: la barra avanza con el scroll y enciende los pasos 1 → 4 (quieta y completa si se prefiere sin movimiento).
  const proceso = $('[data-proceso]');
  if (proceso) {
    const items = $$('li:not(.proceso__barra)', proceso);
    const barra = $('.proceso__barra', proceso);
    const pintar = () => {
      const r = proceso.getBoundingClientRect();
      const av = motionOk ? Math.min(1, Math.max(0, (innerHeight * .8 - r.top) / (r.height + innerHeight * .2))) : 1;
      barra.style.setProperty('--avance', av.toFixed(3));
      items.forEach((li, i) => li.classList.toggle('is-on', av >= i / items.length + .02 || av === 1));
    };
    pintar();
    addEventListener('scroll', pintar, { passive: true });
    addEventListener('resize', pintar);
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
      if (quieto) return;
      const top = diag.getBoundingClientRect().top + window.scrollY - (header ? header.offsetHeight : 0) - 16;
      if (Math.abs(window.scrollY - top) > 40) window.scrollTo({ top, behavior: motionOk ? 'smooth' : 'auto' });
    };
    const solo = diag.dataset.solo;
    let quieto = false; // al cargar la página no se mueve la pantalla
    const elegir = () => { if (solo) return empezar(solo); perfil = null; mostrar('elegir', 1, 8); };
    const siguiente = () => { const P = D.perfiles[perfil]; if (i + 1 < P.preguntas.length) { i++; pregunta(); } else resultado(); };
    const boton = (html, cls = 'opcion') => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.innerHTML = html; return b; };
    const letra = (k) => `<span class="opcion__l">${String.fromCharCode(65 + k)}</span>`;

    // Si hay fecha (subasta o lanzamiento), una pregunta más: «¿Cuándo es?». Solo la ve quien tiene fecha.
    let cuando = null, enCuando = false;
    const preguntaCuando = () => {
      enCuando = true;
      const h = $('[data-diag-q]', diag);
      h.innerHTML = D.cuando.texto;
      const opts = $('[data-diag-opts]', diag);
      opts.innerHTML = ''; opts.className = 'diag__opts'; opts.setAttribute('aria-label', h.textContent);
      ayuda.hidden = true;
      $('[data-diag-progreso]', diag).textContent = 'Una última pregunta';
      D.cuando.respuestas.forEach((r, k) => {
        const b = boton(`${letra(k)}<span>${r.texto}</span>`);
        b.addEventListener('click', () => { cuando = r; enCuando = false; resultado(); });
        opts.appendChild(b);
      });
      h.focus({ preventScroll: true });
    };

    const pregunta = () => {
      enCuando = false;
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
        let n = 0;
        Q.respuestas.forEach((r, k) => {
          // 'si': la respuesta solo sale si antes se eligió otra concreta
          if (r.si && !(Array.isArray(resp[r.si[0]]) && resp[r.si[0]].includes(r.si[1]))) return;
          const b = boton(`${letra(n++)}<span>${r.texto}</span>`);
          if (Array.isArray(previa) && previa.includes(k)) b.classList.add('is-previa');
          b.addEventListener('click', () => { resp[i] = [k]; cuando = null; if (r.fin) { resp.length = i + 1; if (r.cuando && D.cuando) preguntaCuando(); else resultado(); } else siguiente(); });
          opts.appendChild(b);
        });
      }
      mostrar('pregunta', 2, 15 + (70 * i) / P.preguntas.length);
      panels.pregunta.style.animation = 'none'; void panels.pregunta.offsetWidth; panels.pregunta.style.animation = '';
      h.focus({ preventScroll: true });
      scrollArriba();
    };

    // Resultado (reglas en diagnostico.json): Particular → Urgente → Hay que verlo → A tiempo.
    const valorar = () => {
      const P = D.perfiles[perfil];
      const aTexto = (h) => { const e = document.createElement('div'); e.innerHTML = h; return e.textContent; };
      const elegidas = P.preguntas.map((Q, j) => (Array.isArray(resp[j]) ? resp[j].map((k) => Q.respuestas[k]) : []));
      const todas = elegidas.flat();
      const dudas = elegidas.filter((rs) => rs.some((r) => r.etiquetas.includes('nolose'))).length;
      const claveDuda = P.preguntas.some((Q, j) => Q.clave && elegidas[j].some((r) => r.etiquetas.includes('nolose')));
      const fin = todas.find((r) => r.fin);
      const fijado = [...todas].reverse().find((r) => r.resultado);
      const clave = P.resultados
        ? (fin ? fin.fin : fijado ? fijado.resultado : P.porDefecto)
        : todas.some((r) => r.fin === 'particular') ? 'particular'
        : todas.some((r) => r.nivel === 'urgente') ? 'urgente'
        : (claveDuda || dudas >= 2) ? 'verlo' : 'aTiempo';
      const extra = fin ? '' : todas.map((r) => (r.añadePor && r.añadePor[clave]) || r.añade).filter(Boolean).join('');
      // «Nos cuentas que eres el propietario, que tienes fecha de subasta y que te reclama un fondo.»
      const frases = [P.frase, ...todas.map((r) => r.frase), cuando && cuando.frase].filter(Boolean);
      const resumen = frases.length ? `${D.introResumen} ${frases.length > 1 ? frases.slice(0, -1).join(', que ') + ' y que ' + frases[frases.length - 1] : frases[0]}.` : '';
      const respuestas = P.preguntas.map((Q, j) => {
        const r = resp[j];
        const txt = r && !Array.isArray(r) ? r.anio : (r || []).map((k) => Q.respuestas[k].plano).join(', ');
        return resp[j] === undefined ? '' : `${j + 1}. ${Q.plano}\n   → ${txt || '—'}`;
      }).filter(Boolean).concat(cuando ? [`${resp.length + 1}. ${aTexto(D.cuando.texto)}\n   → ${aTexto(cuando.texto)}`] : []).join('\n');
      const aPlano = (h) => { const e = document.createElement('div'); e.innerHTML = h; return e.textContent; };
      return { clave, resumen, indicadores: aPlano(resumen), respuestas, extra, plazo: todas.some((r) => r.plazo) };
    };

    const resultado = () => {
      const P = D.perfiles[perfil];
      const v = valorar();
      const R = (P.resultados || D.resultados)[v.clave];
      $$('[data-diag-perfil]', diag).forEach((el) => { el.innerHTML = P.titulo; });
      $('[data-diag-rt]', diag).innerHTML = R.titulo;
      const res = $('[data-diag-resumen]', diag);
      res.innerHTML = v.clave === 'particular' ? '' : v.resumen; res.hidden = !res.innerHTML;
      $('[data-diag-texto]', diag).innerHTML = R.texto + v.extra + (P.resultados && !R.sinCierre ? P.cierre : '');
      $('[data-diag-pagina]', diag).href = P.pagina;
      panels.resultado.dataset.nivel = R.urgente ? 'urgente' : v.clave;
      const f = $('#form-diag');
      if (f) {
        $('[data-diag-situacion]', f).value = P.plano;
        $('[data-diag-valoracion]', f).value = R.nombre;
        $('[data-diag-indicadores]', f).value = v.indicadores;
        $('[data-diag-respuestas]', f).value = v.respuestas;
        $('[data-diag-cuando]', f).value = cuando ? cuando.asunto : v.plazo ? 'PLAZO JUDICIAL' : '';
        // Si ya se envió una cita antes, el formulario vuelve a estar disponible
        $$('.field, .form__row, .form__legal, button[type=submit]', f).forEach((el) => { el.hidden = false; });
        const okf = $('.form__ok', f); if (okf) okf.hidden = true;
      }
      mostrar('resultado', 3, 100);
      $('[data-diag-rt]', diag).focus({ preventScroll: true });
      scrollArriba();
    };
    const empezar = (id) => { if (!D.perfiles[id]) return elegir(); perfil = id; i = 0; resp = []; cuando = null; pregunta(); };

    $$('[data-elegir]', diag).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); empezar(a.dataset.elegir); }));
    $('[data-diag-atras]', diag).addEventListener('click', () => { if (enCuando) pregunta(); else if (i > 0) { i--; pregunta(); } else elegir(); });
    $$('[data-diag-reset]', diag).forEach((b) => b.addEventListener('click', () => { elegir(); scrollArriba(); }));

    const pre = new URLSearchParams(location.search).get('perfil');
    if (solo) { quieto = true; empezar(solo); quieto = false; }
    else if (pre && D.perfiles[pre]) empezar(pre); else elegir();
  }

  // Contacto desde la página de un caso: la situación llega ya elegida
  const sitPre = new URLSearchParams(location.search).get('situacion');
  if (sitPre) $$('select[name="situacion"] option[data-id]').forEach((o) => { if (o.dataset.id === sitPre) o.selected = true; });

  // Mapa de «Dónde estamos»: Google Maps se carga solo cuando el visitante pulsa «Ver el mapa» (sin cookies de
  // terceros antes de pedir permiso). Durante la visita se recuerda y el mapa sale directamente en las demás páginas.
  const mapas = $$('[data-mapa]');
  const cargarMapa = (m) => {
    if (m.classList.contains('is-cargado')) return;
    const f = document.createElement('iframe');
    f.src = m.dataset.mapa; f.title = m.dataset.titulo || 'Mapa'; f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade'; f.allowFullscreen = true;
    m.appendChild(f); m.classList.add('is-cargado');
  };
  let mapaVisto = false; try { mapaVisto = sessionStorage.getItem('mapa') === '1'; } catch (e) {}
  mapas.forEach((m) => {
    if (mapaVisto) cargarMapa(m);
    const b = $('.mapa__ver', m);
    if (b) b.addEventListener('click', () => { cargarMapa(m); try { sessionStorage.setItem('mapa', '1'); } catch (e) {} });
  });
})();
