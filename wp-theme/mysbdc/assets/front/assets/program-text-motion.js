/* Program page text motion (December 10, 2026). GSAP and ScrollTrigger. On every specialty program page.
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
    // Long lines keep the same total time, so a paragraph-length headline does not drag.
    const o = Object.assign({ yPercent: 0, duration: 0.9, ease, stagger: 0.06 }, opts);
    o.stagger = Math.min(o.stagger, 1.1 / w.length);
    gsap.to(w, o);
  };
  // Every element moved by a rule below is noted, so the general pass at the end leaves it alone.
  const done = new WeakSet();
  const from = (targets, vars) => {
    const list = gsap.utils.toArray(targets).filter(Boolean);
    if (!list.length) return;
    list.forEach((el) => done.add(el));
    gsap.from(list, vars);
  };
  const onEnter = (trigger, start) => ({ trigger, start: start || 'top 82%', once: true });

  // Header: title, then the dash, the claim and the photo.
  const h1 = main.querySelector('.pf-open h1');
  const claim = main.querySelector('.pf-open .pf-claim');
  const cap = main.querySelector('.pf-open .pf-cap');
  const fig = main.querySelector('.pf-open > figure');
  if (cap) from(cap, { autoAlpha: 0, y: 14, duration: 0.7, ease, delay: 0.1 });
  if (h1) words(h1, { delay: 0.2, stagger: 0.09, duration: 1 });
  if (claim) words(claim, { delay: 0.75, stagger: 0.07 });
  if (fig) from(fig, { clipPath: 'inset(0 0 0 100%)', duration: 1.3, ease: 'power3.inOut', delay: 0.15 });
  show();

  // Caps labels.
  main.querySelectorAll('section:not(.pf-open) > .pf-cap, section:not(.pf-open) > h2.pf-cap').forEach((el) => {
    from(el, { autoAlpha: 0, x: -18, duration: 0.7, ease, scrollTrigger: onEnter(el, 'top 88%') });
  });

  // What it is: the statement by word, then the paragraphs.
  const lede = main.querySelector('.pt-lede');
  if (lede) {
    words(lede, { scrollTrigger: onEnter(lede), stagger: 0.05 });
    from(main.querySelectorAll('.pt-lead'), { autoAlpha: 0, y: 26, duration: 0.9, ease, stagger: 0.15, delay: 0.45, scrollTrigger: onEnter(lede) });
  }

  // Who it's for: the frame draws, then each column's words.
  const cols = main.querySelector('.pt-3');
  if (cols) {
    const st = onEnter(cols, 'top 80%');
    from(cols, { clipPath: 'inset(0 100% 0 0)', duration: 1.1, ease: 'power3.inOut', scrollTrigger: st });
    cols.querySelectorAll(':scope > div').forEach((col, i) => {
      words(col.querySelector('h3'), { delay: 0.35 + i * 0.16, scrollTrigger: st });
      from(col.querySelector('p'), { autoAlpha: 0, y: 18, duration: 0.8, ease, delay: 0.6 + i * 0.16, scrollTrigger: st });
    });
    const where = main.querySelector('.pt-where');
    if (where) from(where, { autoAlpha: 0, duration: 0.8, delay: 1.2, scrollTrigger: st });
  }

  // What you get: items in turn.
  main.querySelectorAll('.pf-grid, .pk-items').forEach((grid) => {
    const st = onEnter(grid);
    [...grid.children].forEach((item, i) => {
      words(item.querySelector('h3'), { delay: i * 0.12, scrollTrigger: st });
      from(item.querySelectorAll(':scope > :not(h3)'), { autoAlpha: 0, y: 16, duration: 0.8, ease, delay: 0.25 + i * 0.12, scrollTrigger: st });
    });
  });

  // Figures: count up, keeping the prefix and suffix.
  main.querySelectorAll('.pf-figs .pf-big, .pk-figs .pf-big').forEach((el) => {
    const text = el.textContent.trim();
    const m = text.match(/^([^\d]*)([\d,.]+)(.*)$/);
    if (!m) return;
    const decimals = (m[2].split('.')[1] || '').length;
    const final = parseFloat(m[2].replace(/,/g, ''));
    const state = { v: 0 };
    el.setAttribute('aria-label', text);
    const fmt = (v) => m[1] + v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + m[3];
    // Hold the figure's finished width, so the box around it does not move while it counts.
    el.style.minWidth = Math.ceil(el.getBoundingClientRect().width) + 'px';
    el.style.fontVariantNumeric = 'tabular-nums';
    el.textContent = fmt(0);
    gsap.to(state, {
      v: final, duration: 1.8, ease: 'power2.out', scrollTrigger: onEnter(el, 'top 88%'),
      onUpdate: () => { el.textContent = fmt(state.v); },
      onComplete: () => { el.textContent = text; el.style.minWidth = ''; }
    });
  });
  const figLine = main.querySelector('.pf-figs-bot .pf-ser');
  if (figLine) words(figLine, { scrollTrigger: onEnter(figLine, 'top 88%'), stagger: 0.04, delay: 0.3 });

  // Client story: the quotation by word, then the credit.
  const quote = main.querySelector('.pf-story .pf-q');
  if (quote) {
    const st = onEnter(quote, 'top 80%');
    words(quote, { scrollTrigger: st, stagger: 0.035, duration: 0.8 });
    from(main.querySelectorAll('.pf-story .pf-who-line, .pf-story .pm-result, .pf-story .pf-link'), { autoAlpha: 0, y: 18, duration: 0.8, ease, stagger: 0.12, delay: 0.9, scrollTrigger: st });
  }

  // Steps arrive in order.
  main.querySelectorAll('.pf-steps, .pk-steps').forEach((sec) => {
    const items = sec.querySelectorAll('li');
    if (items.length) from(items, { autoAlpha: 0, y: 26, duration: 0.9, ease, stagger: 0.16, scrollTrigger: onEnter(items[0], 'top 86%') });
  });

  // Everything else below the header: serif lines rise by word, the rest fades up.
  main.querySelectorAll(':scope > section:not(.pf-open)').forEach((sec) => {
    sec.querySelectorAll('.pf-ser, .pf-q, h2:not(.pf-cap), h3').forEach((el) => {
      if (el.dataset.txSplit || done.has(el) || el.closest('.pf-big') || !el.textContent.trim()) return;
      words(el, { scrollTrigger: onEnter(el, 'top 86%'), stagger: 0.05 });
    });
    const inMoved = (el) => { for (let p = el.parentElement; p && p !== sec; p = p.parentElement) if (done.has(p)) return true; return false; };
    [...sec.querySelectorAll('p:not(.pf-cap):not(.pf-big), li, a.pf-btn, a.pf-link, figure')].forEach((el) => {
      if (el.dataset.txSplit || done.has(el) || inMoved(el) || el.querySelector('[data-tx-split]')) return;
      const isPicture = el.tagName === 'FIGURE';
      from(el, { autoAlpha: 0, y: isPicture ? 0 : 20, duration: isPicture ? 1.1 : 0.8, ease, scrollTrigger: onEnter(el, 'top 88%') });
    });
  });

  // Fonts can change line breaks after the first layout.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ST.refresh());
})();
