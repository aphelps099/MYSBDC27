/* Footer entrance. When a footer scrolls into view, its parts arrive in order: the logo, the lines of
   the tagline rising from behind a mask, then the links (rising, never sliding sideways); in the pool strip, which itself
   does not move, the phone number is uncovered in place from left to right and the icons follow, and last the partner marks and small print. Runs once per footer. Handles the shared footer
   (.fc-main) and the archived one on the styles page (.ft-main). Needs GSAP; without it, or with reduced
   motion requested, the footer is simply there. */
(() => {
  if (!window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const gsap = window.gsap;
  const mask = (text) => '<span class="ft-line" aria-hidden="true"><span>' + text + '</span></span>';

  document.querySelectorAll('.site-footer.nf').forEach((footer) => {
    const main = footer.querySelector('.fc-main, .ft-main');
    if (!main) return;
    const q = (sel) => [...footer.querySelectorAll(sel)];

    // Split the headline line into masked lines: at its <br> (archived) or at its inner span (shared).
    const line = main.querySelector('.fc-tag, .ft-ask');
    let lines = [];
    if (line) {
      const parts = line.matches('.fc-tag')
        ? [...line.childNodes].map((node) => node.textContent.trim()).filter(Boolean)
        : line.innerHTML.split(/<br\s*\/?>/i).map((part) => part.trim()).filter(Boolean);
      line.setAttribute('aria-label', line.textContent.replace(/\s+/g, ' ').trim());
      line.innerHTML = parts.map(mask).join('');
      lines = [...line.querySelectorAll('.ft-line > span')];
    }
    const logo = q('.fc-logo, .ft-logo');
    const pills = q('.ft-pill');
    const strip = q('.fc-strip');
    const marks = q('.site-footer-marks img');
    const small = q('.nf-legal, .nf-base');
    const stripOn = strip.length && getComputedStyle(strip[0]).display !== 'contents';
    // The pool strip itself stays still. On wide screens its phone number is uncovered in place from left to right
    // and its icons follow one after another; on phones (no strip) they rise with the other links.
    const stripText = stripOn ? q('.fc-strip .fc-phone') : [];
    const stripIcons = stripOn ? q('.fc-strip .fc-social > a') : [];
    const inStrip = new Set([...stripText, ...stripIcons]);
    const reach = q('.fc-col > *, .fc-phone, .fc-social > a, .ft-phone, .ft-links > *, .ft-social > a').filter((el) => !inStrip.has(el));

    gsap.set(lines, { yPercent: 115 });
    gsap.set(logo, { autoAlpha: 0, y: 26 });
    gsap.set(pills, { autoAlpha: 0, y: 18 });
    gsap.set(reach, { autoAlpha: 0, y: 16 });
    gsap.set(stripText, { clipPath: 'inset(0 100% 0 0)' });
    gsap.set(stripIcons, { autoAlpha: 0 });
    gsap.set(marks, { autoAlpha: 0, y: 14 });
    gsap.set(small, { autoAlpha: 0 });

    const play = () => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.to(logo, { autoAlpha: 1, y: 0, duration: 0.9 }, 0)
        .to(lines, { yPercent: 0, duration: 1.15, stagger: 0.12 }, 0.12)
        .to(pills, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08 }, 0.5);
      tl.to(stripText, { clipPath: 'inset(0 0% 0 0)', duration: 0.9, ease: 'power2.out' }, 0.55)
        .to(stripIcons, { autoAlpha: 1, duration: 0.5, stagger: 0.1, ease: 'power1.out' }, 0.95);
      tl.to(reach, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.05 }, 0.38)
        .to(marks, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' }, 0.75)
        .to(small, { autoAlpha: 1, duration: 0.9, ease: 'power1.out' }, 1.05)
        .add(() => gsap.set([...logo, ...pills, ...reach, ...stripText, ...stripIcons, ...marks, ...small], { clearProps: 'all' }));
    };
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) { observer.disconnect(); play(); }
    }, { threshold: 0.28 });
    observer.observe(main);
  });
})();
