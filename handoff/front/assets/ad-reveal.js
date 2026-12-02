/* Text entrance for the Advising, Funding, Stories and Training pages (rewritten December 2026).
   Each headline and the lead under it fades up a short distance when it scrolls into view. The text is never split,
   re-wrapped or moved sideways: it is laid out once, in its final position, and only its opacity and vertical offset
   animate. Anything already on screen when the page loads is left alone, so nothing above the fold blinks or shifts.
   Needs GSAP; without it, or with reduced motion requested, nothing is hidden and nothing moves. */
(() => {
  const root = document.querySelector('main.ad');
  if (!root || !window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const gsap = window.gsap;
  const SELECTOR = 'h1, h2, .ad-lead, .fd-statement, .sq-slide.is-active .sq-text';

  const targets = [...root.querySelectorAll(SELECTOR)].filter((el) => {
    const top = el.getBoundingClientRect().top;
    if (top < window.innerHeight) return false; // already in view: stays exactly where it is
    if (el.closest('[data-m]')) return false; // has its own entrance (site-motion)
    return true;
  });
  targets.forEach((el) => {
    if (el.classList.contains('ad-rule')) el.classList.add('rv-rule');
    gsap.set(el, { autoAlpha: 0, y: 22 });
  });
  const seen = new Set();
  const observer = new IntersectionObserver((entries) => {
    const batch = entries.filter((entry) => entry.isIntersecting && !seen.has(entry.target))
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    batch.forEach((entry, i) => {
      const el = entry.target;
      seen.add(el);
      observer.unobserve(el);
      if (el.classList.contains('rv-rule')) el.classList.add('is-in');
      gsap.to(el, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', delay: i * 0.1, clearProps: 'opacity,visibility,transform' });
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
  targets.forEach((el) => observer.observe(el));
})();
