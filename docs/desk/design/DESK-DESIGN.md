# Visarga Desk and members' area: design's answer

*This is design's reply to "Visarga Desk and members' area: what we have decided to include" (3 Dec 2026), and it goes back to code. Twelve mockups come with it, in `mockups/`. They are boards 51–62 on the design canvas.*

These boards **replace boards 29–33** (the older Desk, drawn before the December plan) as the design reference. Board 43 (the numbers) stays; it now sits under Admin in this sidebar.

---

## 0. How to use this (for Jake)

1. Unzip `visarga-desk-design.zip`.
2. Open Claude Code in the `visarga` repo, drag the unzipped folder into the chat, and paste:

> I've attached visarga-desk-design, design's answer to the Desk and members' area brief. Copy it into the repo at `docs/desk/design/`, commit it on a new branch and open a pull request (you do all the git steps). Read `DESK-DESIGN.md` and the mockups. Then reply with (a) the order you'd build these screens in, given what is already built, (b) the schema changes the roles and the review queue need, and (c) anything here you disagree with. Wait for my OK before building.

---

## 1. Answers to the six questions

| # | Question | Answer | Board |
|---|---|---|---|
| 1 | One space or two? | **Two rooms that share tokens, not layouts.** The **Desk** is a workroom: indigo sidebar, Plex controls, dense tables. **Study** is a reading room for members: it lives on the public site, in the site's header and serif type. A member who is also an editor sees a small **Desk** button in the site header. The build's split is right. | 51, 61 |
| 2 | Partial access? | There are **two roles, Editor and Admin**, shown **by absence**. An editor's sidebar has no Members item and no Admin group; nothing is greyed out or locked. A direct link to an admin page shows one line: "Only the admin can see this." The `MEMBER_EMAILS` list becomes the "People with access by hand" table in Settings. | 51, 60 |
| 3 | First screen each morning? | **Today: what needs a decision, oldest first.** After that come quick actions and a one-bar view of the shelf. The state of the shelf is a glance; decisions are the work. | 52 |
| 4 | How should the check read? | A **pass/fail banner in plain words** ("Not ready yet: 3 things to fix. Everything else checks out."). Then **one card per fix**, each with a line-number tag, what's wrong in a sentence, and "What to do:". Then the buttons "Upload the fixed version" and "Download the report". The counts and Devanāgarī matching sit in a collapsible "What the check found" panel below. | 53 |
| 5 | A reading dashboard for members? | **Yes, a light one.** It shows "Your reading" with a progress bar and a "Pick up at …" link for each text, "New since your last visit" (new versions, newly live texts), search, and study material by text. There are three small counts: begun, finished, and notes (which opens at launch). Nothing is gamified. | 61 |
| 6 | Where do the numbers sit? | **In the Desk, under Admin, for the admin only.** They're reviewed on the first Monday of each month (board 43). Editors never see member money or counts. | 51, 43 |

## 2. The sidebar

```
Today
TEXTS     The shelf · Add a text [n] · Review queue [n] · Releases · Study material
READERS   Members [n]* · Waiting lists · Weekly verse
ADMIN*    The numbers · Settings
LATER*    Applications · Edition funds · Research gaps   (one dim line, not links)
footer    initials · role · View the site
                                              * admin only
```

Gold count badges mean "needs you", never totals:
- **Add a text:** uploads with failed checks or unpublished drafts.
- **Review queue:** open items.
- **Members:** failed payments plus teacher requests waiting.

## 3. Screen by screen

- **51 · Map and roles:** the who-sees-what table, the two sidebars side by side, and the status tags.
- **52 · Today:** each "Needs you" row has a tag, a title, one line of context and one action button. The tags are Check failed, Waiting n days (rust over 14), Draft, Payment failed and New sign-ups. Alongside are "Start something" (Add a text, Open the review queue, Prepare a release) and the library: a live / in translation / to do bar and recently published.
- **53 · Add a text:** a four-step bar (Upload ✓ → Check → Preview → Publish as v0.x), the check report (section 1, question 4), and an "This upload" card. The "Accepted now" card says Markdown, with the template link, and has a dashed **Word and PDF · later** tag.
- **54 · The shelf:**
  - Filter chips: All 178 · Live · In translation · To do · No editor · Licence to check.
  - The table shows text and author, collection, status, source, and licence (Cleared / Check).
  - A detail panel on the right shows the live version, pages, the source file it was built from, the Sanskrit licence with a **"Not for commercial use"** tag where it applies, the translation licence, and study-material coverage.
  - Buttons: Re-import, History, View on site, and a "Merge into one text" prompt for root-plus-commentary rows.
- **55 · Review queue:**
  - The list is on the left, with age shown and in rust when over 14 days.
  - The item is on the right: the proposed change shown in context (struck through and inserted), rationale, sources and discussion.
  - **Four decisions** as radio cards: Adopt as the rendering · Show in the apparatus · Keep on record · Decline, with a kind reason.
  - An editable note from a template, then **Record and send**.
- **56 · Releases:** four steps (changes → changelog → outputs from the frozen text → publish). **Publish is disabled with its reason in rust** ("Waiting for the DOI deposit to return."). It also shows credits in this version and a list of versions.
- **57 · Members (admin):**
  - Counts by plan, with founding places left.
  - The table, with emails **masked by default** (`m•••@gmail.com`; click to reveal, and the reveal is logged).
  - Grant a membership (kind, end date, reason), teacher requests, and payment health (last webhook, failed, cancelled with reasons).
  - A standing note: Stripe owns cards and prices, and the Desk only reads and grants.
- **58 · Waiting lists and the weekly verse:**
  - A table of lists with size, what each waits for, and a progress bar where the gate is a number.
  - The verse composer: choose the verse, write a note, preview, send through Kit. It is tagged **Opens at launch**, and Send stays disabled until Kit is connected.
- **59 · Study material:** a grid of texts × the five layers. Each cell shows segments covered (n/total), filled indigo for complete, light for partial and paper for none. One gate row: "Preview · members".
- **60 · Settings (admin):**
  - Connections with state only: Neon sign-in (with the allowed-domains reminder), the database, Stripe (keys set, webhook not yet seen, Tax on), Kit, and domains.
  - Site rules as a checklist.
  - People with access by hand.
- **61 · Study (members):** see question 5. The header has a Member tag, Your account, and the Desk button for editors.
- **62 · Phone:** under 900px the sidebar becomes a top bar with "☰ Menu" and a total badge. List and detail are separate screens, and the four decisions stack.

## 4. Rules carried through

- **Only real state.** Anything not built shows a dashed **Opens at launch** or **Later** tag, or appears in the single dim "Later" line. There are no fake screens for applications, funds or research gaps until their gates open. Boards 32–33 remain the reference for them.
- **No secrets.** Settings shows "set / not set / last seen", never a key.
- **Names.** The Desk is private, so names may appear there (initials in 40px circles). Emails are masked by default. Contributors are named on public history pages **only with their consent**. This is a new rule; add a consent flag to contributions.
- **Language.** Use "version", "reading" and "edition". "Decline" appears only in the Desk, always with a kind reason. Buttons are verbs that name the result ("Record and send", "Upload the fixed version").
- **Look.** Use the tokens in `src/styles/tokens.css`:
  - status tags: square corners, capitals, 10px Plex 600;
  - gold badges for counts;
  - white cards with 1px `rule` borders on `paper`;
  - Newsreader only for titles, passages and big numbers.

## 5. New decisions for Jake

1. **The roles**: Editor (texts, review, releases, study material, waiting lists read-only, weekly verse) and Admin (everything). Agree?
2. **Masked emails** in the members list, with a logged reveal. Agree?
3. **Consent before naming contributors** on public history pages. Agree?
4. Boards 29–33 are **superseded** as the reference, except funds (32) and applications (33), which stay the reference for later.

## 6. Data the screens need that isn't recorded yet

- `roles` (or a role on people).
- `review_items` with status, age and decision.
- `contribution_consent`.
- `study_events`, for "most opened" and coverage.
- `cancel_reason` captured at cancel.
- `last_visit_at` per reader, for "New since your last visit".
- `email_sends`, for the weekly verse history and opens.

## 7. Mockups

| File | Board |
|---|---|
| `51-map-and-roles` | 51 |
| `52-today` | 52 |
| `53-add-a-text-check` | 53 |
| `54-shelf` | 54 |
| `55-review-queue` | 55 |
| `56-releases` | 56 |
| `57-members` | 57 |
| `58-lists-and-weekly-verse` | 58 |
| `59-study-coverage` | 59 |
| `60-settings` | 60 |
| `61-study-home` | 61 |
| `62-phone` | 62 |

The `png/` folder holds full-page screenshots at 2× and `html/` holds standalone pages. Build from the tokens; don't copy the inline styles.

The following are **placeholders**:
- `[n]` and `[date]`;
- the emails and initials;
- the sample review item;
- every number except 178 and 200;
- the collection names and editions in the shelf table, apart from the four live texts.
