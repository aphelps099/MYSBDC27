/* Share your success (/success/) — December 19, 2026.
   A second way to report a milestone, beside the MySBDC dashboard; it replaces nothing.
   The page asks MySBDC who is signed in and which of their businesses may report
   (GET /wp-json/mysbdc/v1/me/milestones), then walks through the dashboard's own steps:
   business (only when there is more than one), milestone, details, confirm, review, thanks.
   The chosen business travels with the entry; the business selected in the dashboard is not changed.

   Sending is not built yet. Until MySBDC answers submit_open: true, the review step says so and
   nothing leaves the page.

   ?sample=signed-out | no-business | not-open | one | many | error shows a state with sample
   data and no call to MySBDC (add &open=1 to walk through to the thanks screen). A copy of the
   page that is not on the website (a local file, the design preview) always uses sample data. */
(() => {
  const root = document.querySelector('[data-success]');
  if (!root) return;

  const params = new URLSearchParams(location.search);
  const loginLink = document.querySelector('.site-nav-mysbdc');
  let app = null;
  try { app = new URL(loginLink.href); } catch {}
  const live = !!app && app.origin !== location.origin && /^https?:$/.test(location.protocol);
  const sample = params.get('sample') || (live ? '' : 'many');
  const portal = live ? app.origin : 'https://my.norcalsbdc.org';

  const MILESTONES = [
    { key: 'milestone-hired-employees', type: 'hired', label: 'Hired employees', name: 'Hired employees', line: 'New people on the team.', group: 'Hired New Employees' },
    { key: 'milestone-increased-revenue', type: 'sales', label: 'Sales grew', name: 'Increased revenue', line: 'More coming in than last year.', group: 'Increased Sales/Gross Revenue' },
    { key: 'milestone-received-funding', type: 'funding', label: 'Got funding', name: 'Received funding', line: 'New capital. New possibilities.', group: 'Business Funding' },
    { key: 'milestone-started-business', type: 'started', label: 'Started a business', name: 'Started a business', line: 'Open and operating.', group: 'Started New Business' },
  ];
  const FUNDING = [
    ['commercial-loan', 'Commercial (Bank) Loan'], ['crowd-funding', 'Crowd Funding'], ['equipment-loan', 'Equipment Loan or Financing'],
    ['seed-funding', 'Equity Investment: Seed Funding'], ['grants', 'Grants'], ['loc', 'Line of Credit'], ['local-loan', 'Local Loan'],
    ['micro-loan', 'Micro-Loan'], ['other-equity', 'Other Equity Investment'], ['other-investment', 'Owner Investment'],
    ['private-non-institution', 'Private Non-Institution'], ['sba-loan', 'SBA Loan'], ['venture-capital', 'Venture Capital'],
  ];
  const STRUCTURES = [['BC', 'B Corporation'], ['CC', 'C Corporation'], ['CO', 'Corporation'], ['L', 'Limited Liability Co.'], ['NP', 'Non-profit Organization'], ['P', 'Partnership'], ['I', 'Sole Proprietorship'], ['S', 'Sub S Corporation']];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const SAMPLES = {
    'signed-out': { signed_in: false },
    'no-business': { signed_in: true, first_name: 'Maria', businesses: [] },
    'not-open': { signed_in: true, first_name: 'Maria', businesses: [
      { id: 11, name: 'Redwood Roasters', can_report: false, note: 'Not open yet. Milestones open once this business is working with an SBDC advisor.' }] },
    one: { signed_in: true, first_name: 'Maria', businesses: [
      { id: 12, name: 'Northstar Provisions', can_report: true, current: true, on_record: { full_time_employees: 6, part_time_employees: 3, gross_sales: 480000 } }] },
    many: { signed_in: true, first_name: 'Maria', businesses: [
      { id: 12, name: 'Northstar Provisions', can_report: true, current: true, on_record: { full_time_employees: 6, part_time_employees: 3, gross_sales: 480000 } },
      { id: 13, name: 'Humboldt Bay Catering', can_report: true, on_record: { full_time_employees: 2, part_time_employees: 0, gross_sales: 95000 } },
      { id: 11, name: 'Redwood Roasters', can_report: false, note: 'Not open yet. Milestones open once this business is working with an SBDC advisor.' }] },
  };

  let me = null, business = null, milestone = null, step = 0, values = {};

  /* ---------- Small helpers ---------- */
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };
  const uid = (() => { let n = 0; return () => 'sx-' + (++n); })();
  const dashboard = () => (me && me.dashboard_url) || portal + '/';
  const milestonesUrl = () => (me && me.milestones_url) || portal + '/milestones/';
  const money = n => '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const toNumber = text => { const n = parseFloat(String(text).replace(/[$,\s]/g, '')); return isFinite(n) ? n : NaN; };
  const today = () => { const d = new Date(); return MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear(); };
  const button = (label, onClick, cls = 'btn') => { const b = el('button', cls, label); b.type = 'button'; b.addEventListener('click', onClick); return b; };
  const link = (label, href, cls = 'st-link') => { const a = el('a', cls, label); a.href = href; return a; };

  function paint(nodes, focus) {
    const bar = sample ? sampleBar() : null;
    root.replaceChildren(...[bar, ...nodes].filter(Boolean));
    if (focus) { focus.tabIndex = -1; focus.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }
  }
  function opening(headline, lead) {
    const head = el('h1', 'sx-head', headline);
    const nodes = [el('p', 'sx-cap', 'Share your success'), head];
    if (lead) nodes.push(el('p', 'sx-lead', lead));
    return { head, nodes };
  }
  function businessLine() {
    const line = el('p', 'sx-biz');
    line.append(el('span', '', 'Reporting for'), el('b', '', business.name));
    if (me.businesses.length > 1) line.append(button('Change', showBusinesses, 'sx-text'));
    return line;
  }
  function sampleBar() {
    const bar = el('nav', 'sx-sample');
    bar.setAttribute('aria-label', 'Preview states');
    bar.append(el('b', '', 'Preview, sample data:'));
    [['many', 'Several businesses'], ['one', 'One business'], ['not-open', 'Not open yet'], ['no-business', 'No business'], ['signed-out', 'Signed out'], ['error', 'MySBDC not answering']].forEach(([key, label]) => {
      const a = el('a', '', label);
      a.href = '?sample=' + key + (params.get('open') ? '&open=1' : '');
      if (key === sample) a.setAttribute('aria-current', 'true');
      bar.append(a);
    });
    const open = el('a', '', params.get('open') ? 'Sending: on (sample)' : 'Sending: off');
    open.href = '?sample=' + sample + (params.get('open') ? '' : '&open=1');
    bar.append(open);
    return bar;
  }

  /* ---------- Opening states ---------- */
  function showSignedOut() {
    const { head, nodes } = opening('Sign in to share a milestone.', 'New jobs, sales, funding or a business start: tell us in a few minutes. You sign in with your MySBDC account and come straight back here.');
    const actions = el('div', 'sx-actions');
    actions.append(link('Sign in to MySBDC', portal + '/login/?redirect_to=' + encodeURIComponent(location.href.split('#')[0].split('?')[0]), 'btn'));
    paint([...nodes, actions], null);
    return head;
  }
  function showError() {
    const { nodes } = opening('MySBDC is not answering.', 'Nothing was sent. Try again in a minute, or report your milestone in your MySBDC dashboard.');
    const actions = el('div', 'sx-actions');
    actions.append(button('Try again', load), link('Go to your dashboard', milestonesUrl()));
    paint([...nodes, actions]);
  }
  function showNoBusiness() {
    const { nodes } = opening('There is no business on your MySBDC account yet.', 'Milestones are reported for a business. Once yours is on your account, this is where you report new jobs, sales and funding.');
    const actions = el('div', 'sx-actions');
    actions.append(link('Go to your dashboard', dashboard()));
    paint([...nodes, actions]);
  }
  function showClosed() {
    const { nodes } = opening('Milestones are not open for this business yet.', 'Once you are working with an SBDC advisor, this is where you report new jobs, sales and funding.');
    const list = el('ul', 'sx-list');
    me.businesses.forEach(b => list.append(businessRow(b)));
    const actions = el('div', 'sx-actions');
    actions.append(link('Go to your dashboard', dashboard()));
    paint([...nodes, list, actions]);
  }
  function businessRow(b) {
    const item = el('li');
    const row = b.can_report ? button('', () => { business = b; showMilestones(); }, 'sx-pick') : el('div', 'sx-pick is-closed');
    row.append(el('b', '', b.name));
    if (!b.can_report) row.append(el('small', '', b.note || 'Not open yet.'));
    item.append(row);
    return item;
  }
  function showBusinesses() {
    const { head, nodes } = opening('Which business is this for?');
    const list = el('ul', 'sx-list');
    me.businesses.forEach(b => list.append(businessRow(b)));
    paint([...nodes, list], business ? head : null);
  }
  function showMilestones(moved = true) {
    milestone = null; values = {}; step = 0;
    const { head, nodes } = opening('What happened?', 'Choose one. You can add another when you finish.');
    const grid = el('ul', 'sx-grid');
    MILESTONES.forEach(m => {
      const item = el('li');
      const tile = button('', () => { milestone = m; values = {}; step = 0; showForm(); }, 'sx-tile');
      tile.dataset.type = m.type;
      tile.append(el('b', '', m.label), el('span', '', m.line));
      item.append(tile);
      grid.append(item);
    });
    paint([...nodes, businessLine(), grid], moved ? head : null);
  }

  /* ---------- Fields ---------- */
  function more(summary, build) {
    const box = el('details', 'sx-more');
    box.append(el('summary', '', summary));
    build(box);
    return box;
  }
  function field(name, label, opts = {}) {
    const wrap = el('div', 'sx-field');
    wrap.dataset.field = name;
    const id = uid();
    const lab = el('label', '', label);
    lab.htmlFor = id;
    let input;
    if (opts.type === 'textarea') { input = el('textarea'); input.rows = 5; }
    else if (opts.type === 'select') {
      input = el('select');
      input.append(new Option('Select one', ''));
      opts.options.forEach(([v, t]) => input.append(new Option(t, v)));
    } else {
      input = el('input');
      input.type = opts.type === 'date' ? 'date' : 'text';
      if (opts.type === 'number') input.inputMode = 'numeric';
      if (opts.type === 'money') input.inputMode = 'decimal';
      if (opts.autocomplete) input.autocomplete = opts.autocomplete;
    }
    if (input.type === 'date') input.style.cssText = 'width:100%;min-height:56px;padding:0 16px;border:1px solid #77848C;border-radius:6px;background:#FDFDFD;font-size:17px';
    input.id = id;
    input.name = name;
    if (values[name] != null) input.value = values[name];
    input.addEventListener('input', () => { values[name] = input.value; wrap.classList.remove('has-error'); wrap.querySelector('.sx-error')?.remove(); });
    if (opts.type === 'money') input.addEventListener('blur', () => { const n = toNumber(input.value); if (!isNaN(n)) { input.value = n.toLocaleString('en-US', { maximumFractionDigits: 2 }); values[name] = input.value; } });
    wrap.append(lab);
    if (opts.hint) { const hint = el('p', 'sx-hint', opts.hint); hint.id = id + '-h'; input.setAttribute('aria-describedby', hint.id); wrap.append(hint); }
    if (opts.type === 'money') { const box = el('div', 'sx-money'); box.append(input); wrap.append(box); } else wrap.append(input);
    if (opts.more) wrap.append(opts.more);
    return wrap;
  }
  function radios(name, legend, options, onChange, pair) {
    const wrap = el('fieldset', 'sx-field');
    wrap.dataset.field = name;
    wrap.append(el('legend', '', legend));
    const list = el('div', 'sx-options' + (pair ? ' is-pair' : ''));
    options.forEach(([value, text]) => {
      const row = el('label', 'sx-option');
      const input = el('input');
      input.type = 'radio'; input.name = name; input.value = value;
      input.checked = values[name] === value;
      input.addEventListener('change', () => { values[name] = value; wrap.querySelector('.sx-error')?.remove(); onChange && onChange(value); });
      row.append(input, el('span', '', text));
      list.append(row);
    });
    wrap.append(list);
    return wrap;
  }
  function fail(wrap, message) {
    if (!wrap) return;
    wrap.classList.add('has-error');
    wrap.querySelector('.sx-error')?.remove();
    const note = el('p', 'sx-error', message);
    note.setAttribute('role', 'alert');
    wrap.append(note);
  }

  /* ---------- Step 1: details, one builder per milestone ---------- */
  const details = {
    hired(body) {
      body.append(el('p', 'sx-lead', 'Please enter the total number of current full-time and part-time employees for your business. Don’t forget to include yourself in the employee count if you’re updating a new business.'),
        el('p', 'sx-lead', 'This helps SBDC track the job creation impact of our services.'));
      const grid = el('div', 'sx-fields is-two');
      grid.append(
        field('full_time_employees', 'Full time employees', { type: 'number', hint: 'Be sure to include yourself as an employee.',
          more: more('Who counts?', box => box.append(el('p', '', 'Enter your current number of employees. Be sure to include yourself and any owners/partners. Please, DO NOT include contractors. Include yourself if you are on payroll or take an owner’s draw. If you are a sole proprietor, count yourself as 1 employee.'))) }),
        field('part_time_employees', 'Part time employees', { type: 'number', hint: 'Be sure to include yourself as an employee if you work part-time.',
          more: more('Who counts?', box => box.append(el('p', '', 'Include yourself if you are a part-time employee and did not already count yourself as full-time.'))) }));
      body.append(grid);
    },
    sales(body) {
      body.append(el('p', 'sx-lead', 'Enter your business’s gross revenue for the most recent fiscal year. You can find this on your tax forms.'));
      const grid = el('div', 'sx-fields');
      grid.append(field('gross_sales', 'Last year’s gross revenue', { type: 'money',
        more: more('Where to find it', box => {
          box.append(el('p', '', 'This can typically be found on your business tax return:'));
          const list = el('ul');
          ['Form 1120 (C Corporations): Line 1a', 'Form 1120S (S Corporations): Line 1a', 'Form 1065 (Partnerships): Line 1a', 'Schedule C (Sole Proprietorships): Line 1'].forEach(t => list.append(el('li', '', t)));
          box.append(list, el('p', '', 'If you haven’t filed taxes for the most recent year, provide your best estimate.'));
        }) }));
      body.append(grid);
    },
    funding(body) {
      body.append(el('p', 'sx-lead', 'If you have secured new funding for your business since your last interaction with the SBDC, please enter the funding amount below.'),
        el('p', 'sx-lead', 'This could include owner investment, loans, grants, or other forms of capital.'));
      values.sources = values.sources || {};
      const grid = el('div', 'sx-fields');
      const pick = el('fieldset', 'sx-field');
      pick.dataset.field = 'additional_funding';
      pick.append(el('legend', '', 'Where did the funding come from?'), el('p', 'sx-hint', 'Select each source, then enter its amount.'));
      const pills = el('div', 'sx-pills');
      const rows = el('div', 'sx-sources');
      const drawRows = () => {
        rows.replaceChildren();
        FUNDING.filter(([key]) => key in values.sources).forEach(([key, label]) => {
          const row = el('div', 'sx-source');
          row.dataset.source = key;
          const id = uid();
          const lab = el('label', '', label);
          lab.htmlFor = id;
          const box = el('div', 'sx-money');
          const input = el('input');
          input.type = 'text'; input.inputMode = 'decimal'; input.id = id; input.value = values.sources[key];
          input.setAttribute('aria-label', label + ', amount');
          input.addEventListener('input', () => { values.sources[key] = input.value; row.classList.remove('has-error'); row.querySelector('.sx-error')?.remove(); });
          input.addEventListener('blur', () => { const n = toNumber(input.value); if (!isNaN(n)) { input.value = n.toLocaleString('en-US', { maximumFractionDigits: 2 }); values.sources[key] = input.value; } });
          box.append(input);
          row.append(lab, box, button('Remove', () => { delete values.sources[key]; drawPills(); drawRows(); }, 'sx-text'));
          rows.append(row);
        });
        rows.hidden = !rows.children.length;
      };
      const drawPills = () => {
        pills.replaceChildren();
        FUNDING.forEach(([key, label]) => {
          const pill = button(label, () => {
            if (key in values.sources) delete values.sources[key]; else values.sources[key] = '';
            pick.querySelector(':scope > .sx-error')?.remove();
            drawPills(); drawRows();
            if (key in values.sources) rows.querySelector('[data-source="' + key + '"] input')?.focus();
          }, 'sx-pill');
          pill.setAttribute('aria-pressed', key in values.sources ? 'true' : 'false');
          pills.append(pill);
        });
      };
      drawPills(); drawRows();
      pick.append(pills, rows);
      const amount = field('investment_amount', 'How much did you invest?', { type: 'money',
        more: more('What to include', box => box.append(el('p', '', 'Enter the total amount of funding that you personally invested into your business in the last 12 months.'))) });
      amount.hidden = values.invested_own_money !== '1';
      const own = radios('invested_own_money', 'In the last 12 months, did you also invest any of your own money into your business?', [['1', 'Yes'], ['0', 'No']], v => { amount.hidden = v !== '1'; }, true);
      grid.append(pick, own, amount);
      body.append(grid);
    },
    started(body) {
      const box = el('div', 'sx-box');
      box.append(el('b', '', 'New business criteria'), el('p', '', 'To be considered a “New Business”, you must have completed required registration(s) with the local, state, and/or Federal Government (e.g., DBA registration, get a business license, agency issued tax identifications, etc.) AND at least one of the following requirements:'));
      const list = el('ul');
      ['Sold a product/provided services to customers for profit', 'You paid either yourself, employee(s) or contractor(s) to perform essential business functions', 'Invested your own money, got a loan or used a grant to purchase inventory, equipment, or pay for operations', 'Incurred business expenses in the operation of the business'].forEach(t => list.append(el('li', '', t)));
      box.append(list);
      const extra = el('div', 'sx-fields is-two');
      extra.append(
        field('organization_type', 'Business structure', { type: 'select', options: STRUCTURES,
          more: more('Not sure?', b => b.append(el('p', '', 'Select the legal structure of your business. Options include sole proprietorship, partnership, corporation, LLC, and others.'))) }),
        field('date_established', 'Enter your business start date', { type: 'date',
          more: more('Which date?', b => b.append(el('p', '', 'Enter the official start date of your business. This is the date when your business “legally” began operations.'))) }));
      extra.hidden = values.business_start_verification !== '1';
      const check = radios('business_start_verification', 'Does your business meet at least one of the above criteria?', [
        ['1', 'Yes, my business meets at least one of the above criteria.'], ['0', 'No, my business does not yet meet any of the above criteria.']], v => { extra.hidden = v !== '1'; });
      const grid = el('div', 'sx-fields');
      grid.append(box, check, extra);
      grid.style.marginTop = '28px';
      body.append(grid);
    },
  };

  /* ---------- Checking a step ---------- */
  function checkDetails(card) {
    const at = name => card.querySelector('[data-field="' + name + '"]');
    let ok = true;
    const need = (name, test, message) => { if (!test(values[name])) { fail(at(name), message); ok = false; } };
    const whole = v => /^\d+$/.test(String(v ?? '').trim());
    const amount = v => toNumber(v) >= 0;
    if (milestone.type === 'hired') {
      need('full_time_employees', whole, 'Enter a whole number. Use 0 if there are none.');
      need('part_time_employees', whole, 'Enter a whole number. Use 0 if there are none.');
    } else if (milestone.type === 'sales') {
      need('gross_sales', v => toNumber(v) > 0, 'Enter last year’s gross revenue in dollars.');
    } else if (milestone.type === 'funding') {
      Object.keys(values.sources).forEach(key => {
        if (!(toNumber(values.sources[key]) > 0)) { fail(card.querySelector('[data-source="' + key + '"]'), 'Enter the amount for this source.'); ok = false; }
      });
      need('invested_own_money', v => v === '1' || v === '0', 'Choose yes or no.');
      if (values.invested_own_money === '1') need('investment_amount', v => toNumber(v) > 0, 'Enter the amount you invested.');
      if (ok && !Object.keys(values.sources).length && values.invested_own_money !== '1') { fail(at('additional_funding'), 'Select at least one funding source, or answer yes below.'); ok = false; }
    } else {
      need('business_start_verification', v => v === '1' || v === '0', 'Choose yes or no.');
      if (values.business_start_verification === '1') {
        need('organization_type', v => !!v, 'Select a business structure.');
        need('date_established', v => /^\d{4}-\d{2}-\d{2}$/.test(v || '') && v <= new Date().toISOString().slice(0, 10), 'Enter a start date that is not in the future.');
      }
    }
    void amount;
    return ok;
  }
  function checkConfirm(card) {
    if (String(values.signature || '').trim().split(/\s+/).length >= 2) return true;
    fail(card.querySelector('[data-field="signature"]'), 'Type your full name to sign.');
    return false;
  }

  /* ---------- Review ---------- */
  function answers() {
    const rows = [];
    if (milestone.type === 'hired') rows.push(['Full time employees', String(+values.full_time_employees)], ['Part time employees', String(+values.part_time_employees)]);
    if (milestone.type === 'sales') rows.push(['Last year’s gross revenue', money(toNumber(values.gross_sales))]);
    if (milestone.type === 'funding') {
      let total = 0;
      FUNDING.filter(([key]) => key in values.sources).forEach(([key, label]) => { const n = toNumber(values.sources[key]); total += n; rows.push([label, money(n)]); });
      rows.push(['Invested your own money in the last 12 months', values.invested_own_money === '1' ? 'Yes' : 'No']);
      if (values.invested_own_money === '1') { const n = toNumber(values.investment_amount); total += n; rows.push(['Your own investment', money(n)]); }
      rows.push(['Total funding', money(total)]);
    }
    if (milestone.type === 'started') {
      const [y, m, d] = values.date_established.split('-').map(Number);
      rows.push(['Meets the new business criteria', 'Yes'], ['Business structure', (STRUCTURES.find(s => s[0] === values.organization_type) || [])[1] || ''], ['Business start date', MONTHS[m - 1] + ' ' + d + ', ' + y]);
    }
    return rows;
  }
  function lowerNote() {
    const record = business.on_record || {};
    const lines = [];
    const compare = (name, label, show) => {
      const typed = toNumber(values[name]), kept = Number(record[name]);
      if (isFinite(kept) && kept > 0 && typed < kept) lines.push(label + ': ' + show(typed) + ' now, ' + show(kept) + ' on record.');
    };
    if (milestone.type === 'hired') { compare('full_time_employees', 'Full time employees', String); compare('part_time_employees', 'Part time employees', String); }
    if (milestone.type === 'sales') compare('gross_sales', 'Last year’s gross revenue', money);
    if (!lines.length) return null;
    const box = el('div', 'sx-lower');
    box.append(el('p', '', 'Lower than last time. Your record will be updated to the lower figure, and it will not count as growth. If you meant to add to the figure on record, go back and enter the new total.'));
    lines.forEach(t => box.append(el('p', '', t)));
    return box;
  }

  /* ---------- The form ---------- */
  function showForm() {
    const titles = [milestone.group, 'Complete milestone', 'Review and submit'];
    const work = el('div', 'sx-work');
    work.dataset.type = milestone.type;

    const context = el('aside', 'sx-context');
    context.append(el('p', 'sx-cap', 'Your milestone'), el('p', 'sx-context-title', milestone.label), el('p', 'sx-context-text', milestone.line),
      el('p', 'sx-context-foot', 'Nothing is sent until you review and select Submit milestone.'));

    const card = el('div', 'sx-card');
    const top = el('div', 'sx-top');
    const steps = el('nav', 'sx-steps');
    steps.setAttribute('aria-label', 'Progress');
    const dots = el('ol');
    ['Milestone details', 'Confirm', 'Review'].forEach((t, i) => { const li = el('li', i <= step ? 'is-on' : '', t); dots.append(li); });
    steps.append(dots, el('p', '', 'Step ' + (step + 1) + ' of 3'));
    top.append(el('p', 'sx-cap', ['Milestone details', 'Confirm and submit', 'Review'][step]), steps);
    const head = el('h2', '', titles[step]);
    card.append(top, head);

    const nav = el('div', 'sx-nav');
    const back = (label, go) => button(label, go, 'st-back');

    if (step === 0) {
      details[milestone.type](card);
      nav.append(back('Back', () => showMilestones()), button('Continue', () => {
        if (!checkDetails(card)) return card.querySelector('.has-error :is(input,select)')?.focus();
        if (milestone.type === 'started' && values.business_start_verification !== '1') return showNotStarted();
        step = 1; showForm();
      }));
    } else if (step === 1) {
      const grid = el('div', 'sx-fields');
      grid.style.marginTop = '28px';
      grid.append(
        field('feedback', 'Please share your feedback/testimonial of working with SBDC.', { type: 'textarea', hint: 'Describe how the SBDC has assisted your business. Provide specific examples of the support or services you received, such as counseling, training, assistance with funding, or other resources.' }),
        field('signature', 'Signature', { autocomplete: 'name', hint: 'Please provide your full name (First, Middle, Last) indicating your authorization of the data provided.' }));
      card.append(grid);
      nav.append(back('Back', () => { step = 0; showForm(); }), button('Review', () => {
        if (!checkConfirm(card)) return card.querySelector('.has-error input')?.focus();
        step = 2; showForm();
      }));
    } else {
      card.append(el('p', 'sx-lead', 'Please review your milestone submission below. If everything looks correct, select Submit milestone to complete your submission.'));
      const receipt = el('div', 'sx-receipt');
      receipt.append(el('p', 'sx-cap', 'Milestone summary'), el('p', 'sx-receipt-title', business.name), el('p', 'sx-receipt-meta', milestone.name + ' · ' + today()));
      const list = el('dl');
      const row = (term, value, words) => { const box = el('div'); box.append(el('dt', '', term), el('dd', words ? 'is-words' : '', value)); list.append(box); };
      answers().forEach(([t, v]) => row(t, v));
      if (String(values.feedback || '').trim()) row('Your feedback', values.feedback.trim(), true);
      row('Signature', values.signature.trim());
      receipt.append(list);
      card.append(receipt);
      const lower = lowerNote();
      if (lower) card.append(lower);
      const attest = el('div', 'sx-attest');
      attest.append(el('p', '', 'Please note: Responding to this survey means that you have benefited from working with the SBDC, and we have contributed towards your successes listed above.'), el('p', '', 'Selecting Submit milestone confirms this statement.'));
      card.append(attest);
      const open = sample ? !!params.get('open') : false; // The real page cannot send until the submit step is built.
      const send = button('Submit milestone', () => { if (open) showThanks(); });
      if (!open) {
        send.disabled = true;
        const off = el('div', 'sx-off');
        off.append(el('b', '', 'Sending from this page is not switched on yet.'), el('span', '', 'Nothing has been sent. Until it is, report this milestone in your MySBDC dashboard.'));
        card.append(off);
      }
      nav.append(back('Back', () => { step = 1; showForm(); }), send);
    }
    card.append(nav);
    work.append(context, card);
    const { nodes } = opening('Share a milestone.');
    nodes[1].className = 'sx-cap'; // one headline per screen: the sheet's own
    nodes[1].hidden = true;
    paint([nodes[0], businessLine(), work], head);
  }
  function showNotStarted() {
    const { head, nodes } = opening('Not a new business yet.', 'Come back when your business is registered and meets one of the criteria. Your advisor can help you get there.');
    const actions = el('div', 'sx-actions');
    actions.append(button('Choose another milestone', () => showMilestones()), link('Go to your dashboard', dashboard()));
    paint([...nodes, businessLine(), actions], head);
  }
  function showThanks() {
    const card = el('div', 'sx-thanks');
    const head = el('h2', '', 'Thanks for sharing your success.');
    const why = el('div', 'sx-why');
    why.append(el('p', 'sx-cap', 'Why it matters'), el('b', '', 'Your results tell the SBDC story'), el('p', '', 'Milestones like yours show what SBDC advising makes possible. They help keep the program funded, at no cost to business owners like you.'));
    const actions = el('div', 'sx-actions');
    actions.append(button('Add another milestone', () => showMilestones()), link('Go to your dashboard', dashboard()));
    const after = el('ul', 'sx-after');
    const first = el('li'); first.append(el('b', '', 'Your advisor knows. '), 'We sent this milestone to your SBDC advisor.');
    after.append(first);
    card.append(el('p', 'sx-cap', 'Milestone received'), head, why, actions, after);
    paint([card], head);
    confetti();
  }
  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = el('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
    document.body.append(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas.remove();
    const ratio = Math.min(devicePixelRatio || 1, 2), width = innerWidth, height = innerHeight;
    canvas.width = width * ratio; canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const colours = ['#8fc5d9', '#C5E3EE', '#C23C3C', '#243B50', '#e6dfd0', '#ffffff'];
    const pieces = [];
    const burst = (x, dir) => {
      for (let i = 0; i < (width < 600 ? 45 : 80); i++) {
        const angle = -Math.PI / 2 + dir * (0.25 + Math.random() * 0.75), speed = 9 + Math.random() * 11;
        pieces.push({ x, y: height * 0.72, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, w: 6 + Math.random() * 6, h: 9 + Math.random() * 9,
          turn: Math.random() * Math.PI, spin: (Math.random() - 0.5) * 0.3, sway: Math.random() * Math.PI * 2, colour: colours[(Math.random() * colours.length) | 0] });
      }
    };
    burst(width * 0.08, 1); burst(width * 0.92, -1);
    let start = null;
    const length = 4200;
    const frame = now => {
      if (start === null) start = now;
      const age = now - start;
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = age > length - 900 ? Math.max(0, (length - age) / 900) : 1;
      pieces.forEach(p => {
        p.vy += 0.28; p.vx *= 0.985; p.vy *= 0.985; p.sway += 0.08; p.turn += p.spin;
        p.x += p.vx + Math.sin(p.sway) * 0.8; p.y += p.vy;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.turn); ctx.scale(1, Math.cos(p.sway));
        ctx.fillStyle = p.colour; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
      });
      if (age < length) requestAnimationFrame(frame); else canvas.remove();
    };
    requestAnimationFrame(frame);
  }

  /* ---------- Start ---------- */
  function route(answer) {
    me = answer;
    if (!me || !me.signed_in) return showSignedOut();
    me.businesses = Array.isArray(me.businesses) ? me.businesses : [];
    if (!me.businesses.length) return showNoBusiness();
    const open = me.businesses.filter(b => b.can_report);
    if (!open.length) return showClosed();
    if (me.businesses.length === 1) { business = open[0]; return showMilestones(false); }
    showBusinesses();
  }
  function load() {
    if (sample) return sample === 'error' ? showError() : route(SAMPLES[sample] || SAMPLES.many);
    fetch(portal + '/wp-json/mysbdc/v1/me/milestones', { credentials: 'include', cache: 'no-store', headers: { Accept: 'application/json' } })
      .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then(route, showError);
  }
  load();
})();
