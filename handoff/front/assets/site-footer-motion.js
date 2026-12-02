/* Footer entrance. When the footer scrolls into view, its parts arrive in order: the logo, the two
   lines of the ask rising from behind a mask, the button, then the phone number, links and icons on
   the right (rising, never sliding sideways), and last the partner marks and small print. Runs once. Needs GSAP; without it, or with
   reduced motion requested, the footer is simply there. */
(() => {
  const footer = document.querySelector('.site-footer.nf');
  const main = footer && footer.querySelector('.ft-main');
  if (!main || !window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const gsap = window.gsap;
  const q = (sel) => [...footer.querySelectorAll(sel)];

  // Split the ask at its line break into masked lines.
  const ask = main.querySelector('.ft-ask');
  let lines = [];
  if (ask) {
    const parts = ask.innerHTML.split(/<br\s*\/?>/i).map((part) => part.trim()).filter(Boolean);
    ask.setAttribute('aria-label', ask.textContent.replace(/\s+/g, ' ').trim());
    ask.innerHTML = parts.map((part) => '<span class="ft-line" aria-hidden="true"><span>' + part + '</span></span>').join('');
    lines = q('.ft-ask .ft-line > span');
  }
  const logo = q('.ft-logo');
  const pills = q('.ft-pill');
  const reach = q('.ft-phone, .ft-links > *, .ft-social > a');
  const marks = q('.site-footer-marks img');
  const small = q('.nf-legal, .nf-base');

  gsap.set(lines, { yPercent: 115 });
  gsap.set(logo, { autoAlpha: 0, y: 26 });
  gsap.set(pills, { autoAlpha: 0, y: 18 });
  gsap.set(reach, { autoAlpha: 0, y: 16 });
  gsap.set(marks, { autoAlpha: 0, y: 14 });
  gsap.set(small, { autoAlpha: 0 });

  const play = () => {
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.to(logo, { autoAlpha: 1, y: 0, duration: 0.9 }, 0)
      .to(lines, { yPercent: 0, duration: 1.15, stagger: 0.12 }, 0.12)
      .to(pills, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08 }, 0.5)
      .to(reach, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.06 }, 0.38)
      .to(marks, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' }, 0.75)
      .to(small, { autoAlpha: 1, duration: 0.9, ease: 'power1.out' }, 1.05)
      .add(() => gsap.set([...logo, ...pills, ...reach, ...marks, ...small], { clearProps: 'all' }));
  };
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) { observer.disconnect(); play(); }
  }, { threshold: 0.28 });
  observer.observe(main);
})();
