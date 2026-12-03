// Find your SBDC: a real map (Leaflet with OpenStreetMap tiles, toned light grey in offices.css) with a pin for each office, tied to the office plates.
// Pointing at or focusing a plate lights its pin and names the office; choosing a pin lights its plate and scrolls
// to it. If the map library or its tiles cannot load, the drawn outline map in the page stays in place and the
// same highlighting works on its dots.
(() => {
  const page = document.querySelector('.fo-page');
  if (!page) return;
  const plates = new Map([...page.querySelectorAll('.fo-office[data-office]')].map((plate) => [plate.dataset.office, plate]));
  const dots = new Map([...page.querySelectorAll('.fo-dot')].map((dot) => [dot.dataset.office, dot]));
  const city = page.querySelector('.fo-pick-city');
  const name = page.querySelector('.fo-pick-name');
  const pins = new Map();
  let map = null;

  const show = (key, opts = {}) => {
    dots.forEach((dot, k) => dot.classList.toggle('is-on', k === key));
    plates.forEach((plate, k) => plate.classList.toggle('is-on', k === key));
    pins.forEach((pin, k) => {
      const el = pin.getElement();
      if (el) el.classList.toggle('is-on', k === key);
      pin.setZIndexOffset(k === key ? 1000 : 0);
    });
    const plate = plates.get(key);
    city.textContent = plate ? plate.querySelector('.c-short').textContent : '';
    name.textContent = plate ? plate.querySelector('h2').textContent : '';
    if (map && plate && opts.pan && !map.getBounds().pad(-0.12).contains(pins.get(key).getLatLng())) map.panTo(pins.get(key).getLatLng(), { animate: true, duration: 0.5 });
  };
  const go = (key) => {
    show(key);
    const plate = plates.get(key);
    if (!plate) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    plate.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    const link = plate.querySelector('a');
    if (link) link.focus({ preventScroll: true });
  };

  plates.forEach((plate, key) => {
    plate.addEventListener('pointerenter', () => show(key, { pan: true }));
    plate.addEventListener('focusin', () => show(key, { pan: true }));
  });
  dots.forEach((dot, key) => {
    dot.addEventListener('pointerenter', () => show(key));
    dot.addEventListener('focus', () => show(key));
  });

  const holder = page.querySelector('.fo-live');
  if (holder && window.L) {
    const L = window.L;
    try {
      holder.hidden = false;
      map = L.map(holder, { scrollWheelZoom: false, zoomSnap: 0.25, zoomControl: false, attributionControl: true });
      L.control.zoom({ position: 'bottomright' }).addTo(map);
      const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 16, minZoom: 6,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
      let failed = 0;
      tiles.on('tileerror', () => { failed += 1; if (failed > 6 && !page.classList.contains('has-map')) fallback(); });
      const icon = L.divIcon({ className: 'fo-pin', iconSize: [30, 40], iconAnchor: [15, 38], html: '<svg viewBox="0 0 30 40" aria-hidden="true"><path d="M15 1.5C7.5 1.5 1.5 7.4 1.5 14.7c0 9.6 11 21.300 13.500 23.800 2.500-2.500 13.500-14.200 13.500-23.800C28.500 7.400 22.500 1.500 15 1.500Z"/><circle cx="15" cy="14.500" r="5"/></svg>' });
      const bounds = [];
      plates.forEach((plate, key) => {
        const at = [parseFloat(plate.dataset.lat), parseFloat(plate.dataset.lng)];
        if (Number.isNaN(at[0]) || Number.isNaN(at[1])) return;
        bounds.push(at);
        const pin = L.marker(at, { icon, keyboard: true, title: plate.querySelector('h2').textContent + ', ' + plate.querySelector('.c-short').textContent, alt: plate.querySelector('h2').textContent }).addTo(map);
        pin.on('click', () => go(key));
        pin.on('mouseover', () => show(key));
        pin.on('keypress', (event) => { if (event.originalEvent.key === 'Enter') go(key); });
        pins.set(key, pin);
      });
      const fit = () => map.fitBounds(bounds, { padding: [36, 36] });
      fit();
      tiles.once('load', () => { page.classList.add('has-map'); });
      if ('ResizeObserver' in window) new ResizeObserver(() => { map.invalidateSize(); }).observe(holder);
      // Two fingers or Ctrl/⌘ + wheel zoom the map; an ordinary scroll moves the page.
      holder.addEventListener('wheel', (event) => { if (event.ctrlKey || event.metaKey) map.scrollWheelZoom.enable(); else map.scrollWheelZoom.disable(); }, { passive: true });
    } catch (error) {
      fallback();
    }
  }
  function fallback() {
    if (map) { map.remove(); map = null; }
    pins.clear();
    if (holder) holder.hidden = true;
    page.classList.remove('has-map');
  }
  show(plates.keys().next().value);
})();
