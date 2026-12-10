# MySBDC client app — design handoff

Static, responsive HTML for the signed-in MySBDC experience, written to be lifted into the
`mysbdc` WordPress theme. Open `index.html` for the list of screens.

**Approved design standard:** the refined Home page sets the visual direction for future dashboard
pages. Read [DESIGN.md](DESIGN.md) for the user-approved philosophy: calm editorial typography,
matte navy surfaces, warm paper, softened symbols, and no decorative numbering. `handoff/` is the
source of truth for this work.

```sh
python3 -m http.server 8000      # from the repository root
# http://localhost:8000/handoff/
```

## What is here

| File | Screen | Staging route |
| --- | --- | --- |
| `login.html` | Sign in: Google, Microsoft, emailed link | `/login/` |
| `login-password.html` | Optional password sign-in with Show/Hide and recovery | Proposed `/login/password/` |
| `reset-password.html` | Request a reset link; Check your email state | Proposed `/password/reset/` |
| `new-password.html` | New password, confirmation and expired-link preview | Provider-issued reset route |
| `signup.html` | Create your account | `/register/` (before step 1) |
| `register.html` | Sign-up steps, SBA Form 641 (5 steps + confirmation) | `/register/` |
| `dashboard-new.html` | Default home: new client, no advisor yet | `/` (pre-client) |
| `dashboard.html` | Home: active client | `/` (active client) |
| `documents.html` | Document sharing preview, reached from Home's next step | Proposed `/documents/` |
| `settings.html` | Settings, with three ways out (a back link, a Close button that stays beside the sections, one at the end, plus Escape) that return to the page the client came from | `/account/`, `/account/settings/`, `/business/` |
| `events.html` | Training: live workshops by month with inline registration, plus recorded training | `/events/` |
| `event.html` | Training: one event | `/events/{event}/` |
| `milestones.html` | Milestones: choose an update to share | `/milestones/` |
| `milestone-hired.html` | Milestone form: hired someone (3 steps) | `/milestones/new/hired-employees/` |
| `milestone-sales.html` | Milestone form: sales grew (3 steps) | `/milestones/new/increased-revenue/` |
| `milestone-funding.html` | Milestone form: got funding (3 steps) | `/milestones/new/received-funding/` |
| `milestone-started.html` | Milestone form: started a business (3 steps, with a "not yet" exit) | `/milestones/new/started-business/` and `/not-started/` |
| `milestone-done.html` | Thank-you, with a short burst of confetti, a link out to the public Success Atlas and a prompt to add another | `/milestones/new/*/success/` |
| `resources.html` | Resources: a small collection of five templates and guides | `/resources/` |
| `resource.html` | Resource detail: loan package checklist | `/resources/{resource}/` |
| `resource-plan.html`, `resource-cash-flow.html`, `resource-pricing.html`, `resource-hiring.html` | Matching detail pages for the other four sample resources | `/resources/{resource}/` |

- `assets/mysbdc.css` is the whole design: tokens, shell, components. No framework.
- `assets/mysbdc.js` contains plain JavaScript for the menu, forms, filters, and intake drafts. No jQuery.
- `src/` holds the page bodies and `build.py` wraps them in the shared shell. Edit `src/`, then
  run `python3 handoff/build.py`. The built files are committed, so nothing needs building to view.

## Next-step design reference

`next-step-study.html` shows the approved Home sheet in eight examples: an advisor upload request,
an offline task, a completion receipt, a waiting document, an upcoming session, registered training,
caught up, and pre-assignment matching. Each example has attached notes for eligibility, authorship,
and clearing. The page links from the handoff index, not the client navigation. Sample actions are
illustrated text, not live controls. The behavior specification remains [NEXT-STEP.md](NEXT-STEP.md).
The reference-only composition lives in `assets/next-step-study.css`; the sheets reuse Home styles.

## Public website and document sharing

The shared app header includes **SBDC website**, linking to `https://www.norcalsbdc.org/` in a
new tab, beside the language control, with a thin outline and 6px corners. There is no header Help widget. Below 900px the website
link moves into the account menu. Keep the dashboard logo linked to Home.

Home's **Upload a document** action opens `documents.html`. A matte navy context panel and
white document sheet follow the milestone-form vocabulary: serif headings, 6px corners,
quiet color fields, generous spacing, and no hairline dividers. On phones the context panel
becomes a compact banner.

The supplied document component runs inside `documents-embed.html`, isolating its browser-only
portal adapter from the dashboard. It supports file selection, validation, removal, an optional
note, send/error/confirmation states, and sample advisor downloads. The persistent preview
notice and confirmation explicitly say nothing is sent or saved. All advisor/request/document
content is synthetic. Reloading resets the demonstration.

**This is not a production upload service.** See [DOCUMENTS.md](DOCUMENTS.md) for source
provenance, the mock boundary, verification, and the portal integration work still required.

`documents-review.html` is the draft for Cameron and Emumba, with sans-serif headings,
the interactive demo first, three short discussion points, and collapsed implementation notes. The demo starts at an
advisor request in MySBDC; its link opens the document component on demand. The brief allows initiation in
Emumba's advisor portal or a Neoserra note, with every client action routed through MySBDC. Sample
files, walkthrough notes, agreed behavior, recommendations and open technical decisions
support their discussion. It is linked only from the design index.
`export-documents-review.py` packages an offline HTML preview and ZIP for sharing; see
[DOCUMENTS.md](DOCUMENTS.md) for the export command and boundaries.

## Shared icon family

`src/_icons.svg` is the single source for the hand-drawn SVG family; `build.py` embeds it in each
page. `icon-study.html` is a design reference, linked only from the handoff index.

- Utility symbols use `i-*` IDs, a 24-unit grid, and the existing 1.75-unit rounded stroke. Use
  `{{icon:name}}` (or `{{icon:name sm}}`) in sources. Keep icons paired with clear text labels.
- Editorial symbols use `m-*` IDs and a 64-unit grid with a 2.5-unit rounded stroke. Use an SVG
  with the `pictogram` class and a `<use href="#m-name"/>`. `welcome`, `people`, `growth`, `funding`,
  and `business` are shared across account access, Home, milestone selection, and milestone forms.
- `icon-tone` adds a 14% fill of the inherited ink; `icon-solid` is for tiny solid details. Do not
  add gradients, shadows, extra colors, or a badge behind each icon. Provider logos stay unchanged.
- Decorative SVGs are hidden from assistive technology and cannot receive focus. Card arrows
  retain their existing hover and keyboard-focus behavior. Do not make pictograms separate actions.

## Mapping to the theme

The markup reuses the theme's existing hooks so styles can be moved across without renaming:

| Theme hook | Used for |
| --- | --- |
| `--mysbdc-brand-*` custom properties | Same names and values as `main.css`. New: `navy-soft`, `pool-pale`, `signal-dark` |
| `--mysbdc-navy-*`, `--mysbdc-on-navy*` | Matte dark surfaces, selection states, warm light text and muted accents |
| `#site-menu`, `.primary-navigation .menu-item.active > a > .icon/.label` | The rail |
| `#site-menu-toggle`, `.burger-icon .bar`, `body.site-menu-active` | Widening the rail to a labelled sidebar |
| `#site-branding`, `#site-logo`, `#site-title` | Logo and centre name in the header |
| `#header`, `#site-utility-navigation`, `.site-user-navigation` | Top utility bar and account menu |
| `#page`, `#main-content`, `#footer` | Page frame |
| `.mysbdc-client-next-steps-overview` | The next step: `.memo` (note text), `.memo-from` (author), `.memo-links` (optional link) |
| `.mysbdc-client-milestones-overview` | Milestone band on Home |
| `.mysbdc-client-counselor-overview` | Advisor card |
| `.mysbdc-client-overview` | Business card |
| `.mysbdc-user-upcoming-events`, `article.event`, `.entry-event-date`, `.entry-title`, `.entry-details .detail`, `.btn-event-register` | Event rows |
| `.btn`, `.btn-primary`, `.btn-sm`, `.eyebrow`, `.dropdown-menu`, `.dropdown-item` | Same names as Bootstrap; the values here are the intended look |

## What changed from staging, and why

1. **The shell stays close to the staging theme.** Matte navy header across the top with the hamburger
   (`#site-menu-toggle`), logo and "NorCal SBDC", then the public website link, language and the account menu. Below it,
   the matching `#site-menu` rail with an inset slate-blue active item and a short pool marker; the hamburger widens it to a
   labelled sidebar (`body.site-menu-active`). Two differences: each icon keeps a word under it,
   because icon-only navigation loses less confident users, and below 1200px the widened sidebar
   overlays the page instead of squeezing it. Open, the panel is 328px wide ("menu open, version 3",
   section 13c of the stylesheet): caps navigation rows, then `.menu-help` with the NorCal SBDC logo,
   "Your business. Your next step.", one sentence on what the portal does, and three links (Support,
   Privacy policy, Sign out). The header reads "NorCal SBDC"; the dashboard no longer names a center.
2. **On phones the rail becomes a four-item bottom tab bar.** The selected tab keeps its inset fill.
   Settings is in the account menu.
3. **The page is warm paper, not white.** Soft gradients plus a fine grain (`--grain`, `--grain-mid`,
   `--navy-depth` tokens). The app header, rail, business card and dark milestone tile use solid
   slate navy, with warm paper text and soft pool accents.
4. **Home is mostly open page, with a few quiet surfaces.**
   - *Your next step* follows [NEXT-STEP.md](NEXT-STEP.md): an active advisor note wins, then
     waiting documents, upcoming activity, or caught up. One primary action and an honest signature
     keep the sheet focused. There is no milestone nudge. The current Home is a static advisor-note
     example; completion storage, fallback data and Resend notifications still need integration.
     The new-client sheet keeps the center's matching message.
   - *Your business* is the slate-navy card at the top right, with a serif business name and quieter
     supporting facts; on phones it follows the next step.
   - *Your advisor* sits in a light rounded container: name, specialty, Send a message (there is
     no booking), and the resources the advisor picked for this client.
   - *Your milestones* is an open editorial section headed "Progress takes many forms." Four
     solid-colour tiles use small, softened geometric marks for people, sales, capital and a new beginning.
     Each whole tile opens its milestone form; its arrow appears on hover or keyboard focus. The grid
     moves from four columns to compact two-column rows below 1100px, then single-column rows
     below 600px. In wrapped layouts, smaller icons sit beside the text instead of above it.
   - Coming up sits directly on the page.
   Home styles are section 13 of the stylesheet and sized in rem.
5. **Primary sign-in remains passwordless.** Google, Microsoft, or a link by email. The optional
   password route and reset screens are documented in [PASSWORD-RESET.md](PASSWORD-RESET.md).
6. **Form 641 is five short steps** with contextual help, a grouped review, and explicit browser-only
   draft saving. Existing optional questions remain marked optional.
7. **Settings is one page**, in sections that save independently.

## Training listing

`events.html` carries the refined Home design into Training: an editorial introduction followed
by live workshops on the open page, grouped by month. Each workshop appears once. The shared
`.schedule-date` treatment matches Home: an unboxed sans-serif day and muted abbreviated month,
with weekday and time in the supporting text. Registration stays on the workshop row, and joining
information sits in its details; there is no separate next-session feature. Topic and format filters
update the workshop count and show a clear empty state when no sessions match. The filter groups
retain accessible names without redundant visible “Topic” and “Format” labels.
The introduction has no extra call to action; the workshop list is already on the page.

Recorded training uses solid sand, pool, sage, and navy tiles with serif titles and arrows that appear
only on hover or keyboard focus. Each tile shows a duration and “Watch training.” No module steps,
completion counts, or resume state are shown: viewing progress will not be tracked.
The layout adapts from four training columns to two, then one on phones; workshop actions stay
comfortably sized on narrow screens. Listing styles are scoped under section 17 of the stylesheet.

There are no advisor-curated training recommendations: advisors currently have no supported way to
share them into the client dashboard. Registration remains a local preview interaction; recording destinations and real registration
and cancellation handling still need integration.

## Resources

`resources.html` starts with five existing sample resources: the one-page business plan, cash flow
forecast, loan package checklist, pricing worksheet, and first-hire guide. Each is one whole-card
link with a serif title, brief description, file information, and a small pool, sage, sand, or navy
category pill. The pill is a label, not a separate control. White cards have no border or shadow;
space separates them, with no hairline rules. Arrows appear on hover or keyboard focus. The grid
moves from three columns to two, then one on phones. No recommendation feature, filter bars,
saved states, counts, or webinar section.

Each card opens its own static detail page; `resource.html` retains the loan-checklist route.
The detail layout mirrors the milestone forms with a compact color context panel and white reading
sheet. A short overview, contents, and practical usage note lead to the file actions. The five items
and their descriptions are sample content, not a confirmed launch inventory. Download and document
links remain handoff placeholders until the actual files are supplied. No saving or tracking is implied.
Resources styles are scoped in section 22 of the stylesheet; shared Training behavior is unchanged.

## Sign-in, signup, and Form 641

Password sign-in and reset are separate design previews linked from the main sign-in sheet.
See [PASSWORD-RESET.md](PASSWORD-RESET.md) for states, validation and authentication boundaries.

`login.html` and `signup.html` share a matte navy introduction and white account-access sheet.
The serif greeting, open-door pictogram, 6px controls, and warm paper background carry the approved
Home language through onboarding. Mobile shortens the introduction and removes supporting
promotional copy so the account controls are closer to the top. The email confirmation uses an
h2 under the page's existing h1; returning to the form restores focus to the email field.

`register.html` keeps its five-step questionnaire and conditional business/planning paths. The
navy context panel offers help for each step beside the white form sheet; phones get a compact
banner. Its controls share the milestone form styles. Review groups contact details, business,
and priorities, followed by the unchanged counseling agreement and signature fields. Empty
answers now replace previous summary values. The agreement disclosure remains collapsible.

“Save progress” explicitly stores an intake draft **only in this browser** under
`mysbdc-intake-draft-v1`. It restores the saved answers, selections, and step on a subsequent
visit. Edits after a save show “Unsaved changes.” Storage errors show a message instead of a
false success. Signature, agreement, and survey consent are never stored; completion clears
the draft. This is a local prototype convenience, not an authenticated account or server record.
The production integration must replace this with the intended account-scoped draft service.

Authentication providers, email delivery, account email, center matching, language switching,
signed-form delivery, and final submission remain handoff placeholders. The confirmation copy
shows the intended production state; it does not mean an email was sent or a client record created.

Fields, options, defaults, branching, and agreement text follow the original intake design.
Phone now uses `type="tel"`. The field set still does not include home address or optional SBA
demographics; verify the current SBA and Neoserra requirements before production integration.
Account styles are section 20 of the stylesheet; intake refinements are section 21.

## Milestone overview

`milestones.html` uses Home's four solid-color tiles and softened symbols. There are no giant
corner icons, gradients, or decorative numbers. Keep this screen focused on sharing an update:
no milestone history or previous-update records. Arrows stay hidden until hover or keyboard focus,
on both Home and the overview. At small widths the tiles become two columns, then compact
single-column rows. Overview styling is scoped to section 19.

## Milestone forms

Each milestone type is its own short form, matching the staging routes. The four forms carry the
approved Home vocabulary into a focused question-and-answer layout:
- A solid colour identity panel sits beside a white question sheet, with the same small, softened
  symbol as its Home tile. Colours are pool for hired, sage for sales, sand for funding, and matte
  slate navy for started. There are no colour washes, cropped icons, or decorative numbers.
- **The columns are locked.** The workspace has one fixed measure (`--ms-measure`: 1000px for milestone
  forms, 1040px for sign-up), so the panel and the form sheet keep the same position and width on
  every step. The sheet is never shorter than the panel, and the sign-up panel's changing "why we
  ask" notes share one cell so its height does not change either.
- On phones the identity panel becomes a compact banner. Cards and controls use 6px corners;
  primary actions remain navy, with clear focus and selected states.
- Progress uses three short dashes, meaningful step names for assistive technology, and
  "Step 1 of 3". These numbers communicate actual progress.
- One serif question per step. Counts use a large serif number with generous − and + controls.
  Choices are soft filled rows with visible radio states. Help stays beside its related question.
- The review step is a sentence built from the answers (`data-echo`), then "Did the SBDC help?" and an
  optional few words about working with the SBDC. The forms do not ask about the Success Atlas: every
  confirmed milestone appears there without a name, and the line under the form says so.
- **Attestation and signature.** Immediately above the signature every form shows the statement, word
  for word: "Please Note: Responding to this survey means that you have benefited from working with
  the SBDC, and we have contributed towards your successes listed above." It needs an unchecked
  checkbox, "I agree to the statement above.", and a typed full name with the instruction "Please
  provide your full name (First, Middle, Last) indicating your acceptance to the terms shown above."
  The statement carries a version (`data-attest-version`). Agreeing acknowledges the SBDC's
  contribution; it is not permission to publish the client's name, business or words.
- **Confirm impact entries.** "Review and confirm" opens a dialog (`dialog[data-confirm]`). Its header
  carries the milestone's colour and symbol with the business name; the body repeats the summary
  sentence, sets the entries as labelled cells two to a row, and closes with one cream panel for the
  agreement. In full it lists the
  business, every labelled milestone entry, the SBDC-support answer, the optional quote, the
  signature, when the client agreed, and the full statement. "Edit information" closes it
  with every value kept. "Confirm and submit" is the only action that records anything.
- If a milestone entry changes after the client agreed, the checkbox and signature clear and the
  client agrees and signs again. A missing agreement or a blank signature blocks the review.
- **The record.** On confirm the preview keeps one record per visit in `localStorage`
  (`mysbdc-milestones-v1`): type, business, labelled details, support answer, testimonial,
  signature, the statement's version and exact text, `acceptedAt` and `submittedAt`.
  It is private. The public Success Atlas preview reads a separate minimal entry
  (`mysbdc-atlas-v1`: kind and figure) and nothing else. A repeat click, or the Back
  button followed by another confirm, cannot add a second record. Nothing is sent anywhere; in
  production this record is posted to the server.
- `milestone-done.html` uses a quiet checkmark, a line that fits the milestone (`?type=`), a link out to the
  public Success Atlas, and four compact colour links for sharing another update.
- Sharing keeps the milestone in this browser (`localStorage`, key `mysbdc-atlas-v1`) so the public Atlas
  preview can show it arriving. Nothing is sent. Production posts the milestone instead.
- Steps are `<section class="step-panel">` inside `form[data-stepper]`; the same script runs Form 641.
  `data-when="field=value"` skips a panel unless that answer was given (the "not yet" branch);
  `data-show-if="field=value"` shows a field only for that answer (loan type appears only for loans).
Shared form and confirmation styling is in section 18 of the stylesheet. These remain static
handoff forms pending backend integration.
The fields are a starting set drawn from the earlier preview; check them against what Neoserra's
milestone records require. [ATLAS.md](ATLAS.md) lists how they differ from the Milestone Collection
wizard in `mysbdc-tools`.

## The Success Atlas is not in the dashboard

The dashboard is where clients share milestones. The Success Atlas, the map that shows the
network's milestones to the public, is a page on the website (`/atlas`), mocked up in
[`../homepage-preview/atlas.html`](../homepage-preview/atlas.html) with its design logic in
[`../homepage-preview/ATLAS.md`](../homepage-preview/ATLAS.md). There is no Atlas item in the rail.

The dashboard's part is small: the consent question on each form's review step, and the link on
the thank-you page that opens the public page in a new tab.

## Surface rule: flat

App surfaces are solid colours with a 6px radius. No gradients, no grain and no soft drop shadows on
cards, panels, bands or tiles. Separation comes from colour and spacing. The one shadow in the
vocabulary is the brand's solid offset plate (`box-shadow: 10px 10px 0 <colour>`, the About page's pool
plate at a smaller scale), used on a single focal surface per page; on Home that is the next step.
The form washes described above are existing exceptions, not the default for new dashboard pages.
See [DESIGN.md](DESIGN.md) for the approved direction as pages are developed or refreshed.

## Accessibility

- Text is 17px minimum for reading, 15px minimum anywhere. A "Larger text" switch in Settings scales everything.
- Every button, link and field is at least 48px tall. Fields are 56px.
- Labels are always visible above fields. Placeholders are examples only.
- State is never colour alone: switches say On/Off, registered buttons change their word, steps have names.
- Visible focus ring on everything; skip link; landmarks and headings in order; `aria-current` on navigation.
- Honours `prefers-reduced-motion`.
- Colour pairs were chosen for WCAG AA contrast. This has not been through a formal audit or screen-reader testing.

## Decisions for Crown and NorCal SBDC to confirm

- **Authentication.** Staging uses email and password. The primary design offers Google and
  Microsoft sign-in plus an emailed link, with a separate password/reset route for review.
  Confirm which methods the live service supports; this is a build decision, not only styling.
- **Words.** The designs say *Training*, *Advisor* and *Session* where staging says *Events*,
  *Counselor* and *Meetings*. Routes can stay as they are.
- **Promises in the copy.** "Usually within two business days", "replies within one business day"
  and "the link works for 15 minutes" are placeholders for real service levels.
- **Form 641 fields.** The steps follow the original Intake design, which has no home address and no
  demographic questions. Check the field list and agreement wording against the current SBA form
  and what Neoserra requires before build.
- **Data not yet on staging.** The next-step note (text, author, date and optional link from Neoserra), advisor photo,
  advisor-picked resources are designed here but need a source in Neoserra or WordPress.
- **Placeholder links.** Help, Get help, Privacy, Accessibility and "Talk to someone now" point at `#help`-style anchors until real destinations exist.
- **Fonts.** The Typekit kit serves Proxima Nova at 300, 400, 500, 700 and 900 only, so the stylesheet uses those weights.
- **Spanish.** The language control is designed; no Spanish copy is included.

All names, dates, numbers and the advisor are sample content. Photos are the repository's existing preview images.

## Home, version 4 (December 2026)

Home (`dashboard.html`, `dashboard-new.html`) now follows the approved "version 4, welcome moved up"
board: the greeting sits apart across the full width in spaced capitals (`.home-hello`, a new wrapper
before `.home-main`), and the next step and the business card start on one line beneath it. The next
step is a flat pale pool field, section names are caps labels, names and dates use the website serif
(Quadrant Notepad, loaded from `front/assets/fonts/`), links are caps on a red underline, and the navy
business card joins the sand advisor card. Milestone tiles keep their colours and sit edge to edge.
All of it is the block "13b — Home, version 4" at the end of `assets/mysbdc.css`; other app pages are
unchanged.
