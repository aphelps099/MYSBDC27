/* Training session page: the red rule under the title is as wide as the title's longest line. */
(() => {
  const h1 = document.querySelector('#main.ev h1');
  const text = h1 && h1.querySelector('.ad-rule');
  if (!text) return;
  const fit = () => {
    const left = h1.getBoundingClientRect().left;
    const widest = Math.max(0, ...[...text.getClientRects()].map((r) => r.right - left));
    if (widest) h1.style.setProperty('--ev-rule', Math.ceil(widest) + 'px');
  };
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  addEventListener('resize', fit);
})();
