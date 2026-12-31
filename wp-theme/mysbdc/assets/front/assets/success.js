/* Share your success (/success/) — December 19, 2026.
   A second way to report a milestone, beside the MySBDC dashboard; it replaces nothing.
   The page asks MySBDC who is signed in and which of their businesses may report
   (GET /wp-json/mysbdc/v1/me/milestones), then walks through the dashboard's own steps:
   business (only when there is more than one), milestone, details, confirm, review, thanks.
   The chosen business travels with the entry; the business selected in the dashboard is not changed.

   Submit sends the milestone to MySBDC (POST to the same address), which runs the dashboard's own
   form: same Neoserra records, same emails. If MySBDC answers submit_open: false, the review step
   says so and nothing leaves the page.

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
    { key: 'milestone-hired-employees', type: 'hired', label: 'Hired employees', name: 'Hired employees', line: 'Full-time or part-time', group: 'Hired New Employees' },
    { key: 'milestone-increased-revenue', type: 'sales', label: 'Sales grew', name: 'Increased revenue', line: 'Compared with last year', group: 'Increased Sales/Gross Revenue' },
    { key: 'milestone-received-funding', type: 'funding', label: 'Got funding', name: 'Received funding', line: 'A loan, grant, or investment', group: 'Business Funding' },
    { key: 'milestone-started-business', type: 'started', label: 'Started a business', name: 'Started a business', line: 'Registered and operating', group: 'Started New Business' },
  ];
  /* The dashboard's own tile drawings (MySBDC, class-mysbdc-milestones.php), unchanged. */
  const ICONS = {
  "hired": "<svg aria-hidden=\"true\" focusable=\"false\" width=\"64\" height=\"64\" viewBox=\"0 0 64 64\" fill=\"currentcolor\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M29.75 19C29.75 15.2721 26.7279 12.25 23 12.25C19.2721 12.25 16.25 15.2721 16.25 19C16.25 22.7279 19.2721 25.75 23 25.75C26.7279 25.75 29.75 22.7279 29.75 19ZM32.25 19C32.25 24.1086 28.1086 28.25 23 28.25C17.8914 28.25 13.75 24.1086 13.75 19C13.75 13.8914 17.8914 9.75 23 9.75C28.1086 9.75 32.25 13.8914 32.25 19Z\"/><path d=\"M49.75 24C49.75 21.3766 47.6234 19.25 45 19.25C42.3766 19.25 40.25 21.3766 40.25 24C40.25 26.6234 42.3766 28.75 45 28.75C47.6234 28.75 49.75 26.6234 49.75 24ZM52.25 24C52.25 28.0041 49.0041 31.25 45 31.25C40.9959 31.25 37.75 28.0041 37.75 24C37.75 19.9959 40.9959 16.75 45 16.75C49.0041 16.75 52.25 19.9959 52.25 24Z\"/><path d=\"M9 53V47C9 43.287 10.475 39.726 13.1005 37.1005C15.726 34.475 19.287 33 23 33C26.713 33 30.274 34.475 32.8995 37.1005C35.525 39.726 37 43.287 37 47V53H9Z\" fill=\"currentcolor\" fill-opacity=\"0.15\"/><path d=\"M35.75 47C35.75 43.6185 34.4067 40.3755 32.0156 37.9844C29.6245 35.5933 26.3815 34.25 23 34.25C19.6185 34.25 16.3755 35.5933 13.9844 37.9844C11.5933 40.3755 10.25 43.6185 10.25 47V51.75H35.75V47ZM38.25 54.25H7.75V47C7.75 42.9554 9.35687 39.0767 12.2168 36.2168C15.0767 33.3569 18.9554 31.75 23 31.75C27.0446 31.75 30.9233 33.3569 33.7832 36.2168C36.6431 39.0767 38.25 42.9554 38.25 47V54.25Z\"/><path d=\"M35.75 47C35.75 43.6185 34.4067 40.3755 32.0156 37.9844C29.6245 35.5933 26.3815 34.25 23 34.25C19.6185 34.25 16.3755 35.5933 13.9844 37.9844C11.5933 40.3755 10.25 43.6185 10.25 47V51.75H35.75V47ZM53.75 49C53.75 46.1489 52.6176 43.4145 50.6016 41.3984C48.5855 39.3824 45.8511 38.25 43 38.25V35.75C46.5141 35.75 49.8843 37.146 52.3691 39.6309C54.854 42.1157 56.25 45.4859 56.25 49V54.25H44V51.75H53.75V49ZM38.25 54.25H7.75V47C7.75 42.9554 9.35687 39.0767 12.2168 36.2168C15.0767 33.3569 18.9554 31.75 23 31.75C27.0446 31.75 30.9233 33.3569 33.7832 36.2168C36.6431 39.0767 38.25 42.9554 38.25 47V54.25Z\"/></svg>",
  "sales": "<svg aria-hidden=\"true\" focusable=\"false\" width=\"64\" height=\"64\" viewBox=\"0 0 64 64\" fill=\"currentcolor\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M18.75 40C18.75 39.0335 17.9665 38.25 17 38.25H12C11.0335 38.25 10.25 39.0335 10.25 40V50C10.25 50.9665 11.0335 51.75 12 51.75H17C17.9665 51.75 18.75 50.9665 18.75 50V40ZM21.25 50C21.25 52.3472 19.3472 54.25 17 54.25H12C9.65279 54.25 7.75 52.3472 7.75 50V40C7.75 37.6528 9.65279 35.75 12 35.75H17C19.3472 35.75 21.25 37.6528 21.25 40V50Z\"/><path d=\"M36.75 29C36.75 28.0335 35.9665 27.25 35 27.25H30C29.0335 27.25 28.25 28.0335 28.25 29V50C28.25 50.9665 29.0335 51.75 30 51.75H35C35.9665 51.75 36.75 50.9665 36.75 50V29ZM39.25 50C39.25 52.3472 37.3472 54.25 35 54.25H30C27.6528 54.25 25.75 52.3472 25.75 50V29C25.75 26.6528 27.6528 24.75 30 24.75H35C37.3472 24.75 39.25 26.6528 39.25 29V50Z\"/><path d=\"M54.75 14C54.75 13.0335 53.9665 12.25 53 12.25H48C47.0335 12.25 46.25 13.0335 46.25 14V50C46.25 50.9665 47.0335 51.75 48 51.75H53C53.9665 51.75 54.75 50.9665 54.75 50V14ZM57.25 50C57.25 52.3472 55.3472 54.25 53 54.25H48C45.6528 54.25 43.75 52.3472 43.75 50V14C43.75 11.6528 45.6528 9.75 48 9.75H53C55.3472 9.75 57.25 11.6528 57.25 14V50Z\"/><path d=\"M53 11H48C46.3431 11 45 12.3431 45 14V50C45 51.6569 46.3431 53 48 53H53C54.6569 53 56 51.6569 56 50V14C56 12.3431 54.6569 11 53 11Z\" fill-opacity=\"0.15\"/><path d=\"M54.75 14C54.75 13.0335 53.9665 12.25 53 12.25H48C47.0335 12.25 46.25 13.0335 46.25 14V50C46.25 50.9665 47.0335 51.75 48 51.75H53C53.9665 51.75 54.75 50.9665 54.75 50V14ZM57.25 50C57.25 52.3472 55.3472 54.25 53 54.25H48C45.6528 54.25 43.75 52.3472 43.75 50V14C43.75 11.6528 45.6528 9.75 48 9.75H53C55.3472 9.75 57.25 11.6528 57.25 14V50Z\"/></svg>",
  "funding": "<svg aria-hidden=\"true\" focusable=\"false\" width=\"64\" height=\"64\" viewBox=\"0 0 64 64\" fill=\"currentcolor\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M33.8658 6.4991C37.273 5.55081 40.8754 5.5598 44.2779 6.5245C47.6806 7.48928 50.7524 9.37224 53.1549 11.9679C55.5573 14.5635 57.1978 17.7714 57.8971 21.2384C58.5962 24.7051 58.3271 28.2974 57.1187 31.6212C55.9103 34.9451 53.8091 37.8718 51.0465 40.0802C48.2838 42.2885 44.9661 43.6932 41.4576 44.1397C40.7728 44.2268 40.1473 43.7425 40.0601 43.0577C39.973 42.3729 40.4574 41.7474 41.1422 41.6602C44.195 41.2717 47.082 40.0495 49.4859 38.128C51.8897 36.2066 53.7176 33.6598 54.7691 30.7677C55.8206 27.8755 56.0553 24.7491 55.4469 21.7325C54.8384 18.7158 53.4104 15.9246 51.3199 13.6661C49.2295 11.4076 46.557 9.76827 43.5963 8.92879C40.6356 8.08937 37.5004 8.08215 34.5357 8.90731C31.5711 9.73248 28.8909 11.3583 26.7896 13.6065C24.6883 15.8549 23.2467 18.6396 22.6236 21.6534C22.4837 22.3292 21.8229 22.7638 21.1471 22.6241C20.471 22.4843 20.0366 21.8226 20.1764 21.1466C20.8924 17.6832 22.5487 14.4843 24.9635 11.9005C27.3784 9.31648 30.4585 7.44745 33.8658 6.4991Z\"/><path d=\"M25 55C34.3888 55 42 47.3888 42 38C42 28.6112 34.3888 21 25 21C15.6112 21 8 28.6112 8 38C8 47.3888 15.6112 55 25 55Z\" fill-opacity=\"0.15\"/><path d=\"M40.75 38C40.75 29.3015 33.6985 22.25 25 22.25C16.3015 22.25 9.25 29.3015 9.25 38C9.25 46.6985 16.3015 53.75 25 53.75C33.6985 53.75 40.75 46.6985 40.75 38ZM43.25 38C43.25 48.0792 35.0792 56.25 25 56.25C14.9208 56.25 6.75 48.0792 6.75 38C6.75 27.9208 14.9208 19.75 25 19.75C35.0792 19.75 43.25 27.9208 43.25 38Z\"/><path d=\"M40.75 38C40.75 29.3015 33.6985 22.25 25 22.25C16.3015 22.25 9.25 29.3015 9.25 38C9.25 46.6985 16.3015 53.75 25 53.75C33.6985 53.75 40.75 46.6985 40.75 38ZM43.25 38C43.25 48.0792 35.0792 56.25 25 56.25C14.9208 56.25 6.75 48.0792 6.75 38C6.75 27.9208 14.9208 19.75 25 19.75C35.0792 19.75 43.25 27.9208 43.25 38Z\"/><path d=\"M28.25 41.5C28.25 40.9033 28.0128 40.3311 27.5908 39.9092C27.2282 39.5466 26.7547 39.3211 26.25 39.2646V43.7344C26.7547 43.6779 27.2283 43.4534 27.5908 43.0908C28.0128 42.6689 28.25 42.0967 28.25 41.5ZM30.75 41.5C30.75 42.7598 30.2492 43.9676 29.3584 44.8584C28.5267 45.6901 27.4187 46.1806 26.25 46.2422V48C26.25 48.6904 25.6904 49.25 25 49.25C24.3096 49.25 23.75 48.6904 23.75 48V46.25H20.5C19.8096 46.25 19.25 45.6904 19.25 45C19.25 44.3096 19.8096 43.75 20.5 43.75H23.75V39.2422C22.5813 39.1806 21.4733 38.6901 20.6416 37.8584C19.7508 36.9676 19.25 35.7598 19.25 34.5C19.25 33.2402 19.7508 32.0324 20.6416 31.1416C21.4733 30.3099 22.5813 29.8184 23.75 29.7568V28C23.75 27.3096 24.3096 26.75 25 26.75C25.6904 26.75 26.25 27.3096 26.25 28V29.75H29.5C30.1904 29.75 30.75 30.3096 30.75 31C30.75 31.6904 30.1904 32.25 29.5 32.25H26.25V36.7568C27.4187 36.8184 28.5267 37.3099 29.3584 38.1416C30.2492 39.0324 30.75 40.2402 30.75 41.5ZM21.75 34.5C21.75 35.0967 21.9872 35.6689 22.4092 36.0908C22.7717 36.4534 23.2453 36.6779 23.75 36.7344V32.2646C23.2453 32.3211 22.7718 32.5466 22.4092 32.9092C21.9872 33.3311 21.75 33.9033 21.75 34.5Z\"/></svg>",
  "started": "<svg aria-hidden=\"true\" focusable=\"false\" width=\"64\" height=\"64\" viewBox=\"0 0 64 64\" fill=\"currentcolor\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M9 24L14 12H50L55 24C54.7849 25.8782 53.8864 27.6116 52.4756 28.87C51.0649 30.1285 49.2405 30.8239 47.35 30.8239C45.4595 30.8239 43.6351 30.1285 42.2244 28.87C40.8136 27.6116 39.9151 25.8782 39.7 24C39.7 26.0422 38.8888 28.0007 37.4447 29.4447C36.0007 30.8888 34.0422 31.7 32 31.7C29.9578 31.7 27.9993 30.8888 26.5553 29.4447C25.1112 28.0007 24.3 26.0422 24.3 24C24.0849 25.8782 23.1864 27.6116 21.7756 28.87C20.3649 30.1285 18.5405 30.8239 16.65 30.8239C14.7595 30.8239 12.9351 30.1285 11.5244 28.87C10.1136 27.6116 9.21509 25.8782 9 24Z\" fill-opacity=\"0.15\"/><path d=\"M50.833 10.75L56.2793 23.8193L56.2422 24.1426C55.9921 26.3255 54.9473 28.3401 53.3076 29.8027C51.6678 31.2654 49.547 32.0742 47.3496 32.0742C45.1524 32.0741 43.0322 31.2653 41.3926 29.8027C40.8349 29.3053 40.3477 28.7429 39.9355 28.1328C39.5179 28.9348 38.9794 29.6769 38.3281 30.3281C36.6497 32.0066 34.3737 32.9502 32 32.9502C29.6263 32.9502 27.3503 32.0066 25.6719 30.3281C25.0205 29.6768 24.4812 28.935 24.0635 28.1328C23.6514 28.7427 23.1649 29.3054 22.6074 29.8027C20.9678 31.2653 18.8476 32.0741 16.6504 32.0742C14.453 32.0742 12.3322 31.2654 10.6924 29.8027C9.05269 28.3401 8.00788 26.3255 7.75781 24.1426L7.7207 23.8193L13.167 10.75H50.833ZM10.2842 24.166C10.5222 25.6201 11.2523 26.9526 12.3564 27.9375C13.5382 28.9916 15.0669 29.5742 16.6504 29.5742C18.2337 29.5741 19.7617 28.9914 20.9434 27.9375C22.1251 26.8834 22.8784 25.4307 23.0586 23.8574L25.5498 24C25.5498 25.7106 26.2298 27.3509 27.4395 28.5605C28.6491 29.7702 30.2894 30.4502 32 30.4502C33.7106 30.4502 35.3509 29.7702 36.5605 28.5605C37.7702 27.3509 38.4502 25.7106 38.4502 24L40.9414 23.8574C41.1216 25.4307 41.8749 26.8834 43.0566 27.9375C44.2383 28.9914 45.7663 29.5741 47.3496 29.5742C48.9331 29.5742 50.4618 28.9916 51.6436 27.9375C52.7477 26.9526 53.4768 25.62 53.7148 24.166L49.166 13.25H14.834L10.2842 24.166Z\"/><path d=\"M12.75 36C12.75 35.3096 13.3096 34.75 14 34.75C14.6904 34.75 15.25 35.3096 15.25 36V51.75H25.75V37.75H38.25V51.75H48.75V36C48.75 35.3096 49.3096 34.75 50 34.75C50.6904 34.75 51.25 35.3096 51.25 36V54.25H12.75V36ZM28.25 51.75H35.75V40.25H28.25V51.75ZM50.833 10.75L56.2793 23.8193L56.2422 24.1426C55.9921 26.3255 54.9473 28.3401 53.3076 29.8027C51.6678 31.2654 49.547 32.0742 47.3496 32.0742C45.1524 32.0741 43.0322 31.2653 41.3926 29.8027C40.8349 29.3053 40.3477 28.7429 39.9355 28.1328C39.5179 28.9348 38.9794 29.6769 38.3281 30.3281C36.6497 32.0066 34.3737 32.9502 32 32.9502C29.6263 32.9502 27.3503 32.0066 25.6719 30.3281C25.0205 29.6768 24.4812 28.935 24.0635 28.1328C23.6514 28.7427 23.1649 29.3054 22.6074 29.8027C20.9678 31.2653 18.8476 32.0741 16.6504 32.0742C14.453 32.0742 12.3322 31.2654 10.6924 29.8027C9.05269 28.3401 8.00788 26.3255 7.75781 24.1426L7.7207 23.8193L13.167 10.75H50.833ZM25.6719 25.25C25.9179 26.4952 26.5288 27.6499 27.4395 28.5605C28.6491 29.7702 30.2894 30.4502 32 30.4502C33.7106 30.4502 35.3509 29.7702 36.5605 28.5605C37.4712 27.6499 38.0821 26.4952 38.3281 25.25H25.6719ZM10.5615 25.25C10.9199 26.2763 11.5337 27.2036 12.3564 27.9375C13.5382 28.9916 15.0669 29.5742 16.6504 29.5742C18.2337 29.5741 19.7617 28.9914 20.9434 27.9375C21.7661 27.2036 22.3799 26.2762 22.7383 25.25H10.5615ZM41.2617 25.25C41.6201 26.2762 42.2339 27.2036 43.0566 27.9375C44.2383 28.9914 45.7663 29.5741 47.3496 29.5742C48.9331 29.5742 50.4618 28.9916 51.6436 27.9375C52.4663 27.2036 53.0801 26.2763 53.4385 25.25H41.2617ZM40.7002 22.75H53.125L49.166 13.25H38.5625L40.7002 22.75ZM25.8623 22.75H38.1377L36 13.25H28L25.8623 22.75ZM10.875 22.75H23.2998L25.4375 13.25H14.834L10.875 22.75Z\"/></svg>"
  };
  const HEAD = 'What’s new with your business?';
  const LEAD = 'A growing team. A stronger month. A new beginning. Every step is worth sharing.';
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

  let me = null, business = null, milestone = null, step = 0, values = {}, submissionId = '';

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
    const band = nodes.find(n => n && n.classList && n.classList.contains('sx-band'));
    root.classList.toggle('has-band', !!band);
    if (band && bar) band.prepend(bar);
    root.replaceChildren(...[band ? null : bar, ...nodes].filter(Boolean));
    if (focus) { focus.tabIndex = -1; focus.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }
  }
  /* Every screen before the form opens on the navy band: label, headline with the red rule, one lead.
     `over` leaves room at the foot of the band for the tiles that overlap it. */
  function opening(headline, lead, over) {
    const head = el('h1', 'sx-head', headline);
    const band = el('div', 'sx-band' + (over ? ' is-over' : ''));
    const star = el('span', 'sx-star');
    star.setAttribute('aria-hidden', 'true');
    star.innerHTML = '<svg viewBox="0 0 2107 2003" focusable="false"><path d="M1011.485 11.235 1169.724 653.038 2091.605 738.476 1226.231 1130.987 1458.069 1976.22 1218.313 1579.039 1078.647 1068.499 1637.147 813.429 1067.252 759.657 969.049 364.481 788.431 706.887 338.267 625.263 26.964 467.283 10.098 446.967 717.103 575.532Z"/></svg>';
    band.append(star, el('p', 'sx-cap', 'Share your success'), head);
    if (lead) band.append(el('p', 'sx-lead', lead));
    return { head, band, nodes: [band] };
  }
  function tiles(onPick) {
    const grid = el('ul', 'sx-grid');
    MILESTONES.forEach(m => {
      const item = el('li');
      const tile = onPick ? button('', () => onPick(m), 'sx-tile') : el('div', 'sx-tile');
      tile.dataset.type = m.type;
      const copy = el('span', 'sx-tile-copy');
      copy.append(el('b', '', m.label), el('span', '', m.line));
      tile.innerHTML = ICONS[m.type];
      tile.append(copy);
      item.append(tile);
      grid.append(item);
    });
    return grid;
  }
  function why() {
    const box = el('p', 'sx-why-ask');
    box.append(el('b', 'sx-cap', 'Why we ask'), el('span', '', 'The jobs, sales and funding you report show what SBDC advising makes possible. That record is how the program stays funded, and how it stays at no cost to you.'));
    return box;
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
    const { head, band } = opening(HEAD, LEAD, true);
    const actions = el('div', 'sx-actions');
    actions.append(link('Sign in to MySBDC', portal + '/login/?redirect_to=' + encodeURIComponent(location.href.split('#')[0].split('?')[0]), 'btn'), el('span', 'sx-note', 'Use your MySBDC account. You come straight back here.'));
    band.append(actions);
    const over = el('div', 'sx-over');
    over.append(el('p', 'sx-biz', 'What you can report'), tiles(null));
    paint([band, over, why()], null);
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
    const { head, band } = opening(HEAD, LEAD, true);
    band.append(el('p', 'sx-steps-line', 'Three short steps · Just four minutes of your time'));
    const over = el('div', 'sx-over');
    over.append(businessLine(), tiles(m => { milestone = m; values = {}; step = 0; submissionId = newId(); if (m.type === 'started' && business.already_started) return showAlreadyStarted(); showForm(); }));
    paint([band, over, why()], moved ? head : null);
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
    context.append(el('p', 'sx-cap', 'Your milestone'), el('p', 'sx-context-title', milestone.label), el('p', 'sx-context-text', milestone.line + '.'),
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
      const open = sample ? !!params.get('open') : me.submit_open === true;
      const goBack = back('Back', () => { step = 1; showForm(); });
      const send = button('Submit milestone', () => submit(card, send, goBack));
      if (!open) {
        send.disabled = true;
        const off = el('div', 'sx-off');
        off.append(el('b', '', 'Sending from this page is not switched on.'), el('p', '', 'Nothing has been sent. Report this milestone in your MySBDC dashboard.'), link('Go to your dashboard', milestonesUrl()));
        card.append(off);
      }
      nav.append(goBack, send);
    }
    card.append(nav);
    work.append(context, card);
    paint([el('p', 'sx-cap', 'Share your success'), businessLine(), work], head);
  }
  /* ---------- Sending ---------- */
  /* One id per milestone, so that pressing Submit again after a lost connection cannot count it twice. */
  function newId() {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  }
  function payload() {
    const a = { feedback: String(values.feedback || '').trim(), signature: values.signature.trim() };
    if (milestone.type === 'hired') { a.full_time_employees = String(+values.full_time_employees); a.part_time_employees = String(+values.part_time_employees); }
    if (milestone.type === 'sales') a.gross_sales = toNumber(values.gross_sales).toFixed(2);
    if (milestone.type === 'funding') {
      a.invested_own_money = values.invested_own_money;
      if (values.invested_own_money === '1') a.investment_amount = toNumber(values.investment_amount).toFixed(2);
      a.additional_funding = {};
      Object.keys(values.sources).forEach(key => { a.additional_funding[key] = toNumber(values.sources[key]).toFixed(2); });
    }
    if (milestone.type === 'started') { a.business_start_verification = '1'; a.organization_type = values.organization_type; a.date_established = values.date_established; }
    return { submission_id: submissionId, business_id: business.id, milestone: milestone.key, answers: a };
  }
  function submit(card, send, goBack) {
    if (send.disabled) return;
    card.querySelector('.sx-problem')?.remove();
    if (sample) return showThanks({ advisor_told: true });
    const unlock = () => { send.disabled = goBack.disabled = false; send.textContent = 'Submit milestone'; };
    send.disabled = goBack.disabled = true;
    send.textContent = 'Sending…';
    fetch(portal + '/wp-json/mysbdc/v1/me/milestones', {
      method: 'POST', credentials: 'include', cache: 'no-store',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload()),
    }).then(r => r.json()).then(answer => {
      if (answer && answer.ok) { keepRecord(); return showThanks(answer); }
      unlock();
      problem(card, send, answer || {});
    }).catch(() => { unlock(); problem(card, send, {}); });
  }
  /* What was just sent is now the figure on record, should another milestone follow. */
  function keepRecord() {
    const record = business.on_record = business.on_record || {};
    if (milestone.type === 'hired') { record.full_time_employees = +values.full_time_employees; record.part_time_employees = +values.part_time_employees; }
    if (milestone.type === 'sales') record.gross_sales = toNumber(values.gross_sales);
    if (milestone.type === 'started') business.already_started = true;
  }
  function problem(card, send, answer) {
    const box = el('div', 'sx-off sx-problem');
    box.setAttribute('role', 'alert');
    const say = (title, text, ...more) => box.append(el('b', '', title), el('p', '', text), ...more);
    const dash = () => link('Go to your dashboard', milestonesUrl());
    if (answer.reason === 'signed_out') {
      const signIn = link('Sign in to MySBDC', portal + '/login/');
      signIn.target = '_blank';
      say('You have been signed out.', 'Nothing was sent. Sign in on the new tab, then come back here and select Submit milestone again.', signIn);
    } else if (answer.reason === 'invalid') {
      const list = el('ul');
      (answer.errors || []).forEach(e => list.append(el('li', '', e.message)));
      say('Some answers need another look.', 'Nothing was sent. Go back and check these:', list);
    } else if (answer.reason === 'in_progress') {
      say('Still sending.', 'Your first try is on its way. Wait a minute, then select Submit milestone again to see the result. It will not be counted twice.');
    } else if (answer.reason === 'unconfirmed') {
      send.disabled = true;
      say('We could not confirm this milestone.', 'Part of it may have been received, so please do not send it again. Ask your advisor, or call (833) ASK-SBDC.');
    } else if (['not_open', 'no_business', 'already_started', 'closed', 'failed'].includes(answer.reason)) {
      say('This milestone could not be sent from here.', 'Nothing was sent. You can report it in your MySBDC dashboard.', dash());
    } else {
      say('We lost the connection to MySBDC.', 'Select Submit milestone to try again. It will not be counted twice.');
    }
    card.querySelector('.sx-nav').before(box);
    box.scrollIntoView({ block: 'center' });
  }
  function showAlreadyStarted() {
    const { head, nodes } = opening('This business is already on record as started.', 'If that is not right, ask your advisor to correct it. To report a different new business, add it to your MySBDC account first.');
    const actions = el('div', 'sx-actions');
    actions.append(button('Choose another milestone', () => showMilestones()), link('Go to your dashboard', dashboard()));
    paint([...nodes, businessLine(), actions], head);
  }
  function showNotStarted() {
    const { head, nodes } = opening('Not a new business yet.', 'Come back when your business is registered and meets one of the criteria. Your advisor can help you get there.');
    const actions = el('div', 'sx-actions');
    actions.append(button('Choose another milestone', () => showMilestones()), link('Go to your dashboard', dashboard()));
    paint([...nodes, businessLine(), actions], head);
  }
  function showThanks(answer) {
    const card = el('div', 'sx-thanks');
    const head = el('h2', '', 'Thanks for sharing your success.');
    const why = el('div', 'sx-why');
    why.append(el('p', 'sx-cap', 'Why it matters'), el('b', '', 'Your results tell the SBDC story'), el('p', '', 'Milestones like yours show what SBDC advising makes possible. They help keep the program funded, at no cost to business owners like you.'));
    const actions = el('div', 'sx-actions');
    actions.append(button('Add another milestone', () => showMilestones()), link('Go to your dashboard', dashboard()));
    const after = el('ul', 'sx-after');
    if (answer.advisor_told) {
      const first = el('li'); first.append(el('b', '', 'Your advisor knows. '), 'We sent this milestone to your SBDC advisor.');
      after.append(first);
    }
    card.append(el('p', 'sx-cap', 'Milestone received'), head, why, actions);
    if (after.children.length) card.append(after);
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
