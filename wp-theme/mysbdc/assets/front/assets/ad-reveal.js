/* Line-by-line text reveal for the Advising, Funding, Stories and Training pages.
   Each headline (and the lead under it) is split into the lines it actually wraps to; the lines rise
   into place one after another when the block scrolls into view. Afterwards the original markup is
   put back, so the text wraps freely again on resize. Needs GSAP; without it, or with reduced motion
   requested, nothing is hidden and nothing moves. */
(() => {
  const root = document.querySelector('main.ad');
  if (!root || !window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const SELECTOR = 'h1, h2, .ad-lead, .fd-statement, .sq-slide.is-active .sq-text';
  const plain = (el) => [...el.childNodes].every((n) => n.nodeType === 3 || n.nodeName === 'BR');

  // Wrap every word, read which line each landed on, then wrap the lines.
  const split = (el) => {
    const original = el.innerHTML;
    const words = [];
    [...el.childNodes].forEach((node) => {
      if (node.nodeName === 'BR') { words.push(null); return; }
      node.textContent.split(/[ \n\t]+/).filter(Boolean).forEach((word) => words.push(word));
    });
    el.textContent = '';
    const spans = words.map((word) => {
      if (word === null) return el.appendChild(document.createElement('br'));
      const span = document.createElement('span');
      span.style.display = 'inline-block';
      span.textContent = word;
      el.appendChild(span);
      el.appendChild(document.createTextNode(' '));
      return span;
    });
    const lines = [];
    let top = null;
    spans.forEach((span) => {
      if (span.nodeName === 'BR') { top = null; return; }
      const y = span.offsetTop;
      if (top === null || Math.abs(y - top) > 4) { lines.push([]); top = y; }
      lines[lines.length - 1].push(span.textContent);
    });
    el.textContent = '';
    const inners = lines.map((line) => {
      const outer = document.createElement('span');
      const inner = document.createElement('span');
      outer.className = 'rv-line';
      inner.textContent = line.join(' ');
      outer.appendChild(inner);
      el.appendChild(outer);
      return inner;
    });
    return { inners, restore: () => { el.innerHTML = original; } };
  };

  const reveal = (el, delay) => {
    const { inners, restore } = split(el);
    if (el.classList.contains('rv-rule')) el.classList.add('is-in');
    gsap.fromTo(inners, { yPercent: 115 }, {
      yPercent: 0, duration: 0.95, ease: 'power4.out', stagger: 0.1, delay,
      onComplete: restore,
    });
  };

  const start = () => {
    const targets = [...root.querySelectorAll(SELECTOR)].filter(plain);
    targets.forEach((el) => {
      el.style.visibility = 'hidden';
      if (el.classList.contains('ad-rule')) el.classList.add('rv-rule');
    });
    const seen = new Set();
    const observer = new IntersectionObserver((entries) => {
      const batch = entries.filter((entry) => entry.isIntersecting && !seen.has(entry.target))
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      batch.forEach((entry, i) => {
        const el = entry.target;
        seen.add(el);
        observer.unobserve(el);
        el.style.visibility = '';
        reveal(el, i * 0.12);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.1 });
    targets.forEach((el) => observer.observe(el));
  };

  // Lines can only be measured once the web fonts have set the final wrap.
  const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([ready, new Promise((resolve) => setTimeout(resolve, 1500))]).then(start);
})();
