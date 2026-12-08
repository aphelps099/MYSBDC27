/* Registration, SBA Form 641 in five steps (December 7, 2026). Plain JavaScript for join/index.html, grown from join.js:
   - turns the one long form into five steps (the form works as one page without this file)
   - shows the business or the idea questions from the in-business answer, the business address unless it is the
     same as home, and "Other referral source" for Somewhere else
   - employee steppers, the information-release accordion, and the review step built from the answers
   - checks each step before moving on, with the message under the field and focus on the first problem
   - on "Submit application": if the form has data-endpoint, posts the answers there in Gravity Forms form 9's keys
     (window.sbdcJoin.toGravityForms builds them; fields without data-gf have no form 9 input yet and are not sent);
     without an endpoint it shows the thank-you as a preview and says nothing was sent. Field map: notes/join-form-641.md */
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
    if (c.type === 'number' && (!/^\d+$/.test(v) || Number(v) > 9999)) return 'Enter a whole number, 0 or more.';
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

  // ---- steppers, accordion ---------------------------------------------------------------------------------------
  form.addEventListener('click', (e) => {
    const s = e.target.closest('[data-step]');
    if (s) {
      const input = s.parentElement.querySelector('input');
      const n = Math.max(0, Math.min(9999, (parseInt(input.value, 10) || 0) + Number(s.dataset.step)));
      input.value = n;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    const a = e.target.closest('.rg-acc-btn');
    if (a) {
      const open = a.getAttribute('aria-expanded') !== 'true';
      a.setAttribute('aria-expanded', String(open));
      document.getElementById(a.getAttribute('aria-controls')).hidden = !open;
    }
  });
  form.querySelectorAll('.rg-acc-btn').forEach((a) => {
    a.setAttribute('aria-expanded', 'false');
    document.getElementById(a.getAttribute('aria-controls')).hidden = true;
  });

  // ---- review ----------------------------------------------------------------------------------------------------
  const shown = (name) => {
    const f = form.elements[name];
    if (!f) return '';
    if (f instanceof RadioNodeList) {
      const c = [...f].find((r) => r.checked);
      return c ? c.closest('label').querySelector('strong').textContent : '';
    }
    if (f.disabled) return '';
    if (f.tagName === 'SELECT') return f.value ? f.options[f.selectedIndex].textContent : '';
    if (f.type === 'date' && f.value) return new Date(`${f.value}T00:00:00`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    return f.value.trim();
  };
  const line = (...names) => names.map(shown).filter(Boolean).join(', ');
  const buildReview = () => {
    const box = document.getElementById('rg-review');
    const inBiz = form.elements.in_business.value === 'B';
    const same = form.elements.same_address.checked;
    const home = `${line('home_street', 'home_city', 'home_state')} ${shown('home_zip')}`.trim();
    const sections = [
      ['Contact details', 0, [
        ['Name', `${shown('first_name')} ${shown('last_name')}`.trim()], ['Preferred language', shown('language')],
        ['Email address', shown('email')], ['Phone number', shown('phone')], ['Home address', home, true]]],
      ['Business details', 1, inBiz ? [
        ['In business today?', shown('in_business')], ['How long?', shown('business_age')],
        ['Business name', shown('business_name')], ['Your position', shown('position')],
        ['Started doing business', shown('business_established')], ['Kind of business', shown('business_kind')],
        ['How it’s set up', shown('business_setup')], ['Employees', `${shown('employees_full_time') || 0} full-time, ${shown('employees_part_time') || 0} part-time`],
        ['Sales, last 12 months', shown('sales')], ['Help wanted with', shown('help_with')],
        ['Business address', same ? 'Same as home address' : `${line('business_street', 'business_city', 'business_state')} ${shown('business_zip')}`.trim(), true],
        ['Products or services', shown('business_about'), true]] : [
        ['In business today?', shown('in_business'), true], ['Your idea', shown('idea_about'), true]]],
      ['Choices and signature', 2, [
        ['Newsletter', shown('newsletter')], ['Information release', shown('privacy_release')],
        ['Referred by', [shown('referred_by'), shown('referred_other')].filter(Boolean).join(': ')],
        ['Terms of Service', form.elements.agree.checked ? 'Agreed' : ''], ['Signed', shown('signature'), true]]],
    ];
    box.textContent = '';
    sections.forEach(([title, step, rows]) => {
      const sec = document.createElement('section');
      const head = document.createElement('header');
      const h = document.createElement('h3'); h.textContent = title;
      const edit = document.createElement('button');
      edit.type = 'button'; edit.className = 'rg-edit'; edit.dataset.go = String(step);
      edit.textContent = 'Edit'; edit.setAttribute('aria-label', `Edit ${title.toLowerCase()}`);
      head.append(h, edit);
      const dl = document.createElement('dl');
      rows.forEach(([k, v, wide]) => {
        if (!v) return;
        const row = document.createElement('div'); if (wide) row.className = 'is-wide';
        const dt = document.createElement('dt'); dt.textContent = k;
        const dd = document.createElement('dd'); dd.textContent = v;
        row.append(dt, dd); dl.append(row);
      });
      sec.append(head, dl); box.append(sec);
    });
  };

  // ---- leaving -------------------------------------------------------------------------------------------------
  // Ask before "Back to site" throws away typed answers. Nothing typed, or the application sent: just go.
  const leave = document.getElementById('rg-leave');
  let dirty = false;
  form.addEventListener('input', () => { dirty = true; });
  form.addEventListener('change', () => { dirty = true; });
  document.addEventListener('click', (e) => {
    const ask = e.target.closest('[data-leave="ask"]');
    if (ask && dirty && leave && leave.showModal && !document.body.classList.contains('rg-is-done')) {
      e.preventDefault();
      leave.querySelector('.rg-leave-go').href = ask.href;
      leave.showModal();
      return;
    }
    if (e.target.closest('[data-leave="stay"]')) leave.close();
  });

  // ---- steps ---------------------------------------------------------------------------------------------------
  const show = (i, focus = true) => {
    current = i;
    steps.forEach((s, n) => s.classList.toggle('is-current', n === i));
    list.forEach((li, n) => {
      if (n === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      li.classList.toggle('is-done', n < i);
    });
    if (count) count.textContent = `Step ${i + 1} of ${steps.length}: ${list[i] ? list[i].dataset.name : ''}`;
    if (i === steps.length - 1) buildReview();
    if (focus) {
      const h = steps[i].querySelector('h2');
      const top = form.getBoundingClientRect().top + window.scrollY - 32;
      if (window.scrollY > top) window.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      h.focus({ preventScroll: true });
    }
  };
  form.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    e.preventDefault();
    if (b.dataset.go === 'next') { if (validate(steps[current])) show(current + 1); }
    else if (b.dataset.go === 'back') show(current - 1);
    else show(Number(b.dataset.go));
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
  const shell = document.getElementById('rg-shell');
  const finish = (sent) => {
    shell.hidden = true;
    document.body.classList.add('rg-is-done');
    if (count) count.textContent = 'Application complete';
    done.querySelector('[data-first]').textContent = val('first_name') || 'there';
    if (val('email')) done.querySelector('[data-email]').textContent = val('email');
    done.querySelector('.sj-preview').hidden = sent;
    done.hidden = false;
    window.scrollTo({ top: 0 });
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
