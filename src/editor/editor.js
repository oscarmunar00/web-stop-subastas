// Fecha de la última vez que se pasaron los cambios del cliente a la web (2 ene 2027)
const APLICADOS_HASTA = '2027-01-02T02:10:00Z';
// STOP Subastas — modo edición de la vista previa (solo en el artefacto de Claude, nunca en la web de Hostinger).
// Óscar pulsa «Editar textos», cambia cualquier texto en la misma página y el cambio se guarda solo.
// Después le dice a Claude «aplica mis cambios»: Claude los pasa a contenido/*.json y publica.
// En Quiénes somos puede subir la foto de los dos socios en el despacho.
(() => {
  if (!window.claude || typeof window.claude.use !== 'function') return;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // Página: la ruta de la web real (sale del enlace canónico), igual en el artefacto y en stopsubastas.com.
  const pagina = (() => { try { return new URL($('link[rel=canonical]').href).pathname; } catch (e) { return location.pathname; } })();
  const limpio = (s) => (s || '').replace(/\s+/g, ' ').trim();
  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); };

  // Qué se puede editar: los bloques de texto de la página (no los legales, ni el cuestionario que se rellena solo,
  // ni el titular de la portada con la palabra que rota: ese se le pide a Claude).
  const SEL = 'main h1, main h2, main h3, main p, main li, main dt, main dd, main label, main summary .faq__q, main .btn, main .mas, main figcaption strong, main figcaption span, .banda h2, .banda p, .footer p, .footer li';
  const FUERA = '.legal, [data-panel="pregunta"], [data-panel="resultado"], [data-diag-texto], .hero__t, .rota, .notif, .form__err, .form__ok, .diag__steps, select, option, .intro, [hidden]';
  const editables = () => {
    const c = $$(SEL).filter((el) => !el.closest(FUERA) && limpio(el.innerText).length > 0);
    return c.filter((el) => !c.some((o) => o !== el && el.contains(o)));   // el bloque más pequeño
  };
  const ponerTexto = (el, txt) => {
    if (el.querySelector('svg, img')) {
      // Mantiene los iconos: el texto nuevo va en el primer trozo de texto y se vacían los demás.
      const nodos = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) if (n.nodeValue.trim()) nodos.push(n);
      if (!nodos.length) return;
      nodos[0].nodeValue = ' ' + txt + ' '; nodos.slice(1).forEach((x) => { x.nodeValue = ''; });
    } else el.textContent = txt;
  };

  // Estilos del modo edición (no tocan el diseño de la web)
  const css = document.createElement('style');
  css.textContent = `
  .ed-barra { position: fixed; left: 14px; bottom: 14px; z-index: 200; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; max-width: calc(100vw - 100px); padding: 8px; border-radius: 16px; background: #262626; color: #fff; font: 600 14px/1.3 Arial, sans-serif; box-shadow: 0 12px 30px -10px rgba(0,0,0,.5); }
  .ed-barra button { font: 700 14px/1 Arial, sans-serif; border: 0; border-radius: 10px; padding: 11px 14px; cursor: pointer; background: #fff; color: #262626; }
  .ed-barra button.ed-on { background: #831619; color: #fff; }
  .ed-barra .ed-estado { padding: 0 6px; color: rgba(255,255,255,.8); font-weight: 400; }
  .ed-barra .ed-estado:empty { display: none; }
  .ed-barra { padding: 6px; gap: 6px; }
  .ed-barra button { padding: 9px 12px; }
  @media (max-width: 899px) { .ed-barra .ed-pista { display: none; } .ed-barra { max-width: calc(100vw - 110px); } }
  .ed-lista .ed-cerrar { position: absolute; top: 10px; right: 10px; margin: 0; border: 0; font-size: 18px; line-height: 1; padding: 4px 8px; }
  .ed-lista { position: fixed; }
  .ed-barra .ed-estado b { color: #fff; }
  @media (max-width: 899px) { .ed-barra { bottom: calc(80px + env(safe-area-inset-bottom)); } .ed-lista { bottom: 142px !important; } }
  .ed-lista { position: fixed; left: 14px; bottom: 76px; z-index: 200; width: min(460px, calc(100vw - 28px)); max-height: 60vh; overflow: auto; padding: 16px; border-radius: 16px; background: #fff; color: #262626; font: 14px/1.45 Arial, sans-serif; box-shadow: 0 20px 50px -14px rgba(0,0,0,.45); border: 1px solid #e4e4e6; }
  .ed-lista h4 { margin: 0 0 10px; font: 700 15px Arial, sans-serif; }
  .ed-lista li { list-style: none; padding: 10px 0; border-top: 1px solid #eee; }
  .ed-lista del { color: #888; } .ed-lista ins { text-decoration: none; color: #831619; font-weight: 700; }
  .ed-lista button { margin-top: 6px; border: 1px solid #ccc; background: #fff; border-radius: 8px; padding: 5px 10px; cursor: pointer; font: 600 12px Arial, sans-serif; }
  .ed-lista p { margin: 0 0 8px; color: #555; }
  html.ed-modo [data-ed] { outline: 1.5px dashed rgba(131,22,25,.45); outline-offset: 3px; border-radius: 3px; cursor: text; }
  html.ed-modo [data-ed]:hover { outline-color: #831619; background: rgba(131,22,25,.05); }
  html.ed-modo [data-ed]:focus { outline: 2.5px solid #831619; background: #fff8f8; }
  [data-ed].ed-cambiado { box-shadow: inset 0 -3px 0 rgba(131,22,25,.35); }
  .ed-foto { position: absolute; inset: auto 14px 14px auto; z-index: 5; display: none; }
  html.ed-modo .ed-foto, [data-foto].ed-vacia .ed-foto { display: block; }
  .ed-foto label { display: inline-flex; align-items: center; gap: 8px; padding: 12px 16px; border-radius: 12px; background: #831619; color: #fff; font: 700 14px Arial, sans-serif; cursor: pointer; box-shadow: 0 10px 24px -10px rgba(0,0,0,.5); }
  .ed-foto input { position: absolute; width: 1px; height: 1px; opacity: 0; }
  .foto-socios.ed-con-foto { aspect-ratio: auto !important; }
  .foto-socios.ed-con-foto img { height: auto; }
  .foto-socios.ed-con-foto .foto-socios__pie { position: static; margin: 0; border-radius: 0; box-shadow: none; }
  .foto-socios.ed-con-foto .ed-foto, .foto-socios--portada .ed-foto { inset: 14px 14px auto auto; }
  .foto-desp .ed-foto { inset: auto 10px 10px auto; } .foto-desp .ed-foto label { padding: 9px 12px; font-size: 13px; }
  `;
  document.head.appendChild(css);

  (async () => {
    const db = await claude.use('db');
    if (!db) return;
    const cambios = db.collection('cambios');
    let mios = {};          // id → { original, nuevo }
    let modo = false;

    // 1. Marca los textos editables y guarda su texto original (antes de aplicar cambios guardados)
    const bloques = editables();
    bloques.forEach((el) => { el.dataset.ed = ''; el.dataset.edOrig = limpio(el.innerText); });

    // 2. Barra
    const barra = document.createElement('div');
    barra.className = 'ed-barra';
    barra.innerHTML = '<button type="button" class="ed-boton">✎ Editar textos</button><span class="ed-estado"></span><button type="button" class="ed-ver" hidden>Ver cambios</button>';
    document.body.appendChild(barra);
    const boton = $('.ed-boton', barra); const estado = $('.ed-estado', barra); const ver = $('.ed-ver', barra);
    let lista = null;
    const pintarEstado = () => {
      const n = Object.keys(mios).length;
      estado.innerHTML = modo ? '<span class="ed-pista">Pulsa un texto para cambiarlo. Se guarda solo.</span>' : '';
      ver.textContent = n ? `Ver cambios (${n})` : 'Ver cambios';
      ver.hidden = !n;
      if (lista) { if (n) pintarLista(); else cerrarLista(); }
    };
    const pintarLista = () => {
      const items = Object.entries(mios);
      lista.innerHTML = '<button type="button" class="ed-cerrar" aria-label="Cerrar">✕</button><h4>Tus cambios en esta página</h4><p>Cuando termines, dile a Claude «aplica mis cambios» y los pasará a la web.</p><ul></ul>';
      $('.ed-cerrar', lista).addEventListener('click', cerrarLista);
      const ul = $('ul', lista);
      if (!items.length) ul.innerHTML = '<li>Sin cambios.</li>';
      items.forEach(([id, c]) => {
        const li = document.createElement('li');
        const a = document.createElement('del'); a.textContent = c.original;
        const b = document.createElement('ins'); b.textContent = c.nuevo;
        const q = document.createElement('button'); q.type = 'button'; q.textContent = 'Deshacer este cambio';
        q.addEventListener('click', async () => {
          const el = bloques.find((x) => x.dataset.edOrig === c.original);
          if (el) { ponerTexto(el, c.original); el.classList.remove('ed-cambiado'); }
          delete mios[id]; pintarEstado();
          try { await cambios.doc(id).delete(); } catch (e) { estado.textContent = 'No se pudo deshacer. Inténtalo de nuevo.'; }
        });
        li.append(a, document.createElement('br'), b, document.createElement('br'), q);
        ul.appendChild(li);
      });
    };
    function cerrarLista() { if (lista) { lista.remove(); lista = null; } }
    document.addEventListener('click', (e) => { if (lista && e.target.isConnected && !lista.contains(e.target) && !barra.contains(e.target)) cerrarLista(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrarLista(); });
    ver.addEventListener('click', () => {
      if (lista) { cerrarLista(); return; }
      lista = document.createElement('div'); lista.className = 'ed-lista'; document.body.appendChild(lista); pintarLista();
    });

    const activar = (on) => {
      modo = on;
      document.documentElement.classList.toggle('ed-modo', on);
      boton.classList.toggle('ed-on', on);
      boton.textContent = on ? '✓ Terminar de editar' : '✎ Editar textos';
      bloques.forEach((el) => { if (on) el.setAttribute('contenteditable', 'plaintext-only'); else el.removeAttribute('contenteditable'); });
      pintarEstado();
    };
    boton.addEventListener('click', () => activar(!modo));
    // En modo edición, los enlaces y botones no navegan: se puede escribir en ellos
    document.addEventListener('click', (e) => { if (modo && e.target.closest('[data-ed]') && e.target.closest('a, button, summary')) e.preventDefault(); }, true);
    document.addEventListener('keydown', (e) => { if (modo && e.key === 'Enter' && e.target.closest('[data-ed]')) { e.preventDefault(); e.target.blur(); } });

    // 3. Guardar al salir de un texto
    document.addEventListener('focusout', async (e) => {
      const el = e.target.closest && e.target.closest('[data-ed]');
      if (!el || !modo) return;
      const original = el.dataset.edOrig; const nuevo = limpio(el.innerText);
      const id = hash(pagina + '|' + original);
      if (!nuevo || nuevo === original) {
        if (!nuevo) ponerTexto(el, original);
        el.classList.remove('ed-cambiado');
        if (mios[id]) { delete mios[id]; pintarEstado(); try { await cambios.doc(id).delete(); } catch (x) { /* nada */ } }
        return;
      }
      if (mios[id] && mios[id].nuevo === nuevo) return;
      mios[id] = { original, nuevo }; el.classList.add('ed-cambiado'); pintarEstado();
      try { await cambios.doc(id).set({ pagina, original, nuevo, fecha: new Date().toISOString(), estado: 'pendiente' }); }
      catch (x) { estado.textContent = 'No se pudo guardar este cambio. Vuelve a intentarlo.'; }
    });

    // 4. Al abrir la página, se ven los cambios ya guardados
    try {
      const snap = await cambios.where('pagina', '==', pagina).get();
      snap.docs.forEach((d) => {
        const c = d.data();
        if (c.estado !== 'pendiente') return;
        // Los cambios anteriores a la última vez que se aplicaron ya están en la web (o se descartaron): no se vuelven a pintar
        if (!c.fecha || c.fecha < APLICADOS_HASTA) return;
        const el = bloques.find((x) => x.dataset.edOrig === c.original);
        if (!el) return;
        ponerTexto(el, c.nuevo); el.classList.add('ed-cambiado');
        mios[d.id] = { original: c.original, nuevo: c.nuevo };
      });
    } catch (x) { /* sin cambios guardados */ }
    pintarEstado();

    // 5. Foto de los socios: en Quiénes somos (fotos/socios) y en la portada (fotos/portada; si no hay, usa la de socios)
    const assets = await claude.use('assets');
    for (const fig of document.querySelectorAll('[data-foto]')) {
      const cual = fig.dataset.foto;
      const fotoDoc = db.doc('fotos/' + cual);
      const mostrar = (url) => {
        if (!url || !url.startsWith('/_blob/')) return;
        let img = $('img', fig);
        if (!img) { img = document.createElement('img'); fig.insertBefore(img, fig.firstChild); }
        img.src = url; const hueco = $('.foto-socios__hueco, [data-hueco]', fig); img.alt = (hueco && hueco.getAttribute('aria-label')) || img.alt || 'Los socios de STOP Subastas';
        img.removeAttribute('width'); img.removeAttribute('height');
        const h = $('.foto-socios__hueco, [data-hueco]', fig); if (h) h.remove();
        fig.classList.add('ed-con-foto'); fig.classList.remove('ed-vacia');
      };
      if (assets) {
        const caja = document.createElement('div'); caja.className = 'ed-foto';
        const etq = fig.dataset.etq || 'Subir foto de los socios';
        caja.innerHTML = '<label>📷 <span>' + etq + '</span><input type="file" accept="image/jpeg,image/png,image/webp"></label>';
        fig.appendChild(caja);
        if (!$('img', fig)) fig.classList.add('ed-vacia');
        const input = $('input', caja); const txt = $('span', caja);
        input.addEventListener('change', async () => {
          const f = input.files && input.files[0]; if (!f) return;
          txt.textContent = 'Subiendo…';
          try {
            const a = await assets.upload(f);
            await fotoDoc.set({ id: a.id, url: a.url, nombre: f.name, fecha: new Date().toISOString(), estado: 'pendiente' });
            mostrar(a.url); txt.textContent = 'Cambiar foto';
          } catch (x) { txt.textContent = 'No se pudo subir. Prueba otra vez'; }
          input.value = '';
        });
      }
      try {
        let s = await fotoDoc.get();
        if (!s.exists && cual === 'portada') s = await db.doc('fotos/socios').get();
        if (s.exists) { mostrar(s.data().url); const t = $('.ed-foto span', fig); if (t) t.textContent = 'Cambiar foto'; } } catch (x) { /* sin foto */ }
    }
  })();
})();
