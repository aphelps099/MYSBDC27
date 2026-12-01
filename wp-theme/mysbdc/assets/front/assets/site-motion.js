/* Site motion patterns (November 30, 2026). See site-motion.css for the list. Pages switch motion on early with one
   inline line in <head> (html.m-on, skipped with reduced motion) and load this file with defer. This file marks each
   [data-m] element .m-in as it scrolls into view, numbers stagger children, counts figures up and drifts shapes. */
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.siteMotion = true;
  if (reduce || !('IntersectionObserver' in window)) { root.classList.remove('m-on'); return; }
  root.classList.add('m-on');

  // Stagger: number the children so CSS can delay each one.
  document.querySelectorAll('[data-m~="stagger"]').forEach((el) => {
    [...el.children].forEach((c, i) => c.style.setProperty('--m-i', i));
  });

  // Count: roll the last few percent of a figure, keeping its prefix, separators and suffix.
  const count = (el) => {
    const text = el.textContent.trim();
    const m = text.match(/^([^\d]*)([\d,.]+)(.*)$/);
    if (!m) return;
    const [, pre, num, post] = m;
    const decimals = (num.split('.')[1] || '').length;
    const final = parseFloat(num.replace(/,/g, ''));
    const from = final * 0.9;
    const fmt = (v) => pre + v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + post;
    el.setAttribute('aria-label', text);
    const t0 = performance.now();
    const dur = 1600;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (final - from) * e);
      if (p < 1) requestAnimationFrame(step); else el.textContent = text;
    };
    requestAnimationFrame(step);
  };

  const show = (el) => {
    el.classList.add('m-in');
    if (el.matches('[data-m~="count"]')) count(el);
    el.querySelectorAll('[data-m~="count"]').forEach((c) => { if (!c.classList.contains('m-in')) { c.classList.add('m-in'); count(c); } });
  };

  // A wiped element is fully clipped at first, so watch its parent for it.
  const watched = new Map();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      (watched.get(e.target) || []).forEach(show);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
  document.querySelectorAll('[data-m]').forEach((el) => {
    if (el.matches('[data-m~="count"]') && el.parentElement.closest('[data-m]')) return; // counted with its parent
    const target = el.matches('[data-m~="wipe"]') ? el.parentElement : el;
    if (!watched.has(target)) { watched.set(target, []); io.observe(target); }
    watched.get(target).push(el);
  });

  // Drift: [data-drift="-80"] moves that many px across its pass through the viewport.
  const drifters = [...document.querySelectorAll('[data-drift]')];
  if (drifters.length) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      drifters.forEach((el) => {
        const box = (el.parentElement || el).getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh - box.top) / (vh + box.height)));
        el.style.translate = '0 ' + ((p - 0.5) * 2 * parseFloat(el.dataset.drift)).toFixed(1) + 'px';
      });
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }
})();
