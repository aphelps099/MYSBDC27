# MySBDC dashboard — approved design philosophy

Approved by the user on November 10, 2026. The refined Home page establishes the design standard
for future MySBDC dashboard pages: its editorial milestone section, softened symbols, matte navy
shell, and slate-navy business card are the reference. Carry this approach forward as pages evolve.

## Design intent

Calm, human, and editorial. Aim for the care and precision of a considered studio identity:
deliberate proportions, confident typography, generous space, and a restrained palette. The app
should feel welcoming and useful to a small-business owner. Let composition do the work; decoration
should support the content and the next action.

## The visual language

- **Aim for a minimal UI.** Every visible element should help the client understand or complete
  their task. Remove redundant prompts, repeated labels, and links that only point to nearby
  content, such as “Explore live workshops” above the workshop list. Let the page's structure
  guide people; keep actions where they are useful.
- **All sans (December 18, 2026).** MySBDC is set in Proxima Nova only. Every line this document calls
  serif or Proxima Sera is now Proxima Nova at weight 700.
- **Typography creates hierarchy.** Proxima Sera brings warmth to editorial headlines, advisor
  notes, and business names. Proxima Nova keeps navigation, facts, labels, and controls clear.
  Give important words room; keep supporting details quieter but comfortably readable.
- **Use open layouts and a few meaningful surfaces.** Align content carefully, balance narrow
  supporting columns against the main content, and separate sections with space. Avoid wrapping
  every piece of supporting content in a separate container. Adapt the composition to each page's task.
- **Never use hairline horizontal dividers.** No thin horizontal rules or one-pixel separators
  between content items. Use spacing, typography, and solid surfaces to establish separation.
- **Navy is matte and layered through solid colour.** The header and rail share a deep navy;
  business cards and other focal dark surfaces use a lighter slate navy. Warm cream text and soft
  pool accents make these areas feel welcoming. No gradients, grain, glows, or soft shadows on
  these surfaces.
- **Keep the palette disciplined.** Warm paper grounds the page. Pool, sage, sand, and navy can
  distinguish meaningful actions, as on the milestone tiles. Berry is a sparse accent.
- **Keep edges and depth restrained.** Cards and tiles use the shared 6px radius. A solid pool
  offset plate may emphasize one focal surface, as on the next-step note; it is not a general
  card shadow. Prefer colour, spacing, and alignment for separation.
- **Symbols are supporting elements.** Use small, softened geometric marks with enough breathing
  room. Use the shared rounded SVG family: an open doorway for welcome, two people for hiring,
  rising columns for sales, overlapping coins for funding, and a storefront for starting a business.
  Small utility icons use a 24-unit grid; editorial pictograms use a 64-unit grid with more open
  detail. Both inherit their surface ink, with restrained tonal fills. Keep visible text labels;
  avoid oversized, sharp, aggressive, or dominant illustrations. Do not reuse an abstract asterisk
  for unrelated meanings or add standalone decorative symbols.
- **No decorative numbering.** Do not restore the milestone labels “01 / 02 / 03 / 04” or introduce
  numbered editorial section labels across the dashboard. Real counts and useful form-step
  indicators remain appropriate.
- **Navigation stays quiet and explicit.** Keep icons paired with words. Selected items use an
  inset slate fill and a subtle pool cue. Carry the same treatment into the mobile bottom tabs.
- **Milestones stay focused on sharing.** Show the four update choices without a history or
  previous-update records. Tile arrows appear only on hover or keyboard focus, including on Home.
  When the tiles wrap, use slim horizontal cards with a smaller icon beside the text: two columns
  on tablet and small laptop widths, one column on phones. Avoid large empty icon areas.
- **The Success Atlas is public, so it lives on the website.** The dashboard collects milestones;
  the map that shows them off is the website's `/atlas` page (`../homepage-preview/atlas.html`).
  In the dashboard, each milestone form asks whether to add the milestone to the Success Atlas
  without a name, and the thank-you page links out to it. No map, totals or Atlas tab here.
- **Home always offers one next step.** Follow [NEXT-STEP.md](NEXT-STEP.md). An active advisor note
  wins; otherwise show waiting documents, an upcoming session/registered training, or caught up.
  App-generated copy is signed by the center. There is no milestone nudge. Done acknowledges a
  confirmed completion for that visit; a new advisor note takes precedence.
- **Dates share one quiet treatment.** Home and Training use the same unboxed day and muted
  abbreviated month, set in the UI sans serif. Keep weekday and time in the supporting text.
  Show each workshop once in the schedule, with registration status on that row and joining
  information in its details. Do not reintroduce a large “Your next live session” feature.
- **Training reflects supported workflows.** Show registered sessions, browsable workshops, and
  recorded training. Do not imply advisor-curated training recommendations until advisors have a
  supported way to share them into the client dashboard. Recorded training has no progress tracking:
  omit completion bars, module steps, and resume claims. Its card arrows appear only on hover or
  keyboard focus. Filters keep accessible group names without redundant visible labels.
- **Write with reassurance and clarity.** Short, human language and one clear priority per section
  help the user understand their next step. Preserve useful secondary links without competing CTAs.
- **Resources are a small card collection.** Start with five simple white cards, each with a small
  colored category pill, a serif title, a short description, and quiet file information. The category
  is a label, not a filter control. Separate cards with space, never hairline rules. Omit
  recommendation banners, catalog filters, saved states, and a duplicate video library. Resource
  details follow the milestone forms: a compact color context panel beside a white reading sheet.
  Reveal decorative arrows only on hover or keyboard focus.

## Account access pages (December 2, 2026)

Sign in, create your account and the password pages (`.gate-editorial`) depart from the rules above, by the
owner's choice of option D on the concepts canvas. They are open and light: flat cream, no panels, no white
sheet, no navy bar and no star. The doorway mark opens the welcome column; the headline is Proxima Nova 600
in spaced capitals, the lead is Proxima Nova Light, and the promise line is Clarendon Text Pro, not Proxima
Sera. Buttons are square (2px) with caps labels, links are caps on a 2px red underline, and the language
choice is two words with a red underline on the current one. There is no pool offset plate and no 6px radius
on these pages. Styles sit at the end of `assets/mysbdc.css`. The dashboard Home is to follow the same type
when it is rebuilt.

## Shared navy tokens

Use the variables in `assets/mysbdc.css` instead of introducing near-duplicate colours.

| Token | Value | Role |
| --- | --- | --- |
| `--mysbdc-navy-shell` | `#192C3F` | Header and navigation rail |
| `--mysbdc-navy-surface` | `#243B50` | Business card and focal dark tiles |
| `--mysbdc-navy-selected` | `#304B62` | Selected navigation fill |
| `--mysbdc-on-navy` | `#F5F1E8` | Primary text on navy |
| `--mysbdc-on-navy-muted` | `#BECCD5` | Supporting text on navy |
| `--mysbdc-on-navy-accent` | `#AFD2DF` | Links and accents on navy |

These surface tokens complement the existing brand navy used for text and controls.

## Carrying the standard forward

`handoff/` is the source of truth for the signed-in app. Use `src/dashboard.html`,
`src/dashboard-new.html`, and the shared stylesheet as the reference, with the
[handoff README](README.md) for build and interaction details. Edit page sources in `src/` and
shared assets, then run `python3 handoff/build.py` from the repository root when implementation
changes require regenerated pages.

This philosophy takes precedence over the public marketing site's composition rules for dashboard
work. Existing form-specific colour washes and cropped icons are legacy patterns, not the default
for new pages; refresh them deliberately when those forms are in scope. Keep unrelated flows intact.

Review new work at desktop and phone widths. Preserve readable contrast, visible keyboard focus,
clear labels, comfortable touch targets, and reduced-motion support. The design should stay calm
and usable when content grows, the sidebar expands, or the layout becomes a mobile view.

## Home, version 4

Approved December 2026: Home takes the public website's type and flat colour fields (square corners,
no offset plate, caps labels, the website serif for names and dates). See the note in
[README.md](README.md). Where this differs from the guidance above, version 4 governs Home only;
the other app pages keep the earlier standard until they are redesigned.

**Engraving lines (Home and the open menu).** The business card (slate navy), the advisor card (sand) and the menu help panel carry fine 1px engraving lines with a vignette: flat colour behind the text at the top left, lines gathering toward the lower right (section 13d of `assets/mysbdc.css`). Keep them off blocks of reading text such as the next step.

**Training, Milestones and the milestone forms.** These pages now follow the Home version 4 type on a flat cream ground (sections 13e and 13f of `assets/mysbdc.css`). Training sets each month under a 3px navy rule with 2px rules between sessions. The milestone form sits between two 3px navy rules with its colour panel joined at the left; choices are ruled rows, fields have 2px navy outlines, and the selected choice fills pale pool.

**Settings and the page ground.** Every signed-in page sits on flat cream with no gradient or grain (section 13g). Settings (section 13h) uses no dividing rules: each group of settings sits in a soft white box (`#fffdf8`) in a column capped at 780px, with a caps headline, caps field labels, thin field outlines and square caps buttons. Back to Home is a stroked arrow button (`.page-back`).
