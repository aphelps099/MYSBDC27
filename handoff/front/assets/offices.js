// Find your SBDC: a real map (Leaflet with OpenStreetMap tiles, toned light grey in offices.css) with a pin for each office, tied to the office plates.
// The 36 counties NorCal SBDC serves are tinted over it, with county borders and region lines (offices-counties.js).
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
      // Sea and lakes in the page's pool blue, land in light grey: an SVG filter picks out the map's blue water
      // (blue minus red) and floods it with pool, so the map's left edge runs into the page ground without a seam.
      if (!document.getElementById('fo-sea')) {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true');
        svg.style.position = 'absolute';
        svg.innerHTML = '<filter id="fo-sea" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">'
          + '<feColorMatrix in="SourceGraphic" type="saturate" values="0" result="grey"/>'
          + '<feComponentTransfer in="grey" result="land"><feFuncR type="linear" slope=".86" intercept=".15"/><feFuncG type="linear" slope=".86" intercept=".15"/><feFuncB type="linear" slope=".86" intercept=".15"/></feComponentTransfer>'
          + '<feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -7 0 7 0 -.25" result="mask"/>'
          + '<feFlood flood-color="#8fc5d9" result="pool"/>'
          + '<feComposite in="pool" in2="mask" operator="in" result="water"/>'
          + '<feMerge><feMergeNode in="land"/><feMergeNode in="water"/></feMerge></filter>';
        document.body.appendChild(svg);
      }
      map = L.map(holder, { scrollWheelZoom: false, zoomSnap: 0.25, zoomControl: false, attributionControl: true });
      L.control.zoom({ position: 'bottomright' }).addTo(map);
      const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 16, minZoom: 6,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
      let failed = 0;
      tiles.on('tileerror', () => { failed += 1; if (failed > 6 && !page.classList.contains('has-map')) fallback(); });
      // Northern California, highlighted: the 36 counties NorCal SBDC serves, tinted, with their borders, and a
      // heavier line between the eight regions. The neighbouring states stay plain grey map.
      const shapes = window.NORCAL_SBDC_MAP;
      let territory = null;
      if (shapes && shapes.counties) {
        territory = L.geoJSON(shapes.counties, { interactive: false, style: { className: 'fo-county', color: '#2e5673', weight: 1, opacity: 0.55, fillColor: '#8fc5d9', fillOpacity: 0.34 } }).addTo(map);
        if (shapes.borders) L.geoJSON(shapes.borders, { interactive: false, style: { className: 'fo-region', color: '#1d2c3d', weight: 2.2, opacity: 0.75, fill: false } }).addTo(map);
      }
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
      const fit = () => map.fitBounds(territory ? territory.getBounds() : bounds, { paddingTopLeft: [44, 104], paddingBottomRight: [44, 60] });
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
  // ZIP search: look the ZIP code up, then light and scroll to the nearest office.
  const form = page.querySelector('.fo-zip');
  if (form) {
    const input = form.querySelector('input');
    const note = form.querySelector('.fo-zip-note');
    const miles = (a, b) => {
      const rad = (d) => (d * Math.PI) / 180;
      const h = Math.sin(rad(b[0] - a[0]) / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(rad(b[1] - a[1]) / 2) ** 2;
      return 3959 * 2 * Math.asin(Math.sqrt(h));
    };
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const zip = input.value.trim();
      if (!/^\d{5}$/.test(zip)) { note.textContent = 'Enter a five-digit ZIP code.'; input.focus(); return; }
      note.textContent = 'Looking…';
      try {
        const response = await fetch('https://api.zippopotam.us/us/' + zip);
        if (!response.ok) throw new Error('not found');
        const place = (await response.json()).places[0];
        const from = [parseFloat(place.latitude), parseFloat(place.longitude)];
        let best = null;
        plates.forEach((plate, key) => {
          const d = miles(from, [parseFloat(plate.dataset.lat), parseFloat(plate.dataset.lng)]);
          if (!best || d < best.d) best = { key, d };
        });
        const plate = plates.get(best.key);
        note.textContent = 'Nearest to ' + place['place name'] + ': ' + plate.querySelector('h2').textContent + ', ' + plate.querySelector('.c-short').textContent + ', about ' + Math.max(1, Math.round(best.d)) + ' miles away.';
        if (map) map.flyTo(pins.get(best.key).getLatLng(), Math.max(map.getZoom(), 9), { duration: 0.8 });
        go(best.key);
      } catch (error) {
        note.textContent = 'We could not find that ZIP code. Try another, or pick an office from the list.';
      }
    });
  }
  show(plates.keys().next().value);
})();
