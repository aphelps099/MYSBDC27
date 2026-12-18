/* Photo colour preview (December 2026): see the collage and header pictures in full colour, without changing any
   stylesheet.

   Nothing here runs for an ordinary visitor. site-nav.js loads this file only after someone opens a page with
   ?photos=colour in the address (or ?photos=grey, or ?photos=off to put the switch away). The choice is remembered
   in this browser, so it follows from page to page.

   How it works: most pictures are colour files turned grey by a CSS filter. Every style rule that carries
   grayscale(…) has that one part of its filter switched off; contrast and brightness are left as written. Twelve
   pictures are grey or blue-toned files; their colour copies in cutouts/colour/ are shown instead. Logos and the
   Franklin banknote engraving are left alone. Six pictures have no colour original and stay as they are. Greyscale is the site as written, so switching back puts the
   original filters in place. To make colour permanent later, the stylesheets themselves would be changed and this
   file removed. */
(() => {
  const KEY = 'sbdc-photo-preview';
  const param = (location.search.match(/[?&]photos=(colou?r|gr[ae]y|off)\b/) || [])[1];
  let state = {};
  try { state = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { state = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private window */ } };
  if (param === 'off') { try { localStorage.removeItem(KEY); } catch { /* private window */ } return; }
  if (param) { state.mode = /^colou?r$/.test(param) ? 'colour' : 'grey'; state.show = true; save(); }
  if (!state.show) return;

  const SKIP = /nf-marks|footer-partner|partner|logo|fh-wall|finance-collage-bg|franklin/i;
  const GREY = /grayscale\([^)]*\)/gi;
  const done = new WeakSet();
  const touched = [];
  const note = (style, selector) => {
    const filter = style.getPropertyValue('filter');
    if (!filter || !GREY.test(filter)) return;
    GREY.lastIndex = 0;
    if (SKIP.test(selector || '') || SKIP.test(style.getPropertyValue('background-image'))) return;
    touched.push({ style, grey: filter, colour: filter.replace(GREY, 'grayscale(0)'), priority: style.getPropertyPriority('filter') });
  };
  const walk = (rules) => {
    for (const rule of rules) {
      if (rule.style) { note(rule.style, rule.selectorText); noteBackground(rule.style); }
      if (rule.cssRules && rule.cssRules.length) walk(rule.cssRules);
    }
  };
  // Some pictures are grey or blue-toned files, not colour files under a filter. Those with a colour original
  // have a colour copy in cutouts/colour/, the same size and position, and are swapped by address.
  const FILES = /cutouts\/(?!colour\/)((?:wall\/(?:cha-cha-sweets|cultivo|freeline-surf-shop|hella-nuts|jonathans-fish-and-chips|mendocino-grain-project|testa-vineyards|the-early-rise)|cultivo-gray|cultivo-duo|dick-taylor-chocolate-duo|hella-nuts-duo)\.webp)/g;
  const toColour = (value) => value.replace(FILES, 'cutouts/colour/$1');
  const toGrey = (value) => value.replace(/cutouts\/colour\//g, 'cutouts/');
  const backgrounds = [];
  const noteBackground = (style) => {
    const image = style.getPropertyValue('background-image');
    if (!image || !image.includes('cutouts/')) return;
    FILES.lastIndex = 0;
    if (FILES.test(image)) backgrounds.push({ style, grey: image, colour: toColour(image), priority: style.getPropertyPriority('background-image') });
    FILES.lastIndex = 0;
  };
  const pictures = () => {
    const colour = state.mode === 'colour';
    document.querySelectorAll('img[src*="cutouts/"], source[srcset*="cutouts/"], img[srcset*="cutouts/"]').forEach((el) => {
      for (const name of ['src', 'srcset']) {
        const value = el.getAttribute(name);
        if (!value) continue;
        const next = colour ? toColour(value) : toGrey(value);
        if (next !== value) el.setAttribute(name, next);
      }
    });
    backgrounds.forEach((b) => b.style.setProperty('background-image', colour ? b.colour : b.grey, b.priority));
  };
  const paint = () => {
    touched.forEach((t) => t.style.setProperty('filter', state.mode === 'colour' ? t.colour : t.grey, t.priority));
    pictures();
  };
  const apply = () => {
    for (const sheet of document.styleSheets) {
      if (done.has(sheet)) continue;
      try { walk(sheet.cssRules); done.add(sheet); } catch { /* a stylesheet from another site, or still loading */ }
    }
    paint();
  };
  apply();
  window.addEventListener('load', apply);
  new MutationObserver(() => setTimeout(apply, 60)).observe(document.head, { childList: true });
  // Pictures a script adds later (a carousel, a wall of tiles) follow the same choice.
  const watch = () => new MutationObserver(() => { if (state.mode === 'colour') pictures(); }).observe(document.body, { childList: true, subtree: true });
  if (document.body) watch(); else document.addEventListener('DOMContentLoaded', () => { pictures(); watch(); });

  // The switch: a small bar at the lower left, shown only in a browser that has opened ?photos=….
  const bar = document.createElement('div');
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Photo colour preview');
  bar.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:2147483000;display:flex;align-items:center;gap:4px;padding:5px;border-radius:999px;background:#1d2c3d;box-shadow:0 8px 28px rgba(8,16,26,.35);font:800 11px/1 "proxima-nova",Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase';
  const buttons = {};
  const button = (label, onClick, title) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    if (title) { b.title = title; b.setAttribute('aria-label', title); }
    b.style.cssText = 'appearance:none;border:0;border-radius:999px;padding:10px 14px;font:inherit;letter-spacing:inherit;text-transform:inherit;cursor:pointer;background:transparent;color:#f6f1e6';
    b.addEventListener('click', onClick);
    bar.append(b);
    return b;
  };
  const mark = () => {
    for (const [mode, b] of Object.entries(buttons)) {
      const on = state.mode === mode;
      b.setAttribute('aria-pressed', String(on));
      b.style.background = on ? '#8fc5d9' : 'transparent';
      b.style.color = on ? '#1d2c3d' : '#f6f1e6';
    }
  };
  const choose = (mode) => { state.mode = mode; save(); paint(); mark(); };
  buttons.grey = button('Greyscale', () => choose('grey'));
  buttons.colour = button('Colour', () => choose('colour'));
  button('×', () => {
    try { localStorage.removeItem(KEY); } catch { /* private window */ }
    const url = new URL(location.href);
    url.searchParams.delete('photos');
    location.replace(url.href);
  }, 'Close photo colour preview');
  mark();
  const place = () => document.body.append(bar);
  if (document.body) place(); else document.addEventListener('DOMContentLoaded', place);
})();
