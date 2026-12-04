// About intro: the section keeps its normal height. Once it has risen to just
// under the header the text is replaced and three photos land on the collage.
(() => {
  const section = document.querySelector('.a5-scroll');
  if (!section) return;
  let queued = false;
  function update() {
    queued = false;
    const r = section.getBoundingClientRect();
    section.classList.toggle('is-swapped', r.top < Math.max(96, window.innerHeight * 0.16));
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  section.classList.add('is-live');
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  update();
})();
