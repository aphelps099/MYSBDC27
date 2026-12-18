# MySBDC emails

Design proposals for the emails the MySBDC plugin sends. The plugin's templates are not in this
repository; these files are the reference for whoever edits them.

## Training registration (`training-registered.html`), December 2026

Proposed replacement for the body of the "You are registered" email. The header, red rule,
headline and footer are the shell the plugin already sends; only the block between the
`BODY START` and `BODY END` comments is new. Tokens in double braces are filled by the plugin.

What changes, and why:

- **Details are one column.** The label sits above its value. The two-column table gave the value
  about half of a phone's width, so a date wrapped to two lines and the calendar links to seven.
- **Date and time share one "When" group**, with the date in bold.
- **Joining is a button**, full width in the pool panel, in place of a link inside a sentence.
  For an in-person training (`training-registered-in-person.html`) the button reads
  "Get directions" and opens the map link, "Where" carries the venue name in bold with the
  address on two lines (street, then city, state and ZIP, so the ZIP never wraps alone), and the note about the Zoom room is dropped.
- **Calendar links are three buttons** (Google, Outlook, Apple / other) under their own label.
- **The training name is its own bold line** under the headline. The greeting and the sentence
  that repeated "You are registered" are gone, as is the paragraph about adding it to a calendar.

Buttons are pills (`border-radius:999px`); Outlook for Windows shows them square, which is fine.
Checked at 320, 390 and 760px wide with the fallback fonts Gmail uses.

Found while reading the email now being sent, for the plugin's owner:

- The calendar links' description runs "Join online: (link)Training details: (link)" with no
  line break between the two, so the Zoom link is broken in the saved event.
- The shell's logo image has no `alt` text, and the signature says "Norcal SBDC".
