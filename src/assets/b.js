// Propuesta B de portada (solo vista previa): tachado de la lista, índice lateral, proceso que avanza con el scroll
// y preguntas en pestañas. Si el visitante prefiere menos movimiento, todo aparece quieto.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const motionOk = !matchMedia('(prefers-reduced-motion: reduce)').matches;

  const listo = () => {
    // Fondos buitre, inversores oportunistas, empresas de desocupación: se tachan y entra «Ahora tú también…»
    const frente = $('[data-b-frente]');
    if (frente && motionOk) {
      document.documentElement.classList.add('js-b');
      setTimeout(() => frente.classList.add('is-on'), 400);
    }

    // Índice lateral: aparece pasada la portada y marca la sección en la que estás
    const indice = $('.b-indice');
    const hero = $('.b-hero');
    if (indice && 'IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => indice.classList.toggle('is-visible', !e.isIntersecting), { threshold: .1 }).observe(hero);
      const enlaces = $$('[data-b-ind]', indice);
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) enlaces.forEach((a) => a.classList.toggle('is-on', a.dataset.bInd === e.target.id));
      }), { rootMargin: '-45% 0px -50% 0px' });
      enlaces.forEach((a) => { const s = document.getElementById(a.dataset.bInd); if (s) io.observe(s); });
    }

    // Proceso: la barra avanza con el scroll y enciende los pasos 1 → 4
    const pasos = $('[data-b-pasos]');
    if (pasos) {
      const items = $$('li:not(.b-pasos__barra)', pasos);
      const barra = $('.b-pasos__barra', pasos);
      const pintar = () => {
        const r = pasos.getBoundingClientRect();
        const vh = innerHeight;
        const av = motionOk ? Math.min(1, Math.max(0, (vh * .75 - r.top) / (r.height + vh * .25))) : 1;
        barra.style.setProperty('--avance', av.toFixed(3));
        items.forEach((li, i) => li.classList.toggle('is-on', av >= i / items.length + .02 || av === 1));
      };
      pintar();
      addEventListener('scroll', pintar, { passive: true });
      addEventListener('resize', pintar);
    }

    // Preguntas en pestañas
    const faq = $('[data-b-faq]');
    if (faq) {
      const bs = $$('[data-b-q]', faq);
      const ver = (k) => {
        bs.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.bQ === k)));
        $$('[data-b-r]', faq).forEach((r) => { r.hidden = r.dataset.bR !== k; });
      };
      bs.forEach((b, i) => {
        b.addEventListener('click', () => ver(b.dataset.bQ));
        b.addEventListener('keydown', (e) => {
          const d = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 1, ArrowLeft: -1 }[e.key];
          if (!d) return;
          e.preventDefault();
          const n = bs[(i + d + bs.length) % bs.length]; n.focus(); ver(n.dataset.bQ);
        });
      });
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', listo); else listo();
})();
