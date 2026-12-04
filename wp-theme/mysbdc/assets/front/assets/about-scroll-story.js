// About intro: the collage stays in view while the text beats scroll past,
// and a new photo joins the collage at each beat.
(() => {
  const section = document.querySelector('.a5-scroll');
  if (!section) return;
  const beats = [...section.querySelectorAll('.a5-beat')];
  const extras = [...section.querySelectorAll('.a5-collage img[data-step]')];
  const wide = window.matchMedia('(min-width:901px)');
  let queued = false;
  function update() {
    queued = false;
    if (!wide.matches) return;
    const mid = window.innerHeight * 0.5;
    let active = 0, best = Infinity;
    beats.forEach((beat, i) => {
      const r = beat.getBoundingClientRect();
      const d = Math.abs((r.top + r.bottom) / 2 - mid);
      if (d < best) { best = d; active = i; }
    });
    beats.forEach((beat, i) => beat.classList.toggle('is-active', i === active));
    extras.forEach(img => img.classList.toggle('is-in', Number(img.dataset.step) <= active));
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  section.classList.add('is-live');
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  update();
})();
