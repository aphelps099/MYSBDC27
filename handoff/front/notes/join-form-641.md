# Sign-up form (SBA Form 641): field map for wiring

The page is `join/index.html` (styles `assets/join.css`, behaviour `assets/join.js`). It asks the same questions as
the live intake at norcalsbdc.org/join/, which is Gravity Forms **form 9** (read December 1, 2026), and every control
carries `data-gf` with that form's input id. Option values are the live form's stored codes; only the visible wording
is friendlier.

## How it sends today

- `<form id="sj-form">` has no `data-endpoint`, so "Sign and send" shows the thank-you with a line saying it is a
  design preview and nothing was sent.
- `window.sbdcJoin.toGravityForms()` returns the answers keyed by form 9 input id (`input_7.3`, …). Questions that
  don't apply are left out (the business questions for "Not yet", the idea question for "Yes", "Where was that?"
  unless the referral is "Somewhere else"). "Same as my home address" copies the home address into `input_11.*`.
- Setting `data-endpoint="…"` on the form makes join.js POST that object as JSON, with dots turned into underscores
  (`input_7_3`), which is the shape Gravity Forms' REST API (`/wp-json/gf/v2/forms/9/submissions`) takes. **To confirm
  when wiring:** the endpoint, any authentication or spam protection, and what happens after a successful send.
  Without JavaScript the form posts to its own URL with the plain names below.

## Fields

| Step | Question on the page | `name` | Form 9 input | Required | Values sent |
| --- | --- | --- | --- | --- | --- |
| About you | First name | `first_name` | `input_7.3` | yes | text |
| | Last name | `last_name` | `input_7.6` | yes | text |
| | Email | `email` | `input_4` | yes | email |
| | Phone | `phone` | `input_5` | yes | text, at least 10 digits |
| | Home street address | `home_street` | `input_6.1` | yes | text |
| | City | `home_city` | `input_6.3` | yes | text |
| | State | `home_state` | `input_6.4` | yes | two-letter code, CA preselected |
| | ZIP code | `home_zip` | `input_6.5` | yes | 5 digits (or ZIP+4) |
| | (hidden) | `home_country` | `input_6.6` | | `United States` |
| Your business | Are you in business today? | `in_business` | `input_32` | yes | `B` Yes, `P` Not yet |
| (if `B`) | Business name | `business_name` | `input_10` | yes | text |
| | When did the business start? | `business_established` | `input_31` | yes | date input, sent as `mm/dd/yyyy`; not in the future |
| | Your role | `position` | `input_28` | yes | `OWN` Owner, `SP` Sole proprietor, `PTR` Partner, `CEO`, `PR` President, `VPR` Vice president, `GM` General manager, `EMP` Employee |
| | What do you sell, and what makes the business stand out? | `business_about` | `input_14` | yes | text (a textarea here; one line on the live form) |
| | Same as my home address | `same_address` | (none) | | copies home address into `input_11.*` |
| | Business street address, City, State, ZIP code | `business_street`, `business_city`, `business_state`, `business_zip` | `input_11.1`, `.3`, `.4`, `.5` | yes, unless same as home | as for home |
| | (hidden) | `business_country` | `input_11.6` | | `United States` |
| (if `P`) | Tell us about your idea | `idea_about` | `input_52` | yes | text |
| | How did you hear about us? | `referred_by` | `input_23` | yes | `BU` Another business owner, `B` A lender, `V` Advertising or marketing, `LG` A local government agency, `SG` A state government agency, `N` The SBA, `FU` Fundica, `IE` An email, `SM` Social media, `IW` A website, `ZZ` A partner: PTAC, SCORE, WBC or VBOC, `AW` AWS, `TA` A trade association, `BB` Better Business Bureau, `WK` Working Solutions, `SJ` San Joaquin WorkNet, `O` Somewhere else |
| (if `O`) | Where was that? | `referred_other` | `input_24` | yes | text |
| The agreement | Form 641 text (Information Notice, OMB 3245-0324), copied word for word from the live form | | (html) | | |
| | May the SBA use your name and address for surveys and mailings…? | `privacy_release` | `input_50` | yes (either answer) | `Yes`, `No` |
| | Send me the newsletter | `newsletter` | `input_56` | no | checkbox: `Yes` when ticked, `No` when not |
| | Sign with your full name | `signature` | `input_53` | yes | text; typing it accepts the terms |

Not on this page: form 9's hidden `input_55` (its purpose and value weren't visible from the public page; confirm
before wiring), and the live form's section and page-break fields.

## Notes

- The live form doesn't ask for demographics (gender, race, ethnicity, veteran status, disability). If the network
  collects them elsewhere for SBA reporting, nothing here changes; if they should be added, they belong on the
  business step as optional questions.
- The app's own sign-up (`handoff/signup.html` and `handoff/register.html`, the MySBDC account flow) is a separate
  design and was left as it is.

## Five-step registration (December 7, 2026)

`join/` is now the five-step registration from the "641 form" boards on the MySBDC design canvas: contact details,
business details, a few choices, terms and signature, review and submit, then a thank-you with a next-step card.
Styles `assets/join-641.css`, behaviour `assets/join-641.js` (the earlier three-step `join.css` / `join.js` stay in
the folder, unused). Every "Get advising" style button on the public pages now opens `join/`.

- Still a preview: the form has no `data-endpoint`, so nothing is sent and the thank-you says so.
- Controls that existed before keep their form 9 input ids (`data-gf`). These new controls have no form 9 input yet
  and are not posted: preferred language, how long in business, kind of business, how it is set up, full-time and
  part-time employees, sales over the last 12 months, what you want help with, and the terms tick box.
- The option lists for those new dropdowns (except preferred language, which matches my.norcalsbdc.org/register)
  are stand-ins. Replace them with the lists and codes the portal uses before connecting the form.
- Not built, because each needs the client record system: the "Your SBDC center" line after the ZIP code, the
  "Welcome back" branch for an existing client, and the real "Schedule interview" address.

Later on December 7: `join/` is a full-screen application (logo, "Back to site", a short funding line; no site
navigation or footer). "Back to site" asks first when answers have been typed. The steps are a slim rail of boxed
numerals. The information-release question is now "May the SBA contact you?" with the meaning stated above the
choices instead of in an accordion; it still posts Yes or No to form 9 input 50. The plain-language wording should
be checked against what SBA Form 641 requires before the form is connected.
