/* Signed-in clients on the public site — December 17, 2026.
   Pages are cached and the same for everyone, so this asks MySBDC who is signed in and changes the
   page in the browser: the header's MySBDC link becomes the person's initials and first name and
   opens a narrow panel (their trainings, their advisor, the way into the full dashboard), "Get
   advising" steps aside, and a training page's Register button registers them in place.
   Signed out, or if MySBDC does not answer, the page stays exactly as it was built.
   Loaded by site-nav.js on every page; styles in site-account.css. */
(() => {
  const nav = document.querySelector('[data-site-nav]');
  const link = nav && nav.querySelector('.site-nav-mysbdc');
  if (!link) return;
  let app;
  try { app = new URL(link.href); } catch { return; }
  if (app.origin === location.origin) return;

  const API = app.origin + '/wp-json/mysbdc/v1/me';
  const KEY = 'mysbdc:account';
  const root = document.documentElement;
  const home = nav.querySelector('.site-nav-brand')?.href || location.origin + '/';
  const signInUrl = () => app.origin + '/login/?redirect_to=' + encodeURIComponent(location.href.split('#')[0]);

  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = new URL('site-account.css', document.currentScript?.src || location.href).href;
  document.head.append(css);

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const KINDS = { online: 'Online', 'in-person': 'In person', hybrid: 'In person and online' };
  const safeUrl = (url, fallback) => { try { return new URL(url).origin === app.origin ? url : fallback; } catch { return fallback; } };

  let me = null, panel = null, opener = null;

  /* ---------- Header ---------- */
  const mobileLink = nav.querySelector('.site-menu-mysbdc');
  let small = null;
  const plain = { link: link.innerHTML, mobile: mobileLink ? mobileLink.textContent : '' };
  function showSignedOut() {
    try { sessionStorage.removeItem(KEY); } catch {}
    if (!root.classList.contains('is-signed-in')) return;
    root.classList.remove('is-signed-in');
    link.classList.remove('is-account');
    ['role', 'aria-haspopup', 'aria-label', 'aria-expanded'].forEach(name => link.removeAttribute(name));
    link.innerHTML = plain.link;
    small?.remove();
    small = null;
    if (mobileLink) mobileLink.textContent = plain.mobile;
  }
  function showSignedIn(person) {
    const initials = person.initials || (person.first_name || '?').charAt(0).toUpperCase();
    root.classList.add('is-signed-in');
    link.classList.add('is-account');
    link.setAttribute('role', 'button');
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-label', 'Your MySBDC, ' + (person.first_name || 'signed in'));
    link.replaceChildren(el('span', 'sa-dot', initials), el('span', 'sa-name', person.first_name || 'MySBDC'));
    if (!small) {
      // Phones and tablets: the initials sit beside Menu, where Get advising was.
      small = el('button', 'site-account-btn');
      small.type = 'button';
      small.setAttribute('aria-haspopup', 'dialog');
      small.addEventListener('click', () => open(small));
      nav.querySelector('.site-nav-toggle')?.before(small);
    }
    small.setAttribute('aria-label', 'Your MySBDC, ' + (person.first_name || 'signed in'));
    small.replaceChildren(el('span', 'sa-dot', initials));
    if (mobileLink) mobileLink.textContent = 'My account';
  }
  link.addEventListener('click', event => {
    if (!me) return;
    event.preventDefault();
    open(link);
  });
  link.addEventListener('keydown', event => {
    if (me && event.key === ' ') { event.preventDefault(); open(link); }
  });
  mobileLink?.addEventListener('click', event => {
    if (!me) return;
    event.preventDefault();
    nav.querySelector('.site-menu-close')?.click();
    open(nav.querySelector('.site-nav-toggle'));
  });

  // The last answer in this tab paints at once, so the header does not flip on every page.
  try {
    const kept = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (kept && kept.first_name) showSignedIn(kept);
  } catch {}

  /* ---------- Panel ---------- */
  function trainingRow(training) {
    const [y, m, d] = String(training.start_date || '').slice(0, 10).split('-').map(Number);
    const row = el('a', 'sa-tile');
    row.href = training.listed ? home + 'training/events/' + training.id + '/' : safeUrl(training.url, me.dashboard_url);
    const date = el('span', 'sa-date');
    date.setAttribute('aria-hidden', 'true');
    date.append(el('b', '', MONTHS[m - 1] || ''), el('i', '', d ? String(d) : ''));
    const text = el('span', 'sa-what');
    const when = [y && m && d ? DAYS[new Date(y, m - 1, d).getDay()] : '', training.time_span, KINDS[training.kind]].filter(Boolean).join(' · ');
    text.append(el('b', '', training.title), el('span', '', when));
    row.append(date, text);
    return row;
  }
  function section(title) {
    const box = el('section', 'sa-sec');
    box.append(el('h2', '', title));
    return box;
  }
  function build() {
    panel = el('dialog', 'sa');
    panel.setAttribute('aria-label', 'Your MySBDC');
    const body = el('div', 'sa-body');

    const head = el('div', 'sa-head');
    const who = el('div', 'sa-who');
    who.append(el('b', '', me.first_name || 'MySBDC'));
    if (me.business) who.append(el('span', '', me.business));
    const close = el('button', 'sa-close');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close');
    close.addEventListener('click', () => panel.close());
    const dot = el('span', 'sa-dot', me.initials || '');
    dot.setAttribute('aria-hidden', 'true');
    head.append(dot, who, close);

    const trainings = section('My trainings');
    trainings.dataset.sa = 'trainings';

    body.append(head, trainings);

    if (me.advisor && me.advisor.name) {
      const advisor = section('Your advisor');
      const card = el('div', 'sa-advisor');
      let face;
      if (me.advisor.photo && safeUrl(me.advisor.photo, '')) {
        face = el('img', 'sa-dot sa-dot--advisor');
        face.src = me.advisor.photo; face.alt = ''; face.loading = 'lazy';
      } else {
        face = el('span', 'sa-dot sa-dot--advisor', me.advisor.initials || '');
        face.setAttribute('aria-hidden', 'true');
      }
      const name = el('div', 'sa-who');
      name.append(el('b', '', me.advisor.name));
      if (me.advisor.center) name.append(el('span', '', me.advisor.center));
      card.append(face, name);
      advisor.append(card);
      body.append(advisor);
    }

    const foot = el('div', 'sa-foot');
    const full = el('a', 'sa-open', 'Open full dashboard');
    full.href = safeUrl(me.dashboard_url, app.origin + '/');
    const links = el('div', 'sa-links');
    if (me.settings_url) {
      const settings = el('a', '', 'Settings');
      settings.href = safeUrl(me.settings_url, app.origin + '/');
      links.append(settings);
    }
    const out = el('a', '', 'Sign out');
    try {
      const url = new URL(safeUrl(me.sign_out_url, app.origin + '/'));
      url.searchParams.set('redirect_to', location.href.split('#')[0]);
      out.href = url.href;
    } catch { out.href = app.origin + '/'; }
    out.addEventListener('click', () => { try { sessionStorage.removeItem(KEY); } catch {} });
    links.append(out);
    foot.append(full, el('p', '', 'Documents, milestones and your full history.'), links);
    body.append(foot);

    panel.append(body);
    // A click on the dimmed page closes the panel.
    panel.addEventListener('click', event => { if (event.target === panel) panel.close(); });
    panel.addEventListener('close', () => {
      root.classList.remove('sa-open-page');
      [link, small].forEach(button => button?.setAttribute('aria-expanded', 'false'));
      opener?.focus?.({ preventScroll: true });
    });
    document.body.append(panel);
    fillTrainings();
  }
  function fillTrainings() {
    const box = panel?.querySelector('[data-sa="trainings"]');
    if (!box) return;
    const list = me.trainings || [];
    const more = el('a', 'sa-more', list.length ? 'Find more training' : 'Find a training');
    more.href = home + 'training/#upcoming';
    const rows = list.map(trainingRow);
    if (!list.length) rows.push(el('p', 'sa-none', 'You have no trainings coming up.'));
    if (me.training_count > list.length) {
      const all = el('a', 'sa-all', 'All ' + me.training_count + ' of my trainings');
      all.href = safeUrl(me.trainings_url, me.dashboard_url);
      rows.push(all);
    }
    box.replaceChildren(box.querySelector('h2'), ...rows, more);
  }
  function open(from) {
    if (!me) return;
    if (!panel) build();
    if (panel.open) return;
    opener = from || link;
    [link, small].forEach(button => button?.setAttribute('aria-expanded', 'true'));
    root.classList.add('sa-open-page');
    panel.showModal();
    panel.querySelector('.sa-close')?.focus({ preventScroll: true });
  }

  /* ---------- Register, on a training page ---------- */
  const action = document.querySelector('.ev-action');
  const button = action && action.querySelector('[data-ev-register]');
  const eventId = button ? Number(button.dataset.evRegister) : 0;

  function note(text) {
    let line = action.querySelector('.ev-note');
    if (!line) { line = el('p', 'ev-note'); action.append(line); }
    line.textContent = text;
    return line;
  }
  function showRegistered(kind, calendarUrl) {
    const done = el('div', 'ev-done');
    done.setAttribute('role', 'status');
    const where = { 'in-person': 'The address and details are in your email.', hybrid: 'The address and the link to join are in your email.' }[kind] || 'The link to join is in your email.';
    done.append(el('b', '', 'You’re registered.'), el('span', '', where));
    const links = el('p', 'ev-after');
    if (calendarUrl && /^data:text\/calendar[;,]/.test(calendarUrl)) {
      const calendar = el('a', '', 'Add to calendar');
      calendar.href = calendarUrl;
      calendar.download = 'training.ics';
      links.append(calendar);
    }
    const mine = el('button', '', 'See my trainings');
    mine.type = 'button';
    mine.addEventListener('click', () => open(mine));
    links.append(mine);
    action.replaceChildren(done, links);
  }
  function fail(text, finishUrl) {
    button.classList.remove('is-busy');
    button.removeAttribute('aria-disabled');
    button.textContent = 'Register';
    const line = note(text);
    line.classList.add('ev-problem');
    line.setAttribute('role', 'alert');
    if (finishUrl && safeUrl(finishUrl, '')) {
      button.textContent = 'Finish setting up';
      button.href = finishUrl;
      button.dataset.evFinish = '1';
    }
  }
  async function register(event) {
    if (!me || button.dataset.evFinish) return; // signed out, or finishing sign-up: the link itself is the way on
    event.preventDefault();
    if (button.classList.contains('is-busy')) return;
    button.classList.add('is-busy');
    button.setAttribute('aria-disabled', 'true');
    button.textContent = 'Registering…';
    let status = 0, data = null;
    try {
      const response = await fetch(API + '/trainings', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event_id: eventId }) });
      status = response.status;
      data = await response.json();
    } catch {}
    if (data && data.ok) {
      const training = data.training || { id: eventId };
      if (!me.registered_ids.includes(eventId)) {
        me.registered_ids.push(eventId);
        me.training_count = (me.training_count || 0) + 1;
        me.trainings = [...(me.trainings || []), training].sort((a, b) => String(a.start_date).localeCompare(String(b.start_date))).slice(0, 3);
        fillTrainings();
      }
      showRegistered(training.kind, data.calendar_url);
    } else if (status === 401) {
      try { sessionStorage.removeItem(KEY); } catch {}
      location.href = signInUrl();
    } else if (data && data.reason === 'no_contact_record') {
      fail('One more step: finish setting up your MySBDC account, then register.', data.finish_url);
    } else if (data && data.reason === 'event_not_open') {
      fail('Registration for this session has closed.');
    } else {
      fail('We couldn’t register you just now. Try again, or call (833) ASK-SBDC.');
    }
  }
  if (button && eventId) button.addEventListener('click', register);

  /* ---------- Ask MySBDC ---------- */
  fetch(API, { credentials: 'include', headers: { Accept: 'application/json' } })
    .then(response => response.ok ? response.json() : Promise.reject())
    .then(data => {
      if (!data || typeof data.signed_in !== 'boolean') return;
      if (!data.signed_in) {
        showSignedOut();
        // MySBDC answered, so signing in can come straight back to this page.
        link.href = signInUrl();
        if (mobileLink) mobileLink.href = signInUrl();
        if (button && eventId) button.href = signInUrl();
        return;
      }
      me = data;
      me.registered_ids = (me.registered_ids || []).map(Number);
      try { sessionStorage.setItem(KEY, JSON.stringify({ first_name: me.first_name, initials: me.initials })); } catch {}
      showSignedIn(me);
      if (button && eventId) {
        if (me.registered_ids.includes(eventId)) {
          const mine = (me.trainings || []).find(training => training.id === eventId);
          showRegistered(mine ? mine.kind : button.dataset.evKind);
        } else {
          button.setAttribute('role', 'button');
          note('You’re signed in as ' + (me.first_name || 'a MySBDC client') + '.');
        }
      }
    })
    .catch(() => {
      // No answer: a header painted from memory goes back to the plain link.
      if (!me) showSignedOut();
    });
})();
