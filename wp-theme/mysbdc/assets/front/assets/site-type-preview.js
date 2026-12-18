/* Type preview (December 2026): see the whole site set in Proxima Nova, without changing any stylesheet.

   Nothing here runs for an ordinary visitor. site-nav.js loads this file only after someone opens a page with
   ?type=sans in the address (or ?type=serif, or ?type=off to put the switch away). The choice is remembered in this
   browser, so it follows from page to page.

   How it works: every style rule that asks for the serif faces (Quadrant Notepad, Quadrant Text, Proxima Sera) is
   pointed at Proxima Nova instead, in the browser, and given the preview weight where the rule had the serif's
   regular weight. The serif look is the site as written, so switching back is a reload with the preview off.
   To make all-sans permanent later, the stylesheets themselves would be changed; this file would then be removed. */
(() => {
  const KEY = 'sbdc-type-preview';
  const param = new URLSearchParams(location.search).get('type');
  let state = {};
  try { state = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { state = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private window */ } };
  if (param === 'off') { try { localStorage.removeItem(KEY); } catch { /* private window */ } return; }
  if (param === 'sans' || param === 'serif') { state.face = param; state.show = true; save(); }
  if (!state.show) return;
  const weights = ['400', '600', '700', '800'];
  if (!weights.includes(state.weight)) state.weight = '600';

  const SERIF = /quadrant (notepad|text)(?! mono)|proxima-sera|clarendon|--sera|--font-notepad|--font-text\b/i;
  const SANS = '"proxima-nova",Arial,Helvetica,sans-serif';
  const done = new WeakSet();
  const touched = [];
  const swap = (style) => {
    const family = style.getPropertyValue('font-family');
    if (!family || !SERIF.test(family)) return;
    style.setProperty('font-family', SANS, style.getPropertyPriority('font-family'));
    const weight = style.getPropertyValue('font-weight');
    if (weight === '' || weight === '400' || weight === 'normal') {
      style.setProperty('font-weight', state.weight, style.getPropertyPriority('font-weight'));
      touched.push(style);
    }
  };
  const walk = (rules) => {
    for (const rule of rules) {
      if (rule.style) swap(rule.style);
      if (rule.cssRules && rule.cssRules.length) walk(rule.cssRules);
    }
  };
  const apply = () => {
    for (const sheet of document.styleSheets) {
      if (done.has(sheet)) continue;
      try { walk(sheet.cssRules); done.add(sheet); } catch { /* a stylesheet from another site, or still loading */ }
    }
    document.querySelectorAll('[style*="font"]').forEach((el) => swap(el.style));
  };

  if (state.face === 'sans') {
    document.documentElement.classList.add('type-sans');
    apply();
    window.addEventListener('load', apply);
    // Stylesheets added later (the signed-in panel, for one) are picked up as they arrive.
    new MutationObserver(() => setTimeout(apply, 60)).observe(document.head, { childList: true });
  }

  // The switch: a small bar at the lower left, shown only in a browser that has opened ?type=….
  const bar = document.createElement('div');
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Type preview');
  bar.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:2147483000;display:flex;align-items:center;gap:4px;padding:5px;border-radius:999px;background:#1d2c3d;color:#f6f1e6;box-shadow:0 8px 24px rgba(8,16,26,.35);font:700 12px/1 "proxima-nova",Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase';
  const button = (label, on, act, title) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    if (title) b.title = title;
    b.setAttribute('aria-pressed', String(on));
    b.style.cssText = 'min-width:44px;min-height:36px;padding:0 12px;border:0;border-radius:999px;cursor:pointer;font:inherit;letter-spacing:inherit;text-transform:inherit;background:' + (on ? '#8fc5d9' : 'transparent') + ';color:' + (on ? '#1d2c3d' : '#f6f1e6');
    b.addEventListener('click', act);
    bar.append(b);
    return b;
  };
  const clean = () => { const url = new URL(location.href); url.searchParams.delete('type'); return url; };
  button('Serif', state.face !== 'sans', () => { state.face = 'serif'; save(); location.replace(clean()); }, 'The site as it is now');
  button('Sans', state.face === 'sans', () => { state.face = 'sans'; save(); location.replace(clean()); }, 'Everything in Proxima Nova');
  if (state.face === 'sans') {
    const gap = document.createElement('span');
    gap.style.cssText = 'width:1px;height:18px;margin:0 4px;background:#f6f1e640';
    bar.append(gap);
    weights.forEach((w) => button(w, state.weight === w, (event) => {
      state.weight = w; save();
      touched.forEach((style) => style.setProperty('font-weight', w, style.getPropertyPriority('font-weight')));
      bar.querySelectorAll('button').forEach((b) => { if (weights.includes(b.textContent)) { const on = b === event.currentTarget; b.setAttribute('aria-pressed', String(on)); b.style.background = on ? '#8fc5d9' : 'transparent'; b.style.color = on ? '#1d2c3d' : '#f6f1e6'; } });
    }, 'Headline weight ' + w));
  }
  const close = button('×', false, () => { try { localStorage.removeItem(KEY); } catch { /* private window */ } location.replace(clean()); }, 'Put the switch away and show the site as it is');
  close.setAttribute('aria-label', 'Close type preview');
  close.removeAttribute('aria-pressed');
  close.style.fontSize = '18px';
  const mount = () => document.body.append(bar);
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
