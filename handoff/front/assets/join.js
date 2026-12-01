/* Sign-up form, SBA Form 641 (December 1, 2026). Plain JavaScript for join/index.html:
   - turns the one long form into three steps (the form works as one page without this file)
   - shows the business or the idea questions from the in-business answer, and "Please specify" for Other
   - checks each step before moving on, with the message under the field and focus on the first problem
   - on "Sign and send": if the form has data-endpoint, posts the answers there in Gravity Forms form 9's keys
     (window.sbdcJoin.toGravityForms builds them); without an endpoint it shows the thank-you as a preview and says
     nothing was sent. Field map: notes/join-form-641.md */
(() => {
  const form = document.getElementById('sj-form');
  if (!form) return;
  form.classList.add('sj-js');
  const steps = [...form.querySelectorAll('.sj-step')];
  const list = [...document.querySelectorAll('.sj-steps li')];
  const count = document.querySelector('.sj-count');
  const done = document.getElementById('sj-done');
  let current = 0;

  // ---- conditional blocks --------------------------------------------------------------------------------------
  const setBlock = (el, on) => {
    el.hidden = !on;
    el.querySelectorAll('input,select,textarea').forEach((c) => { c.disabled = !on; });
  };
  const sync = () => {
    const biz = (form.querySelector('[name="in_business"]:checked') || {}).value || '';
    form.querySelectorAll('[data-if]').forEach((el) => {
      const [name, value] = el.dataset.if.split('=');
      const field = form.elements[name];
      let v = '';
      if (field instanceof RadioNodeList) v = field.value;
      else if (field && field.type === 'checkbox') v = field.checked ? 'on' : '';
      else if (field) v = field.value;
      setBlock(el, value.split('|').includes(v));
    });
    // Nested blocks inside a hidden block stay off
    form.querySelectorAll('[data-if] [data-if]').forEach((el) => { if (el.closest('[data-if][hidden]')) setBlock(el, false); });
    form.dataset.business = biz;
  };
  form.addEventListener('change', sync);
  sync();

  // ---- validation ----------------------------------------------------------------------------------------------
  const labelOf = (c) => {
    const l = form.querySelector(`label[for="${c.id}"]`);
    return (c.dataset.name || (l ? l.textContent : c.name)).replace(/\s*\(optional\)\s*/i, '').trim();
  };
  const errorEl = (c) => document.getElementById(`${c.id || c.dataset.group}-error`);
  const setError = (c, msg, group) => {
    const target = group || c;
    const e = errorEl(target);
    if (e) e.textContent = msg;
    if (group) group.setAttribute('aria-invalid', msg ? 'true' : 'false');
    else c.setAttribute('aria-invalid', msg ? 'true' : 'false');
  };
  const checkControl = (c) => {
    const v = (c.value || '').trim();
    if (c.required && !v) return c.dataset.msg || `Enter ${labelOf(c).toLowerCase()}.`;
    if (!v) return '';
    if (c.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Enter an email address like name@example.com.';
    if (c.type === 'tel' && v.replace(/\D/g, '').length < 10) return 'Enter a phone number with the area code.';
    if (c.dataset.zip !== undefined && !/^\d{5}(-\d{4})?$/.test(v)) return 'Enter a five-digit ZIP code.';
    if (c.type === 'date') {
      const d = new Date(`${v}T00:00:00`);
      if (Number.isNaN(d.getTime())) return 'Enter the date as month, day and year.';
      if (d > new Date()) return 'Enter a date that has already passed.';
    }
    return '';
  };
  const validate = (step) => {
    const bad = [];
    step.querySelectorAll('input:not([type="radio"]):not([type="checkbox"]):not([type="hidden"]),select,textarea').forEach((c) => {
      if (c.disabled) return;
      const msg = checkControl(c);
      setError(c, msg);
      if (msg) bad.push(c);
    });
    step.querySelectorAll('[data-group]').forEach((g) => {
      if (g.closest('[hidden]')) return;
      const picked = g.querySelector('input:checked');
      const msg = picked ? '' : g.dataset.msg;
      setError(null, msg, g);
      if (msg) bad.push(g.querySelector('input'));
    });
    // Focus the problem that comes first on the page
    bad.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    if (bad[0]) bad[0].focus();
    return !bad.length;
  };
  form.addEventListener('input', (e) => {
    const c = e.target;
    if (c.getAttribute('aria-invalid') === 'true' && !checkControl(c)) setError(c, '');
  });
  form.addEventListener('change', (e) => {
    const g = e.target.closest('[data-group]');
    if (g && g.getAttribute('aria-invalid') === 'true') setError(null, '', g);
  });

  // ---- steps ---------------------------------------------------------------------------------------------------
  const show = (i, focus = true) => {
    current = i;
    steps.forEach((s, n) => s.classList.toggle('is-current', n === i));
    list.forEach((li, n) => {
      if (n === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      li.classList.toggle('is-done', n < i);
    });
    if (count) count.textContent = `Step ${i + 1} of ${steps.length}: ${list[i] ? list[i].textContent : ''}`;
    if (focus) {
      const h = steps[i].querySelector('h2');
      const top = form.getBoundingClientRect().top + window.scrollY - 120;
      if (window.scrollY > top) window.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      h.focus({ preventScroll: true });
    }
  };
  form.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    e.preventDefault();
    if (b.dataset.go === 'next') { if (validate(steps[current])) show(current + 1); }
    else show(current - 1);
  });
  show(0, false);

  // ---- answers in Gravity Forms form 9's keys -------------------------------------------------------------------
  const val = (name) => {
    const f = form.elements[name];
    if (!f) return '';
    if (f instanceof RadioNodeList) return f.value;
    if (f.disabled) return '';
    if (f.type === 'checkbox') return f.checked;
    return f.value.trim();
  };
  const mdy = (iso) => { const [y, m, d] = (iso || '').split('-'); return y ? `${m}/${d}/${y}` : ''; };
  const toGravityForms = () => {
    const out = {};
    form.querySelectorAll('[data-gf]').forEach((c) => {
      if (c.disabled || (c.type === 'radio' && !c.checked)) return;
      let v = c.type === 'checkbox' ? (c.checked ? c.dataset.on : c.dataset.off) : c.value.trim();
      if (c.type === 'date') v = mdy(v);
      out[c.dataset.gf] = v;
    });
    if (val('in_business') === 'B' && val('same_address')) {
      out['input_11.1'] = val('home_street'); out['input_11.3'] = val('home_city');
      out['input_11.4'] = val('home_state'); out['input_11.5'] = val('home_zip'); out['input_11.6'] = val('home_country');
    }
    return out;
  };
  window.sbdcJoin = { toGravityForms };

  // ---- send ----------------------------------------------------------------------------------------------------
  const sendError = form.querySelector('.sj-send-error');
  const finish = (sent) => {
    form.hidden = true;
    document.querySelectorAll('.sj-steps li').forEach((li) => { li.removeAttribute('aria-current'); li.classList.add('is-done'); });
    if (count) count.textContent = 'Done';
    done.querySelector('[data-first]').textContent = val('first_name') || 'there';
    done.querySelector('.sj-preview').hidden = sent;
    done.hidden = false;
    const top = done.getBoundingClientRect().top + window.scrollY - 140;
    window.scrollTo({ top: Math.max(0, top) });
    done.querySelector('h2').focus({ preventScroll: true });
  };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validate(steps[current])) return;
    const endpoint = form.dataset.endpoint;
    if (!endpoint) { finish(false); return; }
    const button = form.querySelector('[type="submit"]');
    button.disabled = true; sendError.textContent = '';
    try {
      const body = {};
      Object.entries(toGravityForms()).forEach(([k, v]) => { body[k.replace('.', '_')] = v; });
      const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error(res.status);
      finish(true);
    } catch (err) {
      sendError.textContent = 'We couldn’t send your form. Check your connection and try again, or call (833) ASK-SBDC.';
      button.disabled = false;
    }
  });
})();
