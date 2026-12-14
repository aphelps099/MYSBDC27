/* MySBDC guide: the two dashboard clips play while they are on screen and stop when they are
   not. Each has its own Play / Pause button. With reduced motion they wait to be played. */
(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.mg-screen video').forEach((v) => {
    const b = v.closest('figure').querySelector('.mg-play');
    if (!b) return;
    let stopped = false, visible = false;
    const update = () => {
      b.textContent = v.paused ? '▶  Play' : 'Ⅱ  Pause';
      b.setAttribute('aria-label', (v.paused ? 'Play ' : 'Pause ') + b.dataset.name + ' example');
    };
    const play = () => { v.muted = true; v.play().catch(update); };
    const sync = () => { if (!visible || document.hidden) v.pause(); else if (!stopped && !motion.matches) play(); };
    v.addEventListener('play', update);
    v.addEventListener('pause', update);
    b.addEventListener('click', () => { if (v.paused) { stopped = false; play(); } else { stopped = true; v.pause(); } });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((e) => { visible = e[0].intersectionRatio >= .38; sync(); }, { threshold: [0, .38] }).observe(v);
    }
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', () => { if (motion.matches) v.pause(); else sync(); });
    v.controls = false; b.hidden = false; update();
  });
})();
