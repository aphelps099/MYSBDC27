// Find your SBDC: tie each office plate to its dot on the map. Pointing at or focusing either one lights the other
// and names the office under the map; choosing a dot scrolls to its plate (a plain in-page link, so it works without this file).
(() => {
  const page = document.querySelector('.fo-page');
  if (!page) return;
  const dots = new Map([...page.querySelectorAll('.fo-dot')].map((dot) => [dot.dataset.office, dot]));
  const plates = new Map([...page.querySelectorAll('.fo-office[data-office]')].map((plate) => [plate.dataset.office, plate]));
  const city = page.querySelector('.fo-pick-city');
  const name = page.querySelector('.fo-pick-name');
  const show = (key) => {
    dots.forEach((dot, k) => dot.classList.toggle('is-on', k === key));
    plates.forEach((plate, k) => plate.classList.toggle('is-on', k === key));
    const plate = plates.get(key);
    city.textContent = plate ? plate.querySelector('.c-short').textContent : '';
    name.textContent = plate ? plate.querySelector('h2').textContent : '';
  };
  plates.forEach((plate, key) => {
    plate.addEventListener('pointerenter', () => show(key));
    plate.addEventListener('focusin', () => show(key));
  });
  dots.forEach((dot, key) => {
    dot.addEventListener('pointerenter', () => show(key));
    dot.addEventListener('focus', () => show(key));
  });
  show(plates.keys().next().value);
})();
