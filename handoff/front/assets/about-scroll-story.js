// About intro: the section holds for one scroll. Past the halfway point the
// text is replaced and three photos land on top of the collage.
(() => {
  const section = document.querySelector('.a5-scroll');
  if (!section) return;
  let queued = false;
  function update() {
    queued = false;
    const r = section.getBoundingClientRect();
    const run = r.height - window.innerHeight;
    section.classList.toggle('is-swapped', run > 0 && -r.top / run > 0.45);
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  section.classList.add('is-live');
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  update();
})();
