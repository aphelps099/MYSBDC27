# NorCal SBDC — public website design handoff

Selected current designs, collected November 24, 2026. Start at [Homepage](index.html). This is the public website collection; the signed-in MySBDC client app stays in the parent directory.

| Page | Local route | Selected source |
| --- | --- | --- |
| Homepage | [./](index.html) | Homepage V3 (`datalands-concept-v3`) |
| Advising | [advising/](advising/index.html) | Advising V3, including advisor section and flow polish |
| Training | [training/](training/index.html) | Rebuilt November 26: two paths, the calendar and on demand |
| About | [about/](about/index.html) | About V5, five-image carousel, edge bleed |
| Stories | [stories/](stories/index.html) | Current Stories concept |
| Funding | [funding/](funding/index.html) | Current Funding concept with currency photography |
| Yarrow Goods | [stories/yarrow-goods/](stories/yarrow-goods/index.html) | Latest detail, All stories underneath Stories |
| Impact | [impact/](impact/index.html) | Approved Legacy-inspired page: fixed seal, 4-over-6 duotone grid, parallax collage |
| Partners | [partners/](partners/index.html) | Option A with rules, built November 25, 2026 |
| News | [news/](news/index.html) | Option A press list, built November 26, 2026 |

Preview from the running repository server: http://127.0.0.1:8784/handoff/front/ . Or run `python3 -m http.server 8784` from the repository root. No build step is required.

## Contents and maintenance

All referenced local CSS, JavaScript, photos and illustrations are included under assets/. This folder has no runtime dependency on homepage-preview or the dashboard assets. Remote business images, videos, logos and Adobe Fonts retain their existing URLs and require network access. No remote media was newly downloaded for packaging.

The seven HTML files are editable handoff pages. The original concepts and earlier versions remain in homepage-preview for comparison. manifest.json maps the selected source pages/assets. notes/ holds original source READMEs as historical provenance; their relative preview links and screenshot references refer to the original studies, not files bundled here. Do not treat those notes as a build manifest or current route map.

Footer navigation and contextual page links connect the designs here. Yarrow cards in Stories and Funding open the included story detail. Its All stories link returns to the included Stories page. The Stories page's full-archive links, source citations, training registrations, intake, outside programs and existing MySBDC app links retain their real/prototype destinations. No backend or translation integration added.

## Design details retained

Navy inner-page title bands; Proxima typography; shared footer; original content and photo treatments. The Yarrow story's redundant Read their story link is removed; All stories sits below Stories. Related story titles retain their blue-to-red underline, while descriptive subtext has no underline on hover. The same description-hover fix is in the original Yarrow concept.

## Navigation — November 25

All seven pages share one header, built from the approved direction in the navigation study ("A7"). Files: `assets/site-nav.css` and `assets/site-nav.js`, loaded last on every page. The earlier per-page `.concept-nav` rules remain in the concept stylesheets but no page uses them.

- One line: wordmark, Advising, Training, Funding, Stories, About, then a compact `EN` language control and MySBDC. The current page carries a light-blue underline.
- Advising, Training and About each open a full-width panel on hover or keyboard focus: one statement on the left, two short lists on the right. Advising topic links open the matching disclosure on the Advising page; Training and About links point to existing page sections and destinations. The Training panel deliberately lists no individual sessions. Funding and Stories are plain links.
- After scrolling, the bar tightens and a Get advising button replaces language and MySBDC, so the button never duplicates the hero's own action.
- At 1100px and below the bar is the wordmark and the word Menu. Menu opens a full-screen index of the five pages with the advising action, MySBDC, Find your local SBDC and language.
- December 2, later: the bar steps down in stages (language switcher leaves at 1280px, links give way to Get advising + Menu at 1100px, Menu alone at 600px). The open menu is cream with a sand America’s SBDC star: capital section names, lowercase Clarendon links, at most three per section. The desktop dropdowns use the same pairing on a cream panel under the navy bar: statement in spaced capitals, links in lowercase Clarendon.
- The in-page links that used to sit in the header (Expertise, How it works and so on) moved into the navy title band on Advising, Training, Funding and About. Home, Stories and the Yarrow story no longer carry them. November 25, later: those title-band links are removed from every page (Advising, Training, Funding, About, Impact) as unneeded; the section IDs remain, so menu links into those sections still work.

Checked at 1440, 1180 and 390: no horizontal overflow or script errors on any page; panel reachable by pointer and keyboard and dismissed with Escape; language menu opens and closes; small-screen menu moves focus in, makes the page inert and restores focus on close. Language remains English-only with the coming-soon notice.

## Footer — November 25

All seven pages share one footer, built from the footer study (direction "F4" on wide screens, the call-line layout on phones). File: `assets/site-footer.css`, loaded last on every page; the language menu behaviour lives in `assets/site-nav.js`. The earlier `.network-footer` rules remain in the shared stylesheets but no page uses them.

- Wide screens: "Talk it through with a business advisor.", the phone number at a large but not full-width size and one advising button on the left; Explore and Get in touch lists on the right, starting on the same column as page headlines.
- Phones: the same content with the phone number running edge to edge, then the button and the two lists side by side.
- The official America's SBDC California, Northern CA Network logo (`assets/norcal-sbdc-logo-white.png`, copied from the WordPress theme) sits bottom-left. Social links are words, not icons. The `EN` language control now also lives here and opens upward.
- The partner strip keeps all five logos and the full funding statement unchanged, with the logos beside the statement on wide screens.
- November 25, later: a ghosted America's SBDC star (white at 10%) sits in the lower right of the navy footer on every page, cropped by the corner, after the hero on californiasbdc.org/leadership. When the footer scrolls into view its outline draws itself over about three seconds and then fills (`assets/site-star.css`, `assets/site-star.js`). Reduced motion or no script shows it filled straight away. Checked on all eight pages at 1440 and 390: no overflow or script errors, the star draws, and the footer language menu still opens fully inside the footer.

Checked at 1440, 1180, 820 and 390: no horizontal overflow or script errors on any page; the footer language menu opens within the viewport and closes with Escape. Footer height is about 605px at 1440 (was 832) and about 995px at 390 (was about 1,170).

## Homepage stories — November 26

The homepage stories section is now a compact layout (`assets/home-stories.css`): one featured business with a slate card beside its photo, and two smaller stories beneath. It replaces the tall staggered showcase so that stories read as proof on the way to advising, not as a destination. Same three businesses, copy and story destinations. One outlined "See more stories" button under the heading replaces the "Explore more businesses" and "Watch our story" links, so the brand film is no longer linked from the homepage (its dialog markup and script remain, unused). The category chips and the separate closing line are gone. The red rules stay under all three photos on wide screens; on narrow screens the featured photo drops its rule because the card overlaps it. The section is about 1,190px tall at 1440 (was about 2,950) and about 1,350px at 390 (was about 2,510). The earlier `.v3-*` showcase rules remain in the concept stylesheet but the page no longer uses them, apart from the section's own `v3-showcase` class.

## Homepage figures — November 26

The homepage figures band puts its four figures in one row on screens wider than 700px (`assets/home-figures.css`), at about 88px instead of 158px. The band is about 573px tall at 1440 (was 963). Each caption carries the matching MySBDC dashboard symbol at 24px (coins, storefront, two people, rising columns), since the four figures are the same four milestones the dashboard collects. Wording, figures, colour and the impact link are unchanged, and phones keep the live two-by-two layout.

## Homepage advisor section — November 26

"Work with an advisor" on the homepage is now a split layout (`assets/home-advisor.css`): heading, sentence, button and a small round advisor portrait on the left, and a tall photograph filling the right half edge to edge. The four-topic accordion and the "Find your local SBDC" link left this section; the topics remain in the Advising menu and on the Advising page, and the link remains in the footer and the About menu. Both images (`assets/home-advisor-scene.jpg`, `assets/home-advisor-portrait.jpg`) are AI-generated concept images supplied by the user, and the section carries the same notice as the Advising page until real photographs replace them. The two images were generated separately, so the portrait and the advisor in the scene are not the same face.

## Homepage hero, network logo — November 26

The hero now fills 90% of the window height (90svh, at least 600px; it was the full height with an 800px minimum), so the next section shows beneath it. The America’s SBDC California, Northern CA Network logo sits large above the headline (about 245px wide at 1440, 150px on phones). `assets/norcal-sbdc-logo-white-400.png` is a white version made from the 400px colour logo on norcalsbdc.org, with the CALIFORNIA lettering knocked out of its bar like the official white mark; replace it with a vector original from the brand files when available.

## News page — November 26

New page, `news/index.html` with `assets/news.css` and `assets/news.js`. Rebuilt the same day as the "journal" direction from the News-as-a-blog canvas: one centred reading column (820px) on cream, the intro and three filter pills (All, Press releases, Announcements), then every post with a cover above it, its type, date and read time, a Proxima Sera headline, the summary and "Keep reading". Covers are solid 6px tiles in navy, pool, sand, sage or slate with a short topic in Proxima Sera; navy and slate ones carry the ghosted America's SBDC star. The one post with a real photo (Tim Murrill, State Star) uses it, and the three job posts run without a cover. Read times are each post's word count / 220, rounded. It closes on pool with Get the newsletter and media inquiries. The 11 posts, dates, types, summaries and links are from norcalsbdc.org/about/news; the uncategorised "A Typographic Legend: Jan Middendorp" post is left out. "News" is in the About menu's network list on every page. Checked at 1440, 820 and 390 with no overflow or script errors.

## Homepage hero and newsletter signup — November 25

The hero keeps the video and drops the oversized wordmark, since the header already carries the name (`assets/home-hero.css`). The headline is now the large line along the foot of the video, with the sentence and button to its right; at 1000px and below the three stack in one column and the headline is sized to hold two lines.

The newsletter signup is a text link, "Get the newsletter", in the footer of every page (`assets/site-newsletter.css`, `assets/site-newsletter.js`). It opens a pool-blue dialog with a large headline, asking for first name, last name, email address and ZIP code. A sand band on the homepage was tried first and removed as too large. The form is not connected to a mailing service: submitting shows "Preview only. Nothing was sent or saved." and sends nothing. It needs a real destination before launch. In the same footer list, MySBDC is now a slim outlined button.

## Homepage "What's your next move?" — November 25

The three-column layout is unchanged. Each column now opens with the matching MySBDC dashboard symbol (door, coins, rising columns) with a pool fill, and the three links take the red underline used on "Read story" (`assets/home-next.css`).

## Impact page — November 25

New page, `impact/index.html`, with `assets/impact.css` and `assets/impact.js`. Chosen from four directions and three review rounds on the Impact design canvas. The homepage "Explore our impact" link and the About menu's "Our results" link on every page now open it.

- Navy title band, then the FY 2025 results as one sentence on pool: $549M capital accessed, 712 businesses started, 3,723 jobs created, $201M sales growth, each figure in a white pill. The text uses a mask-up reveal after techfuturesgroup.org: every word sits in a clipped box and rises into it with a plain ease-out, one line after another, and the figure pills rise through their own masks last; no bounce or scale (GSAP 3.12.5 and ScrollTrigger from cdnjs). The three-year sentence and the closing headline reveal the same way when they scroll into view. Reduced motion shows everything at once; if GSAP fails to load the text appears on page load, and never stays hidden past four seconds.
- "The people behind it": a photo-stage carousel of five client stories (Yarrow Goods, Jump Aero, The Early Rise, Circosphere, Hella Nuts). Wide photos with 6px corners, each story on a white card set into the photo, the next story peeking in. Pill progress dots (the current story is a wide navy pill), solid navy round arrows, swipe and arrow keys; See more stories sits beside the heading. Results are shown only where the existing site publishes one ($138K, $12M).
- "Over three years" on navy: $1.56B, $474M, 111K and 99% from the live About page (FFY 2022–2024), with its note that no multipliers are used and results are verified annually by third-party research. Figures in pool pills. After the California SBDC homepage's second section: a 2px pool line that fades to the right draws across under the sentence as the section comes into view, and the section's background is California SBDC's own America's SBDC accredited-member seal artwork (`assets/impact-seal-bg.jpg`, copied from californiasbdc.org's homepage), used as there: cover, 97% opacity, 25% grayscale, shifting with a gentle parallax as the page scrolls (GSAP ScrollTrigger).
- "Thank you to our partners": the About page's funding and host statement, links to partners and funding disclosures, and the five partner logos in full colour on white.
- Closing bookend on pool, echoing the opening: "Your business, next." left-aligned with "next." in a white pill, and beside it one sentence, the Get no-fee advising button and the (833) ASK-SBDC number.

Checked at 1440, 820 and 390: no horizontal overflow or script errors, motion finishes with nothing left hidden, reduced-motion and blocked-GSAP fallbacks show all text, carousel buttons, dots and keys move one story at a time; the seal background stays still with reduced motion or without GSAP. The FY 2025 figures come from the demo impact page and homepage, and need final reporting confirmation before launch.

## Partners page — November 25

New page, `partners/index.html` with `assets/partners.css`, chosen on the Partners design canvas. Layout follows californiasbdc.org/sbdc-partners as grouped rows (a heading and short text beside the partners), without boxes, on one cream ground with a 2px navy rule across the content width between sections. The pool "Partner with us." close is the one colour moment. The About menu's "Our partners" on every page, and "Meet our partners" on About and Impact, now open it.

- Content is from norcalsbdc.org/partners: SBA and GO-Biz (federal & state funding); Cal Poly Humboldt (financial hosting, copy beside the campus photo); BBB of Northeast California (local partner); and the 16 host partner logos in an open grid. Partner links are the ones that page uses.
- Service partners: NorCal APEX Accelerators, and Pacific Northwest Regional VBOC, which its own site now describes as "formerly NorCal VBOC" (name, logo and description from norcalvboc.org).
- Corporate partners: Amazon Web Services (the AWS Small Business Acceleration Initiative line from the AWS Initiative page), OpenAI and Verizon. OpenAI and Verizon show a marked "[Partnership description to come.]" placeholder until real copy is supplied. Their wordmarks are from Wikimedia Commons, saved in `assets/partners/`; replace them with brand-kit files if partner agreements require.
- Logos supplied on white backgrounds blend into the cream; the white BBB mark sits on a small navy tile.
- To confirm: the 16 hosts (norcalsbdc.org announces 2027 host partners have been selected) and two names read from logos, "San Francisco Office of Economic and Workforce Development" and "Siskiyou Economic Development Council" (used as image alt text).

Checked at 1440, 820 and 390: no horizontal overflow or script errors, every image loads, one h1, local links resolve, the footer star draws.

## Status and limitations

Local design handoff, not a WordPress deployment. No saved WordPress content was changed. Current versions were selected from this design conversation; homepage story composition remains a previously deferred refinement. Homepage figures were carried over, not newly audited during packaging. Training event listings are a dated static sample, not a live feed. Existing advisor concept images are placeholders and keep their disclosures. Language menus are English-only with a coming-soon notice. MySBDC remains the existing concept destination, not a newly connected authentication flow. Yarrow's833px source photo may soften at large sizes.

All source-specific claims, photo provenance and historical checks are retained in notes/. Current packaging checks are recorded in the workspace HANDOFF.md.

## Collection verification — November24

All7 pages returned HTTP200, unique IDs/oneH1 and valid local anchors.112 local references stay within this folder. All33 bundled assets byte-match their selected sources; JS syntax and whitespace checks passed. Desktop openings of Home/Advising/Training/About/Stories/Funding visually checked; all7 mobile390 layouts checked for overflow and font loading. Stories-to-Yarrow click, About five-slide carousel selection and local advisor image loading verified. Actual hovered related card has no parent/description underline; title remains underlined red. Screenshot: review/story-card-hover.jpg. No push, PR or deployment.

## Berry-glow gradient, menu and star timing (November 2026)

- A gradient after the californiasbdc.org menu, made in our colours: a berry glow from the top left (`#bb3c46` at low
  strength) over navy that deepens to the bottom right. It is used in one place only, to keep it special (it was tried on the open menu and taken off):
  - the About page "Local knowledge. Shared expertise." band (`assets/about-concept-v5/concept.css`, end of file),
    which is now one three-column grid: the headline spans two columns, the intro sits over the third principle, and
    the small headlines no longer orphan a word;
- The footer star (`assets/site-star.css`, `site-star.js`) now rises and turns into place while its outline draws, in
  about 1.6 seconds instead of 4, and starts as soon as it enters the screen.

## News story page (November 2026)

`news/sbdcs-google-grant-for-ai-training/index.html`, with `assets/news-story.css` and `assets/news-story.js` (loaded
after `news.css`), the "journal" direction from the News story canvas. Built for the one post we have in full, the
Google $10M AI grant release from America's SBDC, word for word. "All news" link, type, date and read time, a
Proxima Sera headline across a 1120px header, the standfirst, the post's cover at the same width, then a 740px reading
column: the source line, the release, one pull-quote taken from it (Lisa Gevelber), the two About sections on a sand
tile, share links (LinkedIn, Email, Copy link), More news and the pool newsletter close. The News page links this post
here; the other ten still link to norcalsbdc.org until their text is brought over. Same slug as the WordPress post.
Checked at 1440, 820 and 390 with no overflow or script errors; Copy link works.

## Training page (November 26)

`training/index.html` with `assets/training.css` and `assets/training.js`, direction B from the Training canvas. Two of
the page's illustrations stay (`assets/training-concept/assets/`): the calendar beside "On the calendar." and the
conversation in the close. The open book and the video drawing are no longer used.

- Opening: the photo hero kept from the earlier page (Freeline Surf Shop, "Learn it. Put it to work."), then two colour
  blocks, navy "Join a live session." (next session named) and pool "Learn on your own schedule."
- On the calendar, kept simple after the earlier page: one line saying registration happens in MySBDC, three format
  pills (All, In person, Online), then one row per session: a pool date tile, format, place and time, the title (links
  to the center's session page), one sentence, and Log in to register. A fuller calendar after `Training Calendar.dc.html`
  (month column, topic chips, tags, More details) was tried and set aside as too busy.
- Keep learning (on demand), on navy, kept simple after the earlier page: the heading, one line and Watch in MySBDC, then
  two featured recordings as typographic cards after `Training Thumbnails.dc.html`: a solid 16:9 tile (pool or sand),
  the navy network logo (`assets/norcal-sbdc-logo-navy-400.png`), a ghosted Proxima Sera initial, the title in Proxima
  Sera, "Recorded webinar · presenter" and a navy play button. Planning Your Business large on the left, How to SEO like
  a Pro beside it with More ways to learn (the learning library) below. Closes with "Make it work for your business.",
  Get no-fee advising and Explore advising, beside the conversation illustration.
- Only real content: the three December sessions (checked November 24, 2026) and two real webinars and presenters. Every
  Log in, Register and Watch link goes to the MySBDC concept link the menu uses, to be swapped for the real sign-in.
  Checked at 1440, 820 and 390: no overflow or script errors; the filter shows 3, 2 (in person) and 1 (online).

## Homepage motion and menu (November 26)

- "Our region" is removed from the About menu on every page.
- `assets/home-motion.css` and `assets/home-motion.js` (GSAP 3.12.5 + ScrollTrigger from cdnjs), homepage only:
  - section headlines (What's your next move, Northern California at work, Small business, Work with an advisor) rise
    into place word by word, line by line, as they scroll into view; their supporting text fades up just after;
  - the four figures roll like an odometer: each digit is its own wheel, starting about 3% below the final figure (never
    from zero) and settling on the real number over about 2.4 seconds. Each wheel is sized to its final digit, so the
    settled figure matches the original text; screen readers get the plain figure;
  - three oversized plus signs at 5% cream sit along the right edge behind the stories, fade in, and drift at different
    speeds while scrolling.
  Reduced motion skips all of it, and a head fallback shows everything if the script does not run within 4 seconds.
  Checked at 1440 and 390: no overflow or script errors; every headline ends visible and every figure ends exact.

## About page, images (November 26)

- The "Local knowledge" band is flat navy again; the berry-glow gradient was dropped to keep the theme tight. Its
  three-column grid stays; its intro paragraph ("A business plan, a financing question…") is removed.
- The closing "Let's work on your business." now pairs with the Churn grand-opening photo
  (`assets/about-churn-grand-opening.jpg`, from norcalsbdc.org), larger, bleeding off the left edge with a 4px red line beneath,
  captioned "A grand opening at Churn". The results band stays pool. Other images from the About images canvas (the
  client mosaics, the celebrating duotone, the accredited seal, the region collage) are not used for now.

## Menu panels animate in (November 26)

`assets/site-nav.js`: each desktop menu panel (Advising, Training, About) gets a very fast GSAP entrance when it opens:
the panel fades in and drops 6px over 0.18s, then its statement and links rise 10px into place 18ms apart, all settled in
about 0.45s. GSAP 3.12.5 core now loads on every page (before `site-nav.js`). Skipped for reduced motion; without GSAP
the panel simply appears as before.

## Specialty programs page (November 27)

New page `advising/programs/index.html` with `assets/programs.css`. The "Specialty programs" heading in the Advising
menu links here on every page (`site-nav-panel-head`).

- Title band with an Advising link above "Specialty programs", then "Specialist support, when you need it."
- The four main programs as a pool and navy mosaic (direction C from the canvas, without sand or sage): SBDC Finance
  Center (to our Funding page), Tech Futures Group (with the ghosted star), ProBiz and Norcal APEX Accelerator, each with
  a one-line purpose, a short description and, where published, a figure ($250M+ working capital since 2018; $700M+
  raised, $68M+ grants, 2,700+ jobs; 870+ clients and $500M+ in contracts last year).
- More programs as index rows: EATS (Restaurants & Hospitality), the AWS Small Business Acceleration Initiative (links
  to `view/aws-initiative.html` at the repository root), Pacific Northwest Regional VBOC and Outsmart Disaster.
- A navy quote band: Mieko and Kamari Scott of Hella Nuts (`assets/programs-hella-nuts.jpg`, from norcalsbdc.org) on a
  pool offset plate, with Mieko's quote from their client story and a link to it.
- Closes with "Not sure which program fits?" and Get no-fee advising.
Copy is from norcalsbdc.org, apexnorcal.org, our Funding page and the AWS Initiative page. Checked at 1440, 820 and 390:
no overflow, no broken local links.

## Impact page — approved Legacy version (November 27)

`impact/` is now the approved Impact page from the `handoff-impact` branch (commit d33e268, rebuild notes in
`impact/CLAUDE-HANDOFF.md`). Everything inside `<main>`, the SVG duotone filters, the fixed seal backdrop, `impact.css`,
the 17 local photographs and the 3 local fonts are byte-identical to that snapshot. Two deliberate changes put it in the
current site shell: the page uses the current `site-nav` header and `site-footer` (the approved snapshot carried the older
concept-nav header and network footer), with `impact/shell.css` stacking the footer above the fixed seal and giving the
menu bar the page's #0b203d; and `impact.js` guards the old header lookup (`header?.classList`). `SHA256SUMS` describes the
approved snapshot, so `index.html` and `impact.js` no longer match it by design; every other listed file does.
The earlier Impact page (pool sentence, carousel, record with seal, partner thank-you) is replaced; its files
(`assets/impact.css`, `assets/impact.js`, `assets/impact-seal-bg.jpg`) are no longer used by any page and remain in git
history. Checked against the approved original at 1440 and 390: the desktop body is pixel-identical; on phone every
element sits at the same offset (0px difference); 15 grid cells, no overflow, all 21 images and Sentinel load; the seal
stays at viewport top while scrolling; the collage translates independently (−77px to +47px); Pause sets all three
crossfades to paused and Play resumes; the menu opens; no script errors.

### Impact, November 27 later: grid and navy

- Opening grid: four large squares over six smaller ones, full bleed with 10px navy gutters (6px under 900px, 5px on
  phone, where it becomes two large per row then three small per row). Ten cells from the approved photos: New Age Meats,
  Churn, Paul Bozzo, Dorenda Haynes; Circosphere, Dick Taylor, After-School Snack Attack, Shawn Walker-Smith, Marin Auto
  Works, Cha-Cha Sweets. The three crossfades stay (Paul Bozzo, Dorenda Haynes, Shawn Walker-Smith cells); the detail
  close-ups and the Freeline tile are dropped. Duotone filters are the original Legacy ones.
- Navy: the page now uses the site's core navy #1d2c3d (was #0b203d / #071c38). The seal backdrop is the original
  image remapped onto #1d2c3d with the same faint lift (`impact/assets/fixed-seal-navy.jpg`; the original remains).
- Both changes live in `impact/shell.css`; `impact.css` is untouched. Checked at 1440, 820 and 390: 10 cells, square,
  no overflow, all images load, no script errors.

## Impact page — told in numbers (November 27)

Direction B from the Impact evolution II canvas, built on the approved Legacy page. The page was reading too dark, so it moves onto the site's cream ground and tells its story through figures. `impact/numbers.css` and `impact/numbers.js` load after `impact.css` and `shell.css`; the approved files are otherwise untouched.

- Kept from the approved page: the four-over-six opening grid with its crossfades and Pause motion control, the blue parallax statement band (now cream Proxima Sera), the three-photo band and `impact.js`.
- Ground and type: the standard navy "Impact" title band, then cream; the fixed seal backdrop is gone and navy is used for two bands only. Proxima Nova headlines, Proxima Sera for the opening line, the statement and every figure. Photos in natural colour, with no duotone, per the brand photography rules ("heavy brand-color filters" are a don't).
- Chapters: 712 businesses started, 3,723 jobs created (navy), the statement band, $549M capital accessed with $201M sales growth (FY 2025), then "Over three years" on navy ($1.56B, $474M, 111K, 99%, FFY 2022–2024, with the no-multipliers note). Each figure rolls like the homepage odometer from about 3% below its value when its section scrolls into view; reduced motion or no GSAP shows the plain figures.
- Story: "One owner's numbers" now features Marin Auto Works (published client story: $503,000 SBA loan after bank rejections, 3 full-time employees hired; advisor Richard Strezo) with the team photo and a 4px red line under it. It replaces the Yarrow Goods cut-out portrait.
- Photo band: Freeline Surf Shop, Steve Heckeroth's electric tractor and Kamet Automation's lab (from brand.norcalsbdc.org photography), replacing a lab shot that repeated the grid and a stock-style wind farm.
- Close: centred pool block, "Your next chapter starts here.", navy pill to no-fee advising.

Checked at 1440, 820 and 390: no horizontal overflow or script errors, every figure settles on its exact published text. The FY 2025 figures still need final reporting confirmation before launch.

## Funding — capital tiles, slimmer page (November 27)

Option B from the Funding colour study canvas, in `assets/funding-concept/capital.css` (loaded after `concept.css`). This is where the brand site's other colours enter the site, each with its brand role: berry `#C23C3C` for the one headline figure, evergreen `#00675C` (growth) for the second, pool for the advising promise. Proxima Nova throughout.

- Hero: the stock dollar-bill photo is replaced by the Marin Auto Works team in their shop (a real SBA-loan client, from its published story); the photo is shorter.
- Results become a tile block: a Marin Auto Works photo tile ("Turned down by the banks. Approved for a $503,000 SBA loan."), a berry $250M+ tile, an evergreen 594+ tile and a pool "No fee. Confidential." tile with the funding-advisor link. Sources sit under the tiles.
- Slimmer: tighter section padding and smaller headlines; the Yarrow Goods story and the separate lenders section are removed. Lenders get one line in the close. Desktop height went from 5,056px to 3,953px.

Impact page: the figures now use Proxima Nova bold instead of Proxima Sera (less Sera across the site); Sera stays only for the opening line and the parallax statement.

Checked at 1440, 820 and 390: no horizontal overflow or script errors, no broken local links.

## Advising — red rules (November 27)

After the California SBDC client-story pages (Red line study canvas). `assets/advising-concept-v3/rules.css`, Advising only:
a 6px berry (#C23C3C) rule sits 20px under the hero headline "Big decisions. Everyday details.", running the width of
the text column, and a short 48px navy dash (berry on pool read poorly) sits under each of the three step headings in the pool "A conversation.
Then a plan." band. Those headlines are set tighter (line-height .98–1.04, a little more negative tracking) so the rule
reads as part of the headline. Checked at 1440, 820 and 390 with no overflow.

## Stories — story hero with the red rule (November 27)

Direction A from the Stories opening canvas, in `assets/stories-concept/lead.css`. The page title and the lead story
(Jump Aero, $12M) share one navy band: "Stories", then extra space, then the client name with a 6px berry rule across
the text column, the line, the figure and the link. The aircraft image bleeds off the right edge and drops into the
cream; the pool offset plate is gone. Less space under "More business stories." The Yarrow Goods photo is no longer
used here: its card is replaced by Marin Auto Works (published story, $503,000 SBA loan). Below 1050px the hero stacks.
Checked at 1440, 820 and 390: no overflow, no broken local links.

## Stories — organised story index (November 27)

Option B from the Stories canvas, after californiasbdc.org/about/clients, in `assets/stories-concept/grid.css`. "More
business stories." becomes an even three-column index of six published client stories (Marin Auto Works, The Early Rise,
Circosphere, Hella Nuts, Kamet Automation, Cha-Cha Sweets): equal 4:3 photos, the name, a short berry dash, the place
and one line, the whole card a link, with "All client stories" beside the heading. Two columns on tablets, one on phones.
The separate Circosphere band is folded into the grid. Checked at 1440, 820 and 390: no overflow, no broken local links.

## Homepage — red rule in "Work with an advisor." (November 27)

The same 6px berry rule as the Advising hero sits 20px under the "Work with an advisor." headline, across the text column
(`assets/home-advisor.css`); the headline is set a touch tighter. Works with the headline reveal motion and reduced motion.

Stories close (November 27): the two "There's more to the story" / "What are you working on?" blocks are replaced by one
slim pool row: "What are you working on?", one line and a navy "Get no-fee advising" pill (`assets/stories-concept/grid.css`).

## About — red rules (November 27)

`assets/about-concept-v5/rules.css`: the 6px berry rule sits tight under "We're your business people." and under the
closing "Let's work on your business.", as on Advising and the homepage. The Churn photo's caption ("A grand opening at
Churn") is removed. Checked at 1440, 820 and 390 with no overflow.

## Red rule, final spec (November 27)

Every red rule under a headline is now 5px of berry #C23C3C, 10px under the headline, with the headline at
line-height 1: Advising hero, homepage "Work with an advisor.", About opening and closing, and the Stories hero.
(Navy dashes on pool and the short dashes in the Stories grid are unchanged.)

## About — one giant figure (November 27)

Option C from the About results canvas, in `assets/about-concept-v5/rules.css`: in "Small businesses. Shared progress."
$1.56B takes the left column at full size; 111K and 99% stack on the right, aligned with the intro text, with a short
navy dash between them. One column on phones. Checked at 1440, 820 and 390: no overflow, no broken local links.

## Content slop — first cut and the audit note (November 27)

The Funding hero loses its lead-in paragraph ("New equipment. A bigger space. Room to grow…"): headline, button and
the assurance line only. A site-wide content sweep is logged in `notes/content-audit.md`, and the rule is now item 17
in the root `CLAUDE.md`.

## Training — red rules (November 27)

`assets/training-rules.css`: the 5px berry rule, 10px under the headline, under "Learn it. Put it to work." and
"Make it work for your business." (headlines at line-height 1; the closing headline is capped at 15.5ch so its rule
matches the headline). The "Explore advising" text link beside the closing pill is removed.

Red rule width (November 27): a red rule is never full width. It is exactly as wide as the headline's longest line
(the headline is `width:fit-content`), on About, Advising, the homepage, Stories and Training. The Stories hero rule
moved from an `<hr>` to the headline's `::after` so it can match too.

Training trims (November 27): cut the "Next up · Friday, December 4 · Arcata / Introduction to AI for Business" and
"Start with / Planning Your Business" lines from the two path blocks (now shorter, pill 44px under the line), the
"A few upcoming sessions… Registration happens in MySBDC." line under "On the calendar.", and the "Watch in MySBDC" link.
On-demand learning lives on the LearnWorlds LMS (learn.norcalsbdc.org), not MySBDC, and is not integrated yet, so the
copy stays neutral: "Build your skills on a schedule that works for you. Watch recorded webinars and self-paced courses."

Impact close (November 27): the tall centred pool block becomes one slim row aligned to the page shell, "Your next
chapter starts here." on the left and the pill on the right (about 170px tall on desktop); the extra sentence is cut and
the story section above has less bottom padding.

Impact story rebuilt (November 27): "One owner's numbers." now has the Marin Auto Works photo bleeding off the left edge
and the copy opposite: the headline with the red rule (text width), two short sentences in place of the long paragraph,
$503K and 3 as an even pair, and the story link. The "Results as published" note moves into the photo caption.

## Impact story by the number, Funding hero (November 27)

- Impact "One owner's numbers" becomes option C from the Impact story canvas with the figure leading: a huge $503K
  (rolls in), "An SBA loan for Marin Auto Works, after the big banks said no.", "Chris Aguirre, owner · Mill Valley" and
  the story link; the photo bleeds off the right edge. No headline, paragraph or second figure.
- Funding hero: "Funding" is the hero's own headline (no title band, no "Let's work on your funding."), with the button
  and one line; the photo is a closer crop of the Marin Auto Works team (`assets/funding-concept/marin-auto-works-team.jpg`,
  from the 2048px original) and starts level with the title. The capital tiles move lower, after "A clearer path to
  financing.", so the page opens with "What do you have in mind?".

## Stories hero on a plate; no orphans anywhere (November 27)

- Stories hero, after the user's reference: one navy band, "Stories" at the top, the Jump Aero image on the left on a
  pool offset plate with a berry line at its foot, the story opposite in the existing type (name with the red rule,
  one line, $12M, link). Stacks below 1050px.
- No orphans: a line of copy never ends on one stranded word. `assets/site-nav.css` sets `text-wrap: pretty` on copy and
  `balance` on headings, and `assets/site-nav.js` (on every page) glues the last two words of each block with a no-break
  space. The homepage motion splits headings on ordinary spaces only, so glued words stay together. "Join a live
  session." now breaks as "Join a / live session." A scan of every page at 1440, 820 and 390 finds no stranded words
  (two remaining hits are hyphen breaks inside "10-week" and a web address).

## Training calendar first, with "See more sessions" (November 27)

"On the calendar." now sits right under the Training hero, before the two path blocks. It lists every upcoming session
from norcalsbdc.org/events (checked November 27, 2026: seven, Dec 1 to Jan 16), in date order. The first three that
match the format filter show; "See more sessions" reveals the rest and moves focus to the first new one, and it is
hidden when nothing more is scheduled for that filter. Each row keeps "Log in to register" (registration is in MySBDC).
Added: Government Contracting Series (Dec 1, online), Boots to Business Reboot (Dec 5 and Jan 16, online), Cabrillo
College Holiday Market & Biz Expo (Dec 5, Aptos). `assets/training.js` handles the filter and the button.

Overflow fixes (November 27): the no-orphan glue now only joins a short last pair (20 characters or less) and undoes
itself if the block would overflow; it had made "Procurement Opportunities" too wide for a phone on News. The News post
column is pinned to the page width, and the About region carousel is clipped at the screen edge (it overshot by 19px
at 360px). A check of every page at 1440, 820, 390 and 360 finds no horizontal overflow.

## About people and News opening (November 27, 2026)

- About, "Local knowledge. Shared expertise.": a short line on local expertise beside the headline and a row of eight
  real advisor and staff headshots (from the brand site's photography page), natural colour, name and role under each.
  Eight across on desktop, four on tablet, a swipeable row on phone. Images in `assets/about-concept-v5/people/`, CSS at
  the end of `assets/about-concept-v5/rules.css`.
- News: the navy title band is gone. The page opens on cream with an oversized "News" and the filters beside it
  (option B on the News opening canvas); the intro line was cut. CSS at the end of `assets/news.css`.

## Training: two-block section removed (November 27, 2026)

- The navy and pool "Join a live session." / "Learn on your own schedule." blocks are gone (too much content; the
  calendar and "Keep learning" already do both jobs). Their America's SBDC star now sits behind "Keep learning",
  bleeding off the top-right corner (end of `assets/training-rules.css`).

## Partners: corporate row (November 27, 2026)

- Corporate partners now span the shell in three equal columns under the heading: logo, one short line, "Visit …"
  link. The company name is kept for screen readers only. OpenAI and Verizon still need their one line
  (`[One line to come.]`). CSS at the end of `assets/partners.css`.
- Later the same day: the star behind "Keep learning" was swapped for the homepage stories pattern, three oversized
  plus signs at 5% that fade and scale in when the band comes into view and drift while scrolling
  (`assets/training-plus.js`, with GSAP ScrollTrigger; static with reduced motion).

## News: no Proxima Sera (November 27, 2026)

- Post titles, cover words, the article headline and pull quotes on the News page and the Google grant article now
  use Proxima Nova (overrides at the end of `assets/news.css` and `assets/news-story.css`).

## Advising: "How it works" (November 27, 2026)

- "A conversation. Then a plan." is now "How it works", with three plain steps: Tell us about your business / Get
  matched with an advisor / Meet and make a plan, one short line each.
- Later: the hero headline is now "Get matched with an advisor." (was "Big decisions. Everyday details."), so step two
  became "We find the right fit." to avoid saying it twice.
- Later: the hero's separate "Confidential advice. At no fee to you." block and its conversation icon are gone; the
  line now ends the hero paragraph.

## Advising: specialists section (November 28, 2026)

- "The right kind of expertise." is now "When you need a specialist.": six areas (Capital & financing, Tech startups,
  AI & technology, Government contracting, Food & hospitality, Veterans), each a pool heading and one line, no inline
  program links, then one light pill, "View specialty advising programs", to `advising/programs/`.
- Planned structure: Advising > Specialty advising (`advising/programs/`) > one page per program from a shared
  template (`advising/programs/<program>/`).

## Specialty program pages (November 28, 2026)

- One shared template (option B on the Program page template canvas) for each child of Specialty programs:
  `advising/programs/probiz/` and `advising/programs/tech-futures-group/` so far. Styles in `assets/program.css`.
- Sections: premium navy opening (crumb, program name, claim, one line, pill, then partner logos or figures),
  What you get (four items), then events (ProBiz) or one client story (TFG) on navy, people on cream, and a slim
  pool close. Navy and cream alternate.
- ProBiz: content condensed from norcalsbdc.org/probiz; sign-up `join/?program=PROBIZ`; contact is the main phone line
  (Scott Rogalski, the earlier contact, has left the organization). No upcoming ProBiz event was listed, so the events block shows the most
  recent summit and links to training.
- TFG: figures from techfuturesgroup.org/impact ($1.4B+ raised, $74M+ in grants, 2,700+ jobs; 57% vs 15% SBIR Phase I),
  newer than the $700M figure on norcalsbdc.org and the Specialty programs page. Story: Scoot Science. Apply link
  goes to techfuturesgroup.org/apply/.
- Every ProBiz and TFG link in the nav panels and pages now points to these pages.

## About: colour-field layout (November 30, 2026)

- The top of About is rebuilt from option 5 on the About canvas. Styles in `assets/about-concept-v5/colour-fields.css`.
- Split hero: Laila O'Boyle at The Early Rise on the left (caption links to her story), a navy block on the right
  with "About", the headline with the red rule, and one serif line. The navy "About" title band is gone; the
  headline is now the page's h1.
- Cream band: "Northern California's Small Business Development Center network." as a statement, the advisors
  paragraph, and a three-photo collage (Freeline Surf Shop, Dick Taylor, Noyo Harbor Tours).
- Sand band: "Local knowledge. Shared expertise." above three photo columns, one per existing point. The photos
  (The Color Mill, a workshop pair, a forklift driver) are real client photography from norcalsbdc.org but are not
  specific to each point and carry no captions, since names were not confirmed.
- The eight advisor headshots are removed (the network has about 150 advisors). The image files remain in
  `assets/about-concept-v5/people/`, unused.
- The region section with its carousel, the pool results band, partners and the Churn close are unchanged.
- "with one-to-one advising at no fee" was cut from the statement band, because the first photo column already
  says it.
- Checked at 1440, 1180, 820 and 390: one h1, no horizontal overflow, no script errors, no broken images. Three
  columns hold down to 701px; phones stack.

## Stories: cleaner opening and a statement above the grid (November 30, 2026)

- Opening (option 5 on the Stories canvas, with the pool plate kept): same layout as before, with a smaller plate
  offset (30px, was 44px), no berry line at the foot of the photo, and the caption ("Aircraft visualization") inside
  the photo. Overrides at the end of `assets/stories-concept/lead.css`.
- "More business stories." is replaced by a centred statement, after californiasbdc.org/impact-reports: "Open for business." with the berry rule, one serif line naming the range of the six stories, and the "All client
  stories" link. Styles at the end of `assets/stories-concept/grid.css`. The grid is unchanged.
- Checked at 1440, 1180, 820 and 390: one h1, no horizontal overflow, no script errors, no broken images.

## Stories: client quotes (November 30, 2026)

- A navy band between the grid and the closing band (quote option 2 on the Stories canvas, as a carousel): three
  client quotes, each with the client's photograph on the pool plate and the quote in serif beside it. Small dots
  under the quote choose the slide. Files: `assets/stories-concept/quotes.css`, `assets/stories-concept/quotes.js`.
- Quotes are from the testimonials on norcalsbdc.org, each cut to whole sentences: Mieko Scott (Hella Nuts, Oakland),
  Tara Mel (Freeline Surf Shop, Santa Cruz), Dustin Taylor (Dick Taylor Craft Chocolate, Eureka). Photos are the
  site's own; the Mieko and Tara portraits are matched by file name and should be confirmed.
- No autoplay. Dots are buttons; Left and Right arrows move between them; a swipe moves one slide. Without script the
  three quotes stack. The band keeps the height of the tallest quote, so nothing jumps when the slide changes.
- Checked at 1440, 1180, 820 and 390: each dot shows its slide, no horizontal overflow, no script errors.
## Motion patterns (November 30, 2026)

- Shared entrances in `assets/site-motion.css` and `assets/site-motion.js`, switched on per element with `data-m`:
  plate, rule, rise, stagger, quote, wipe, count, and `data-drift` for shapes. Each plays once as it scrolls into view.
  Nothing is hidden without JavaScript or with reduced motion: pages add one inline line in `<head>` that sets
  `html.m-on` (with a three-second fallback that shows everything if the script never runs).
- Live sheet with a Replay button per pattern: `motion/` (not linked from the site, noindex).
- In use: Stories (title rise, pool plate slides out while the photo wipes in, rule draws, copy staggers, $12M counts,
  grid staggers, closing band rises); giant quotation marks (`.q-mark`, cropped to Proxima Nova's “) with the quote
  pattern on Yarrow Goods, the Google grant article and the Specialty programs client quote.
- The Specialty programs hub and TFG photo-layout build (e17e6d5) was reverted on the branch at the owner's request.
- Later: the quotation mark is now a custom squarish outline (`svg.q-mark`, two blocks with slanted tails), stroked in
  pool on navy and navy on cream at 30% opacity, oversized and anchored to the foot of its band on the right so the
  band crops it like a background accent. Its outline draws itself in (stroke-dashoffset) before the words rise.
- On merging with the reworked Stories page on main (opening, "Open for business." statement, client quote
  carousel), the motion patterns were re-applied to the new markup and the carousel got the outlined mark; each
  carousel photo plate slides out as well. The typed quotation marks stay in every quote; the giant mark is decoration.

## Nav: logo at the top, bolder type (November 30, 2026)

- At the top of every page the brand link shows the white network logo (`assets/norcal-sbdc-logo-white.png`, 94×64
  on desktop, 66×46 under 1100px). Once the page scrolls past 40px the bar shrinks and the logo crossfades to the
  "Norcal SBDC" text. Done in `site-nav.css` only (a `::before` on `.site-nav-brand`); the link text never changes.
- Nav links: 18px, weight 600, letter-spacing -.025em (were 20px, 500, -.01em); 17px when scrolled.
- Later: bigger logo with more room: 136×94 on desktop in a 128px bar at the top of the page (84×58 in an 88px bar
  under 1100px). The scrolled bar is unchanged.

## Homepage in tone-on-tone colour (December 1, 2026)

- Built from round 7B on the "Tone-on-tone homepage" canvas. Styles in `assets/home-tone.css`, loaded last and scoped to
  `body.home-tone`; colour rules in `notes/tone-on-tone.md`.
- Nav: transparent over the photo with the white logo and a cream "Get advising" pill; once scrolled, cream with navy
  ink and a navy pill (homepage only; inner pages keep the navy bar).
- Hero at 80% of the screen; the hero's own logo is hidden because the nav carries it; pool pill.
- Stories: one editorial statement and one story (Marin Auto Works, $503K) on navy with pool ink, a pool pill and
  "More client stories"; the America's SBDC star draws in at the foot of the band.
- Figures: pool with ink blue. Advisor: the portrait chip is gone; its line opens the paragraph.
- Footer (homepage only for now): navy, white logo, ask and pool pill, "Get in touch" links with the newsletter dialog,
  MySBDC outline pill, LinkedIn, Instagram and Google icons, the phone number, and the star drawing in at the corner;
  partner marks (no GO-Biz bear), legal and Privacy and Careers on cream.
- Motion kept: headline reveals (the stories statement now takes the old stories-heading slot in `home-motion.js`),
  the figures odometer, and both stars via `site-star.js`.
- Later: hero back to 90% of the screen height; footer about a third shorter (the right side is two short columns:
  Get in touch links, then MySBDC, icons and phone; tighter padding and legal strip).
- Nav (every page): MySBDC stays in the bar once scrolled, beside the "Get advising" pill; the language menu steps aside.

## Client story page: Marin Auto Works (December 1, 2026)

- New page at `stories/marin-auto-works/`, built from option E on the "Client story page" canvas. It uses the
  homepage's nav (cream once scrolled) and navy footer; styles in `assets/story.css` (`body.cs-page`, loaded after
  `home-tone.css`) so the next story can reuse them. Motion from `site-motion` (rule, rise, wipe, quote, stagger, count).
- Bands: navy hero with the business name and red rule, one impact figure ($503K) and a line, the team photo bleeding
  off the right edge and hanging into the cream; the story in labelled rows with hairlines (The challenge, The
  solution); Chris's quote on navy with the outlined mark; The result on pool in ink blue ($503K, 4 jobs, $75K, the
  takeover date); the advisor credit with "Get no-fee advising" and "Read the original story"; three more stories;
  footer. No wide photo, so a story needs only one usable photo.
- "Read Chris's story" on the homepage and Impact page, and the Marin tile on the Stories hub, now open this page.
- The nav and footer are copies of the homepage's (paths one level deeper; Stories marked as the current page). When
  the homepage nav or footer changes, update this page too.

## Sign-up form, SBA Form 641 (December 1, 2026)

- New page at `join/` (the live intake's address is /join/): the same questions as the live norcalsbdc.org/join/
  Gravity Form (form 9), redesigned in the site's tone-on-tone style. Styles `assets/join.css`, behaviour
  `assets/join.js`; the homepage's nav and navy footer.
- Navy hero ("Get no-fee advising", red rule, one line); then on cream a short step list beside the form: About you,
  Your business (the questions change with "Are you in business today?"), The agreement (the Form 641 text in a
  scrolling panel, the SBA mailing question, the newsletter, a typed signature). Thank-you state after sending.
- Each step is checked before moving on (message under the field, focus on the first problem). Without JavaScript the
  whole form shows as one page.
- Wiring: every control carries its form 9 input id; `notes/join-form-641.md` has the field map, codes and what to
  confirm. Until the form gets a `data-endpoint`, "Sign and send" shows the thank-you and says nothing was sent.
- The site's "Get advising" buttons still go to the live intake until this is wired. The MySBDC app's sign-up pages
  (`handoff/signup.html`, `handoff/register.html`) are unchanged.

## Quadrant site serif — December 2, 2026

Quadrant Notepad replaces Clarendon across the public collection, including shared navigation and footer. Proxima Nova remains the sans-serif family. The regular WOFF2 is served locally from `assets/fonts/`; `assets/site-fonts.css` registers it on every page. Font-loading gates wait for Quadrant. Rebuild the WordPress copy with `python3 wp-theme/build-front.py` after source changes.

## Typography palette — December 2, 2026

`assets/site-fonts.css` makes these choices available across the public site. Font faces load only when used.

| Choice | Family token | Style | Utility class |
| --- | --- | --- | --- |
| Proxima Nova | `--font-sans` | Normal | Existing sans styles |
| Quadrant Notepad | `--font-notepad` | Normal 400 | `type-notepad` |
| Quadrant Text | `--font-text` | Normal 400 | `type-text` |
| Quadrant Text Italic | `--font-text` | Italic 400 | `type-text-italic` |
| Quadrant Text Mono | `--font-mono` | Normal 400 | `type-mono` |
| Quadrant Text Mono Italic | `--font-mono` | Italic 400 | `type-mono-italic` |

The footer invitation “Talk it through with a business advisor” uses Quadrant Text Italic. Other existing typography keeps its assigned face. These are CSS design choices, not a WordPress editor font-picker control. The Text and Mono faces come from the official Matter of Sorts specimens (https://matterofsorts.com/#quadrant and #quadrant-mono); public licensing documentation has not been provided.

## MySBDC and Get advising links; taller scrolled bar (December 2, 2026)

- Every "MySBDC" link now opens the dashboard's sign-in page (`../login.html`, "Welcome back") and every
  "Get advising" / "Get no-fee advising" button opens its create-your-account page (`../signup.html`,
  "Let's get you started"), which leads into the SBA Form 641 intake (`../register.html`). Program
  queries such as `?program=PROBIZ` are kept on the link. These are still static design pages: nothing
  signs anyone in, and the site cannot tell a returning client from a new one.
- In the WordPress theme these links leave the site for the static copy on GitHub Pages, because the
  dashboard is not part of the theme. The Customizer's "MySBDC dashboard address" and "Get started link"
  no longer steer the handoff pages' links.
- The scrolled bar is taller: 80px on desktop (was 68) and 68px below 1100px (was 60). Checked at 1440,
  1180, 1000 and 390; dropdown panels still open flush under the bar.

## Dropdowns: navy is the default (December 2, 2026)

The desktop dropdown panel is navy on every page: statement in spaced capitals and links in the site serif, in cream,
with pool column names and a pool underline (end of the dropdown block in `assets/site-nav.css`). Where the bar itself
is cream (pages on `home-tone.css` once scrolled: Home, the Marin Auto Works story, Join) the panel stays cream.
Checked on 13 pages at 1440, 1180 and 1101, at the top and scrolled: no wrapped links, no horizontal overflow.

## Finance Center page, open program template (December 2, 2026)

- New page `advising/programs/finance-center/index.html` with `assets/program-open.css` ("New 2" on the concepts
  canvas). The Specialty programs hub now links its Finance Center block here instead of to Funding.
- Only the opening carries a program colour, from the site palette (pool for the Finance Center), set as
  `--pf-ground`, `--pf-ink` and `--pf-dash` on `<main>`. No sage, and no colours from the old program sites.
- The body is ordinary site sections. Two moments use 3px navy rules by the owner's choice: the figures plate
  (a full box with 56px inside each cell) and the three steps. Nothing else on the page is ruled.
- Content condensed from norcalsbdc.org/sbdc-finance-center. "$250M" is rounded from $250,418,653. The Tapa the
  World photo is the 532px file from the live page; replace it when a larger original is found.
- Buttons go to `signup.html?program=FC`. The sign-up and 641 pages do not read the code yet.
- ProBiz and Tech Futures Group still use the earlier `assets/program.css`; they move to this template next.
- Opening revised the same day ("B" on the canvas): the opening photo is greyscale with navy shadows and white
  highlights (CSS filter and a navy screen layer, no new image file), and the left panel is cut to the label, name,
  claim and button.

## Section styles reference page (December 3, 2026)

- Hidden page `styles/index.html` with `assets/rule-styles.css`: the seven section patterns built on 3px navy rules
  from the concepts canvas (two by two, two big over four small, ledger rows, quote and credit, steps, question and
  checklist, event row), each labelled with its number and name. Sample copy only.
- It is not linked from any menu or page and carries `noindex,nofollow` (in the page, and from `inc/front.php` in the
  theme for the `styles/` address). It is a reference to build from, not an approval to use rules on every page.

## Soft Line Engraving, shared image treatment (December 3, 2026)

- `assets/soft-line-engraving.css` holds the treatment approved on the Funding page's Dick Taylor portrait (PR 116):
  class `soft-line-engraving` on a wrapper around the image, plus `soft-line-engraving--cutout` and
  `--sle-cutout:url(...)` for transparent cutouts. Variables and approved defaults: `--sle-pitch` 3.4px, `--sle-line`
  1.4px, `--sle-pitch-small` 2.8px and `--sle-line-small` 1.2px (760px and under), `--sle-strength` .18 (leaves 82%),
  `--sle-backing` #f6f1e6. Filter `contrast(1.1) saturate(.75)`, no edge fade, normal image where masking is
  unsupported.
- The Funding page now uses the shared class; its portrait renders pixel for pixel as before at 1440px and 390px.
- Documented on the hidden `styles/` page with original and treated examples (the Dick Taylor cutout and the Marin
  Auto Works shop photograph), markup, variables and guidance. Use for editorial portraits and business photography;
  not for logos or images with essential text.

## Footer plate trial — December 3

The hidden `styles/` page carries a trial footer ("B4" on the concepts canvas): the upper footer as a ruled plate on
pool, with the navy logo beside the ask and button, over four cells (call, MySBDC login, newsletter, follow). Styles
are in `assets/site-footer-plate.css`, loaded by that page only; every other page keeps the shared navy footer. The
markup uses `.fp-main` in place of `.ft-main`, so the footer entrance does not run there. "Find your local SBDC" is
not in this footer. Also on that page: the centre rules in style 2 now meet, and the two menu links that pointed back
to the styles page go to Funding.

## Footer plate site-wide, program marks — December 3

- The footer plate trialled on `styles/` is now the footer on every page (`assets/site-footer-plate.css`, loaded
  after `site-footer-tone.css`; the theme also loads it for pages that are not handoff pages). "Find your local
  SBDC" is no longer in the footer; it remains in the About menu and the mobile menu. The footer entrance animation
  and the ghosted star are not part of this footer.
- The navy footer it replaces is kept on `styles/` under "Archived footer" (`#archived-footer`), using the old
  `.ft-main` markup and the rules still in `site-footer-tone.css`.
- Program marks (`assets/program-mark.css`, class `pm`): a two-letter square per specialty program, ruled or solid
  (`pm--navy`, `pm--deep`, `pm--pool`, `pm--pale`, `pm--sand`), with `pm--mini` for the letters alone. Documented on
  `styles/` (`#program-mark-ruled`, `#program-mark-solid`). Not yet used on any public page. The letters (Fc, Tf, Pb,
  Ea, Aw, R4) and the one-line descriptions are drafts awaiting approval.

## Advising collages — December 2, 2026

The hero uses the existing grayscale working-session cutout over a CSS graph-paper circle, scaled to bleed off the right edge. The closing CTA uses the existing client-community editorial collage, enlarged and cropped so its right grid meets the browser edge. Sources remain in cutouts/; unchanged copies are in assets/cutouts/ and assets/collages/. Styling is isolated in assets/advising-collage.css. These are illustrative compositions, not named advisor portraits.

## Footer, navy again — December 3 (later)

The pool footer plate was replaced the same day. The shared footer is now `assets/site-footer-close.css` (`.fc-main`):
on desktop the white logo and the tagline "Local knowledge. Shared expertise." at left, two equal lists (Explore:
Advising, Training, Funding, Stories; Connect: Find your local SBDC, MySBDC login, Newsletter, Careers), the ghosted
star, and a pool strip with the phone number and social icons; on phones a centred column (logo, tagline, phone number,
three caps links, icons). No rules and no call to action. `site-footer-plate.css` is removed. The entrance animation is
back: `site-footer-motion.js` now runs on every `.site-footer.nf` on a page and handles both `.fc-main` and the archived
`.ft-main` on `styles/`.

## Five-step registration — December 7

- `join/` rebuilt as the five-step registration from the MySBDC design canvas (`assets/join-641.css`,
  `assets/join-641.js`), with a review step and a thank-you that leads with "Schedule interview".
- Every "Get advising" and "Get no-fee advising" button, and the program sign-up buttons, now open `join/`
  (program codes are kept on the address) instead of `../signup.html`.
- Still a preview: nothing is sent. Details and open items: `notes/join-form-641.md`.
