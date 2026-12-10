/* Program page text motion (December 10, 2026). GSAP and ScrollTrigger. First used on Tech Futures Group.
   Headlines rise word by word out of a mask, paragraphs and grids fade up as they scroll in, the ruled
   columns draw their rules, and the figures count up. Loaded with defer after gsap. Without JavaScript,
   without GSAP or with reduced motion, nothing is hidden: the page simply shows. */
(() => {
  const root = document.documentElement;
  const show = () => root.classList.remove('tx-wait');
  const gsap = window.gsap, ST = window.ScrollTrigger;
  if (!gsap || !ST || matchMedia('(prefers-reduced-motion: reduce)').matches) { show(); return; }
  gsap.registerPlugin(ST);
  const main = document.getElementById('main');
  if (!main) { show(); return; }
  const ease = 'power3.out';

  // Wrap each word in a mask so it can rise into place. Screen readers keep the plain sentence.
  const split = (el) => {
    if (!el || el.dataset.txSplit) return [];
    el.dataset.txSplit = '1';
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    const inner = [];
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/( +|\n+)/).forEach((part) => {
            if (!part) return;
            if (/^[ \n]+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const mask = document.createElement('span');
            mask.className = 'tx-w';
            mask.setAttribute('aria-hidden', 'true');
            const word = document.createElement('span');
            word.textContent = part;
            mask.appendChild(word);
            inner.push(word);
            frag.appendChild(mask);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') {
          walk(n);
        }
      });
    };
    walk(el);
    return inner;
  };
  const words = (el, opts) => {
    const w = split(el);
    if (!w.length) return;
    gsap.set(w, { yPercent: 110 });
    gsap.to(w, Object.assign({ yPercent: 0, duration: 0.9, ease, stagger: 0.06 }, opts));
  };
  const onEnter = (trigger, start) => ({ trigger, start: start || 'top 82%', once: true });

  // Header: title, then the dash, the claim and the photo.
  const h1 = main.querySelector('.pf-open h1');
  const claim = main.querySelector('.pf-open .pf-claim');
  const cap = main.querySelector('.pf-open .pf-cap');
  const fig = main.querySelector('.pf-open figure');
  if (cap) gsap.from(cap, { autoAlpha: 0, y: 14, duration: 0.7, ease, delay: 0.1 });
  if (h1) words(h1, { delay: 0.2, stagger: 0.09, duration: 1 });
  if (claim) words(claim, { delay: 0.75, stagger: 0.07 });
  if (fig) gsap.from(fig, { clipPath: 'inset(0 0 0 100%)', duration: 1.3, ease: 'power3.inOut', delay: 0.15 });
  show();

  // Caps labels.
  main.querySelectorAll('section:not(.pf-open) > .pf-cap, section:not(.pf-open) > h2.pf-cap').forEach((el) => {
    gsap.from(el, { autoAlpha: 0, x: -18, duration: 0.7, ease, scrollTrigger: onEnter(el, 'top 88%') });
  });

  // What it is: the statement by word, then the paragraphs.
  const lede = main.querySelector('.pt-lede');
  if (lede) {
    words(lede, { scrollTrigger: onEnter(lede), stagger: 0.05 });
    gsap.from(main.querySelectorAll('.pt-lead, .pt-body'), { autoAlpha: 0, y: 26, duration: 0.9, ease, stagger: 0.15, delay: 0.45, scrollTrigger: onEnter(lede) });
  }

  // Who it's for: the frame draws, then each column's words.
  const cols = main.querySelector('.pt-3');
  if (cols) {
    const st = onEnter(cols, 'top 80%');
    gsap.from(cols, { clipPath: 'inset(0 100% 0 0)', duration: 1.1, ease: 'power3.inOut', scrollTrigger: st });
    cols.querySelectorAll(':scope > div').forEach((col, i) => {
      words(col.querySelector('h3'), { delay: 0.35 + i * 0.16, scrollTrigger: st });
      gsap.from(col.querySelector('p'), { autoAlpha: 0, y: 18, duration: 0.8, ease, delay: 0.6 + i * 0.16, scrollTrigger: st });
    });
    const where = main.querySelector('.pt-where');
    if (where) gsap.from(where, { autoAlpha: 0, duration: 0.8, delay: 1.2, scrollTrigger: st });
  }

  // What you get: items in turn.
  const grid = main.querySelector('.pt-getband .pf-grid, .pf-get .pf-grid');
  if (grid) {
    const st = onEnter(grid);
    [...grid.children].forEach((item, i) => {
      words(item.querySelector('h3'), { delay: i * 0.12, scrollTrigger: st });
      gsap.from(item.querySelector('p'), { autoAlpha: 0, y: 16, duration: 0.8, ease, delay: 0.25 + i * 0.12, scrollTrigger: st });
    });
  }

  // Figures: count up, keeping the prefix and suffix.
  main.querySelectorAll('.pf-figs .pf-big').forEach((el) => {
    const text = el.textContent.trim();
    const m = text.match(/^([^\d]*)([\d,.]+)(.*)$/);
    if (!m) return;
    const decimals = (m[2].split('.')[1] || '').length;
    const final = parseFloat(m[2].replace(/,/g, ''));
    const state = { v: 0 };
    el.setAttribute('aria-label', text);
    const fmt = (v) => m[1] + v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + m[3];
    el.textContent = fmt(0);
    gsap.to(state, {
      v: final, duration: 1.8, ease: 'power2.out', scrollTrigger: onEnter(el, 'top 88%'),
      onUpdate: () => { el.textContent = fmt(state.v); },
      onComplete: () => { el.textContent = text; }
    });
  });
  const figLine = main.querySelector('.pf-figs-bot .pf-ser');
  if (figLine) words(figLine, { scrollTrigger: onEnter(figLine, 'top 88%'), stagger: 0.04, delay: 0.3 });

  // Client story: the quotation by word, then the credit.
  const quote = main.querySelector('.pf-story .pf-q');
  if (quote) {
    const st = onEnter(quote, 'top 80%');
    words(quote, { scrollTrigger: st, stagger: 0.035, duration: 0.8 });
    gsap.from(main.querySelectorAll('.pf-story .pf-who-line, .pf-story .pm-result, .pf-story .pf-link'), { autoAlpha: 0, y: 18, duration: 0.8, ease, stagger: 0.12, delay: 0.9, scrollTrigger: st });
  }

  // Team and close.
  main.querySelectorAll('.pm-team h2, .pm-team .pm-lead, .pf-close .pf-ser').forEach((el) => {
    words(el, { scrollTrigger: onEnter(el, 'top 86%'), stagger: 0.05 });
  });

  // Fonts can change line breaks after the first layout.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ST.refresh());
})();
