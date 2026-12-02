# Visarga — Design Handoff for Claude Code

*Prepared 1 December 2026 for Jacob Kyle (Jake). Read this together with `BRIEF.md`. Where the two disagree about how Visarga looks, sounds or is laid out, **this file wins**. For the data model, roles, the import of the first text and the corpus, `BRIEF.md` still holds.*

---

## 0. How to use this file

**For Jake.** Open Claude Code in the `embodiedphilosophy/visarga` repository and paste this as your first message:

> Read HANDOFF.md and BRIEF.md in full, and look at every image in design/mockups/edition-style. HANDOFF.md is the design source of truth and overrides BRIEF.md where they differ. Start with Phase 1 only (section 8 of HANDOFF.md). Before writing code, reply with (a) your proposed stack and folder structure, (b) the database schema as a list of tables and fields, (c) how you'll turn design/tokens.css into the site's styles, and (d) any questions from section 9 that block Phase 1. Wait for my OK before building.

You don't need to apply patches or use git yourself. Ask Claude Code to make every change directly in the repo, push it and deploy it, and to tell you in plain words what changed and where to look.

**For Claude Code.** Everything you need is in this repo:

| Path | What it is |
|---|---|
| `BRIEF.md` | The original build brief (26 Oct 2026): product, roles, data model, first-text import, corpus, phases |
| `HANDOFF.md` | This file: the history, the chosen design, screen-by-screen specs, what's changed since the brief |
| `design/tokens.css` | Colours, fonts, textures and small components of the chosen "edition style" |
| `design/mockups/edition-style/` | **Build from these.** PNG screenshots of boards 18–22 and 25–33 |
| `design/mockups/riso-reference/` | Earlier Visarga boards 12–17, 23, 24. **Content and features only**; do not copy their look |
| `design/mockups/tarka-translations-2026-10-25/` | The first design, boards 1–11, from before Visarga split from Tarka. **Structure and flows only** |
| `design/mockups/html/` | The HTML source of every board (static, inline styles). Open in a browser, or read for exact spacing, sizes and copy |

The mockups are static desktop designs at 1440px wide. Treat them as the visual target, not as code to copy: rebuild them as real components with the tokens, real data and the responsive rules in section 5.9.

---

## 1. The story so far

This is how Visarga got from an idea inside Tarka to the design you're building. It matters because a lot of decisions only make sense in that order.

### 1.1 It started inside Tarka (25 October 2026)

Jake runs **Tarka**: a journal (tarkajournal.com), a book imprint (**Tarka Editions**), an annual Congress of Scholar-Practitioners, and an internal staff app, **Tarka Desk** (repo `tarka-desk`). Tarka is becoming a 501(c)(3) nonprofit. It sits alongside **Embodied Philosophy** (EP), Jake's education company, which has a community of 100,000+.

The first design was called **"Tarka Translations — Open Editorial System"**. It imagined open, scholar-edited translations of Sanskrit philosophy as a section of Tarka, styled in Tarka's own look (indigo, rust and gold, Newsreader and IBM Plex). Boards 1–11 cover that design: a translations index, the reader, an application to join the editorial staff, proposing a rendering, the general editor's review queue in Tarka Desk, revision history and citation, the five collections, collection pages, release waves, and a corpus planner. That is why the design canvas still carries the Tarka Translations name.

### 1.2 Moving away from Tarka: Visarga as its own project

Jake then decided the open translations needed **their own home, separate from the Tarka site, with their own business model**. The reasons:

- The texts should be **free to read, always**, while Tarka's other work (journal, books, Congress) is paid. A separate site lets the open texts have an "open core" model: free text, paid tools, teaching, print and patronage.
- It needed to work as a **hub for Sanskritists, philosophers and curious readers**, not as a department of a journal.
- Its edits should **feed straight into a publication series**: every stable version becomes a Tarka Editions hardback.

He considered the names *Vāṅmaya* and *Lemma* and chose **Visarga**. The visarga is the Sanskrit sign ः (two stacked dots), "release, sending forth"; in Abhinavagupta's phonematic theory it is Śiva's creative emission. The two dots are the logo. The first text is Kṣemarāja's ***Pratyabhijñāhṛdaya***, from Jake's own translation.

For that split he chose a **look of its own**: a blend of Tarka's style with the risograph, two-ink look of *Subversive Sanskrit*, his Oxford reading group. Boards 12–15 show it (warm paper, indigo and red inks, halftone dots, Syne, EB Garamond and Courier Prime).

### 1.3 The build brief and the repo (26 October 2026)

`BRIEF.md` was written that day against boards 1–15. The GitHub repo and a Vercel project (`visarga`, Embodied Philosophy team) were set up. **No code was ever written.** The only commit is `Create BRIEF.md`, which is why the Vercel deployment shows nothing: there's no site in the repo yet, and Vercel's login protection is also switched on for its `*.vercel.app` addresses (see section 10).

### 1.4 After the brief: from a library to a table with chairs (26–28 October)

Jake kept designing. The later boards change Visarga's character more than its features:

- **Board 16, identity sheet: "From a library to a table with chairs."** Visarga should read as an *invitation*: the two dots become two readers (a text and its reader, a proposal and its reply). The home page gets three doors (I read Sanskrit / I think with philosophy / I'm curious). Contributors appear as initials beside their work. The vocabulary changes ("Offer a reading", not "Submit a proposal"). Every text says how open its door is.
- **Board 17, the publication pipeline: "From a margin note to a hardback."** Visarga is where a text is edited; Tarka Editions is where a stable version is published. **Edition number = version number**: print Edition 1.0 *is* Visarga v1.0. The book is generated from the same database, never retyped.
- **Boards 18–22: Tarka Editions hardbacks.** Jacket, the series in five cloth colours, title page, facing-page text spread, contributors' page and colophon.
- **Boards 23–24 and the business plan (27 October): money.** "Free text, paid table." Each text has its own **edition fund** that pays its editors, and contributors climb a four-rung ladder from one adopted reading to a book of their own (section 6).
- **Boards 25–28: the website in "edition style".** The whole site redressed as Tarka Editions' reading room: the shelf of cloth-bound collections, covers instead of colour tiles, "Pull up a chair at the table of the śāstras".
- **Boards 29–33: the Desk.** The editor's back office, built into Visarga (not Tarka Desk): review queue, release builder that runs right through to print, edition funds and payouts, and applications.

### 1.5 The decision (1 December 2026)

Jake has chosen the **edition style (boards 18–22 and 25–33)** as the look to build. Visarga stays a separate site and brand from Tarka, but it now wears Tarka Editions' clothes, so the website, the Desk and the printed books look like one thing. The riso boards (12–17, 23, 24) are kept for their **content and features** (the study tools, membership tiers, reading rooms, adopt-a-text, the identity ideas), which the edition-style boards don't all redraw.

---

## 2. What Visarga is (one-paragraph version)

**Visarga is an open, versioned library of Sanskrit philosophy in English translation.** Every text is free to read: Devanāgarī, IAST, English, commentary and notes. Approved scholars *offer readings* (alternative renderings) and notes; each text's one **general editor** adopts them, adopts them with edits, keeps them on record, or declines them. Accepted changes go out together as numbered, citable versions (v1.1, v1.2…); each whole-number version is frozen as an **Edition** and printed in **Tarka Editions**. Members pay for the study tools (word-by-word, lexicon, renderings on record, version compare, Sanskrit search, private notes, exports); other income comes from institutions, live **reading rooms**, books, patrons who **adopt a text**, and grants. Every text's earnings go into its own **edition fund**, which pays the people who made it.

Full detail: `BRIEF.md` sections 1, 3 and 4.

---

## 3. What has changed since BRIEF.md

| Topic | BRIEF.md said | Now |
|---|---|---|
| Look | Riso two-ink: paper `#F2EDE1`, indigo + riso red, Syne / EB Garamond / Courier Prime (brief §7) | **Edition style**: indigo, rust and gold on warm paper; Newsreader / IBM Plex Sans / Noto Serif Devanagari. See §5 and `design/tokens.css`. Ignore brief §7. |
| Mockup numbers | Boards 1–15 | Boards 1–33. Build from 25–33 (and 18–22 for print). |
| Home page | Board 12, "Read śāstra *with its readers*" | **Board 25**, "Pull up a chair at the table of the śāstras" |
| Collections | Five colour tiles | **The shelf**: five cloth colours, book spines and covers |
| Text page | Not designed | **Board 26**: cover, four ways to engage (Read / Hold / Study / Shape), contents, editions, people, sources, fund |
| Reader | Boards 2 and 13 | **Board 27**: Facing / Stacked / English-only layouts, apparatus, margin notes |
| Words used | Proposal, declined, apply to the editorial staff, become a member | **Offer a reading, kept on record, join the editors' table, take a seat** (§5.7) |
| Decision options | Accept / accept with edits / keep in apparatus / decline | **Adopt / Adopt with my edits / Keep on record / Decline** (same four, renamed) |
| Editorial back office | `/desk` in Visarga by default, maybe Tarka Desk later | **Visarga Desk at `/desk`** (boards 29–33). Keep the API boundary the brief asks for. |
| Versions and print | Releases v1.0, v1.1…; print editions of each stable version | **Edition number = version number.** Whole-number versions are Editions: externally reviewed, DOI-deposited, printed in Tarka Editions, fund paid out. |
| Money for editors | "[credit / honorarium]" placeholder | **Edition funds and points** (§6). Desk needs a funds ledger and payout preview (Phase 3+). |
| Difficulty | Not in the brief | Every text and reading room shows a **door level**: Open door / Some Sanskrit / Deep water |
| Contributors | Credit lines in notes | Also **two-letter initials** in coloured circles, beside readings and on each text ("At the table") |

Everything else in the brief still stands: roles, the data model (add the few fields in §7), URLs and citations, the Pratyabhijñāhṛdaya import rules, the corpus, the stack, and the cautions.

---

## 4. The mockups

All images are in `design/mockups/`. HTML sources with the same base names are in `design/mockups/html/`.

### 4.1 Build from these: edition style

**Website**

| # | Screen | Image |
|---|---|---|
| 25 | Home | `edition-style/25-w-home.png` |
| 26 | A text's page (The Heart of Recognition) | `edition-style/26-w-text.png` |
| 27 | The reader (sūtra 1, member view) | `edition-style/27-w-reader.png` |
| 28 | The editors' table (recruiting editors) | `edition-style/28-w-table.png` |

**Desk (`/desk`, signed-in editors and admin)**

| # | Screen | Image |
|---|---|---|
| 29 | The editor's home | `edition-style/29-desk-home.png` |
| 30 | Review queue | `edition-style/30-desk-review.png` |
| 31 | Release builder (version → Edition → print) | `edition-style/31-desk-release.png` |
| 32 | Edition funds and payouts | `edition-style/32-desk-funds.png` |
| 33 | Applications and people | `edition-style/33-desk-people.png` |

**Print (Tarka Editions; needed for the PDF pipeline in Phase 4)**

| # | Item | Image |
|---|---|---|
| 18 | Full dust jacket, 6×9 in | `edition-style/18-book-jacket.png` |
| 19 | The series in cloth | `edition-style/19-book-series.png` |
| 20 | Series page and title page | `edition-style/20-book-title.png` |
| 21 | Facing-page text spread | `edition-style/21-book-text.png` |
| 22 | Contributors and colophon | `edition-style/22-book-colophon.png` |

![Home](design/mockups/edition-style/25-w-home.png)

![A text's page](design/mockups/edition-style/26-w-text.png)

![The reader](design/mockups/edition-style/27-w-reader.png)

![The editors' table](design/mockups/edition-style/28-w-table.png)

![Desk: review queue](design/mockups/edition-style/30-desk-review.png)

![Desk: release builder](design/mockups/edition-style/31-desk-release.png)

### 4.2 Reference for content and features only: riso boards

These have features, copy and page structures the edition-style boards don't redraw. **Rebuild them in the edition style.**

| # | Use it for | Image |
|---|---|---|
| 12 | Home-page content: verse of the week, "how an edition is made", wave-2 strip | `riso-reference/12-v-home.png` |
| 13 | Member study tools in full: word-by-word with compound analysis, renderings on record, private notes, search, compare, export | `riso-reference/13-v-study.png` |
| 14 | **Membership page**: Reader / Member / Institution / Patron tiers, texts seeking patrons, where the money goes, editors read free | `riso-reference/14-v-membership.png` |
| 15 | **Reading rooms and print editions page**: cohort cards, the members-only rolling room, editions and pamphlets | `riso-reference/15-v-seminars.png` |
| 16 | Identity ideas: two readers, three doors, contributors' initials, voice, door levels (the red handwritten "marginalia" hand is riso-only: leave it out) | `riso-reference/16-identity.png` |
| 17 | The publication pipeline and its rules; the three print series | `riso-reference/17-pipeline.png` |
| 23 | Revenue model and milestones (context, not a page) | `riso-reference/23-strategy.png` |
| 24 | Edition funds, points and the ladder (content for the editors' table and Desk funds) | `riso-reference/24-editors.png` |

### 4.3 Reference for structure and flows only: the Tarka Translations boards

| # | Use it for | Image |
|---|---|---|
| 1 | Index of texts with status | `tarka-translations-2026-10-25/01-main.png` |
| 2 | Original reader layout | `tarka-translations-2026-10-25/02-reader.png` |
| 3 | **Application form**: every field (brief §5.3) | `tarka-translations-2026-10-25/03-apply.png` |
| 4 | **Offer a reading**: span, scope, preview in context, rationale, sources, "keep on record if not adopted" | `tarka-translations-2026-10-25/04-propose.png` |
| 5 | Earlier review queue (superseded by 30) | `tarka-translations-2026-10-25/05-review.png` |
| 6 | **Revision history and citation** | `tarka-translations-2026-10-25/06-history.png` |
| 7 | **The five collections** with counts and status bars | `tarka-translations-2026-10-25/07-library.png` |
| 8 | **Collection page: Pratyabhijñā**, with "where to begin" | `tarka-translations-2026-10-25/08-pratyabhijna.png` |
| 9 | **Collection page: the darśanas**, tabs by school, "editor wanted" per shelf, "read against" links | `tarka-translations-2026-10-25/09-darsanas.png` |
| 10 | **Release waves and open calls** | `tarka-translations-2026-10-25/10-roadmap.png` |
| 11 | **Corpus planner** (becomes Desk › Texts & corpus) | `tarka-translations-2026-10-25/11-planner.png` |

These already use the indigo / rust / gold palette and Newsreader / Plex, so they're closer to the edition style than the riso boards. Update them to the edition-style header, vocabulary and components.

---

## 5. Design system: edition style

Tokens are in `design/tokens.css`. This section explains how to use them.

### 5.1 Feel

A university-press edition and a reading room in one: book cloth, covers on a shelf, facing-page Sanskrit and English, quiet serif text, and small sans-serif labels. Calm, warm and scholarly, never shouty. It should look like Tarka Editions' books came to life on a screen, with people visibly at the table.

### 5.2 The mark and wordmark

- **Mark**: two dots stacked vertically, 11px each with a 4px gap: **gold `#D9A441` above, rust-light `#C25A3C` below**. It is the visarga ः, and the two readers. Hide it from screen readers (`aria-hidden`); the wordmark carries the name.
- **Wordmark**: `VISARGA` in Newsreader 500, 26px, letter-spacing 4px, capitals. On the Desk, add `DESK` in Plex 600, 11px, letter-spaced, gold.
- **Large mark**: overlapping circles (indigo-deep and a near-black) on indigo halftone, cropped by the edge of the hero, a cover or a panel. It's the visarga's two dots, enlarged, on the home hero, the editors' table hero, the covers and the jacket.
- In Devanāgarī the name is विसर्गः (shown in gold above the home headline).

### 5.3 Colour

| Token | Hex | Use |
|---|---|---|
| `--paper` | `#F6F3EC` | page ground |
| `--paper-light` | `#FBF9F4` | reader ground, raised cards |
| `--paper-band` / `--shelf` | `#EDE8DD` / `#E2DCCF` | alternating bands; the shelf |
| `--ink` | `#1B1A17` | text, heavy 2–3px rules, dark buttons |
| `--ink-soft` | `#3A3832` | secondary text |
| `--rule` | `#D9D4C7` | hairlines and card borders |
| `--indigo` | `#2E3F7F` | links, Devanāgarī, primary buttons, status "open" |
| `--indigo-deep` | `#1F2C5C` | header bar, Desk sidebar, dark bands, lexicon and fund panels |
| `--indigo-tint` | `#DCE2F4` | text on indigo-deep; selected option fill |
| `--rust` | `#9C3B22` | eyebrow labels, note numbers, waiting/overdue states, "general editor wanted" |
| `--gold` | `#D9A441` | "Take a seat" button, MEMBERS tag, count badges, eyebrows on indigo |
| `--gold-soft` | `#F3E6C6` | selected word and changed span |

**Contrast rules (checked):** rust on paper 6.2:1, indigo on paper 8.9:1, ink-soft on paper 10.6:1 all pass for small text. **Gold on paper is 2.0:1, so never use gold for text on paper.** Gold is for fills with ink text on top (7.7:1) and for text on indigo-deep (5.9:1). All body text must meet WCAG AA.

**Collection cloth colours** (spines, covers, collection headers): 01 Pratyabhijñā indigo `#2E3F7F` · 02 the darśanas rust `#9C3B22` · 03 Tantra & Krama black `#1B1A17` · 04 Yoga & Sāṃkhya green-black `#20302A` · 05 Rasa & Kashmir ochre `#A97B2C`.

### 5.4 Type

| Role | Font | Notes |
|---|---|---|
| Headlines, body, translations, wordmark | **Source Serif 4** (variable, 400, 500; italic 400; optical sizes) — replaced Newsreader, which lacks the dot-below IAST letters | Sentence case. An italic phrase in indigo for emphasis ("people kept *copying it.*"). |
| UI, nav, buttons, labels, tables, metadata, all of the Desk's controls | **IBM Plex Sans** (400, 500, 600) | Eyebrows: 12px, 600, capitals, letter-spacing 3px, rust (gold on indigo). Nav: 14px capitals, letter-spaced. |
| All Devanāgarī | **Noto Serif Devanagari** (500, 700) | Indigo in the reader; gold on covers |

Approximate sizes from the mockups: hero 56px; text-page title 64px; section heading 30–44px; lead 22px; body 19px; reader translation 28px; Plex UI 13–14px. The footer colophon reads: *Set in Source Serif 4, IBM Plex Sans & Noto Serif Devanagari*.

### 5.5 Textures and surfaces

- **Halftone on indigo** (`.ht`): a fine paper-coloured dot over indigo, for heroes, covers, the jacket and the edition-fund panel.
- **Book cloth** (`.cloth`): a fine crosshatch on spines and covers.
- **Covers** (`.cover`): 2:3, with a 6px 8px offset shadow like a book lying on a table. A cover with no general editor yet is an **empty dashed outline** reading "This cover is waiting for its general editor" / "Your name here".
- **Rules**: 2–3px ink rules above section openers and the "ways in" columns; 1px `--rule` hairlines between rows.
- **Desk** uses white cards with 1px `--rule` borders on paper, and an indigo-deep sidebar.

### 5.6 Components

- **Header (site)**: indigo-deep bar. Mark and wordmark left; nav in the middle (The shelf · Read · Reading rooms · Editions · The editors' table); Sign in (text link) and **Take a seat** (gold button, ink text) on the right. On a text page or the reader, the middle becomes a breadcrumb or the text's name; members see a gold MEMBER tag in place of the button.
- **Header (Desk)**: indigo-deep sidebar with the mark, VISARGA DESK, nav (Home, Review queue, Releases, Edition funds, People & applications, Texts & corpus, Reading rooms, Settings) with gold count badges; the current item has a lighter indigo fill and a 3px gold left edge. The signed-in person and "View the public site →" sit below.
- **Buttons**: primary is indigo fill with paper text; gold fill with ink text for the main call to action (Take a seat, Ask for a seat, Adopt this text, Start with the Heart of Recognition); outline (1px paper on indigo, or 1px ink on paper) for secondary. Plex 600, 14px, sentence case, 2px radius at most.
- **Status tags** (Plex 600, capitals, letter-spaced, square corners): `OPEN FOR READINGS` indigo fill; `OPEN · EDITION 1.0 IN PRINT`; `LIVE v1.2 · PRINT EDITION 1.0` ink outline; `GENERAL EDITOR WANTED` rust text or dashed rust outline; `MEMBERS` gold fill; Desk states `READY` (pale green), `WAITING` (pale rust), `DRAFT` (outline), `AFTER PUBLISH` and `ON PUBLISH` (outline).
- **Door level** (outlined tag next to the status): `OPEN DOOR` (English first, no Sanskrit needed) · `SOME SANSKRIT` (read with the word-by-word) · `DEEP WATER` (dense śāstra and polemic).
- **Contributor initials**: 40px circles with two-letter initials in Plex 600, filled indigo, rust or ochre in turn, plus a dashed "+" circle ("your seat"). Used on text pages ("At the table"), in the activity feed, and beside readings in the Desk.
- **Cover card**: collection and number eyebrow in gold, the Devanāgarī title in gold, the English title in Newsreader, the author at the foot, the large circle mark cropped at a corner. Under it: a status line in indigo or rust capitals and a one-line description with the door level.
- **Spine**: vertical title in Newsreader 22px (`writing-mode: vertical-rl`), the text count at the top, the collection number at the bottom, cloth texture and inner shadows.
- **"Ways in" columns**: an ink rule on top, an eyebrow, a Newsreader sentence, and a link with an arrow.
- **Edition-fund panel**: indigo-deep with halftone, a gold eyebrow, the amount in Newsreader, a short explanation, and "Adopt this text" in gold.
- **Lexicon panel**: indigo-deep, gold eyebrow, Newsreader paper-coloured text.
- **Decision cards** (Desk review): four radio cards in a row; the selected one has an indigo border and indigo-tint fill; each says what it does ("+1 point to [AB]", "Shown under the verse, in the apparatus").
- **Diff in context**: the old words struck through in rust; the new words on a gold-soft highlight.

### 5.7 Voice and vocabulary

Pull up a chair; don't fill in a form. Use these words everywhere, in the interface, emails and the Desk:

| Instead of | Say |
|---|---|
| Submit a proposal | **Offer a reading** |
| Proposal | **Reading** (an alternative rendering) or **note** |
| Accept / accept with edits | **Adopt / adopt with my edits** |
| Keep in apparatus | **Keep on record** |
| Declined | Declined (only in the Desk), with a kind reason |
| Errata | **Disagreements, on record** |
| Become a member | **Take a seat** |
| Apply to the editorial staff | **Join the editors' table** / **Ask for a seat** |
| Collections / library | **The shelf** |
| Release (to the public) | **Version** (v1.2) and **Edition** (whole numbers) |

Headlines are sentences, often with an italic turn: "Sanskrit has survived because people kept *copying it.*" Write plainly. Never invent Sanskrit, translations, people or numbers (§7).

### 5.8 Sanskrit typography

As in the brief: `lang="sa"` on Devanāgarī, `lang="sa-Latn"` on IAST, NFC Unicode, never fake diacritics. In the reader, each IAST word is a real `<button>` (italic Newsreader with a dotted indigo underline; selected = gold-soft fill). Devanāgarī generated from IAST is labelled **unproofed** until an editor checks it.

### 5.9 Responsive and accessible

The mockups are 1440px desktop only. Required behaviour:

- Content max width 1280px with 32px side padding (20px under 600px).
- **Header**: nav collapses into a menu button under 900px; "Take a seat" stays visible.
- **Home**: the hero stacks with the large mark below or cropped behind; the four covers become a horizontal scroller with snap points; the shelf spines scroll sideways; the presses timeline stacks to two lines per row.
- **Reader**: *Facing* switches to *Stacked* automatically under 1000px (the toggle hides). Margin notes drop below the commentary as a numbered list. The word-by-word table scrolls in its own box.
- **Desk**: the sidebar becomes a top bar with a menu under 900px; the review queue list and detail become two screens (list → detail).
- Real buttons and links, labelled inputs, visible focus (2px indigo outline, offset 2px; gold on indigo), 44px touch targets, works at 375px, `prefers-reduced-motion` respected.

---

## 6. Screen-by-screen

Placeholders in square brackets in the mockups (`[n]`, `[date]`, `$[price]`, `[Name]`, `[AB]`) are **not data**. Show real data or a friendly empty state, never the placeholder.

### 6.1 Home (board 25) `/`

1. **Header** (5.6).
2. **Hero** on indigo-deep halftone with the large two-circle mark cropped at the right: eyebrow "A commons for reading Sanskrit thought"; विसर्गः in gold; H1 "Pull up a chair at the table of the śāstras."; lead "Open translations of Sanskrit philosophy, revised in the open by the scholars who read them, and published, edition by edition, in Tarka Editions."; buttons **Start with the Heart of Recognition** (gold) and **Join the editors' table** (outline).
3. **Three ways in**: I read Sanskrit ("Open the Devanāgarī, weigh the readings, offer your own." → Go to the texts) · I think with philosophy ("Follow the arguments: who answers whom, across the schools." → Map the debates) · I'm curious ("Begin in English, with a short text and a guide to its words." → Open-door texts). In Phase 1 these can link to the shelf filtered by door level; "Map the debates" can point to the darśanas collection until a debates view exists.
4. **On the table this season**: four cover cards from the database (texts flagged "featured"): Heart of Recognition, Verses on the Recognition of the Lord, Nyāyabhāṣya, and the Alaṅkārasarvasva as an empty dashed cover ("This cover is waiting for its general editor"). "All texts →".
5. **In the company of the presses**: headline, intro, and the timeline of series Visarga builds on (Bibliotheca Indica 1848– … Murty 2015–), ending in a highlighted indigo row "2027– Visarga & Tarka Editions". Disclaimer: "Visarga is independent and not affiliated with these series; it gratefully builds on their editions." Then four principles: the source, named · the apparatus, kept · the files, open · the copies, many. *Jake should check this copy before launch (e.g. whether every text really has TEI and a DOI on day one; in Phase 1 it won't).*
6. **The shelf**: "Five collections, one cloth colour each" with about-text and five spines (count at top, collection number at foot), each linking to its collection page.
7. **From the editors' table this week** (activity feed of adopted and kept readings, new notes, editors joined) beside **Verse of the week** (Devanāgarī, IAST, English, source and version, "Read in context →"). In Phase 1, the feed may be hidden until there's real activity; the verse can be chosen by the admin.
8. **From margin note to hardback** band on indigo-deep: "Every stable edition becomes a book, with every contributor named in it." with **How the table works** (gold) and **See the editions**.
9. **Footer**: "Visarga · edited with Tarka · texts free to read, always" and the colophon line with `[licence]` filled from settings.

### 6.2 The shelf and collection pages `/shelf`, `/shelf/{collection}`

No edition-style board yet. Build from boards 7, 8 and 9 in the edition style: a collection header in its cloth colour (with spine or cover motif), sub-groups as tabs (darśanas by school), each text as a row or small cover with author, date, a one-line "why it matters", status and door level. Pratyabhijñā page: a "Where to begin" strip. Darśanas page: an "Editor wanted" call per shelf and "Read against" cross-links. Show every text in the corpus, even with no content (public status mapping in brief §4).

### 6.3 A text's page (board 26) `/t/{text}`

- Breadcrumb header (The shelf / Pratyabhijñā / The Heart of Recognition).
- **Cover** (left) and title block (right): author · century · place eyebrow; Devanāgarī title; English title (Newsreader 64px); description; tags (status, door level, live version and print edition); "General editor: … · [n] contributing editors · [n] readings adopted".
- **Four ways**: Read it (whole text free → Open sūtra 1) · Hold it (Edition in cloth → hardback link) · Study it (reading room → dates and seats) · Shape it (Offer a reading → Join the editors' table). Hide "Hold it" and "Study it" when there's no edition or room yet; don't show a dead link.
- **Contents**: maṅgala, then each sūtra with its English first line and note counts ("3 notes · 1 open"); long texts collapse with "Show all".
- **Sidebar**: Editions (live version, editions in print, first draft, with dates); At the table (initials, "Jacob Kyle and [n] contributing editors"); Sources & lineage (source edition with its editors credited, collated witnesses, DOI, TEI XML, plain text); This text's edition fund (amount, explanation, Adopt this text). Hide the fund panel until funds exist (Phase 3).

### 6.4 The reader (board 27) `/t/{text}/{segment}` and `/t/{text}/v/{version}/{segment}`

- **Top bar** (indigo-deep): wordmark, the text's name, MEMBER tag when signed in as a member.
- **Location bar** (paper): previous / current / next segment and "All 20"; layout toggle **Facing / Stacked / English only**; version ("v1.2 · compare with Edition 1.0"); **Cite**.
- **Facing layout**: left column is the Sanskrit: "सूत्रम् १" label, the Devanāgarī line (indigo, large), the IAST words as buttons, the **apparatus** line (variants with sigla, and the source edition and page), and **Commentary · Sanskrit** (when the Sanskrit exists; otherwise a quiet "Sanskrit forthcoming" panel, per the brief). Right column is the English: "SŪTRA 1" label, the translation (28px) with superscript note numbers, **Commentary** paragraphs, and **margin notes** beside them (rust left rule, note number, headword italic, text, credit as initials + edition, e.g. "JK · Ed. 1.0"; readings kept on record shown as "Also weighed: '…' · AB"). Under the notes: **Offer a reading of this sūtra** (outline button, editors only; others see "Join the editors' table").
- **Members' strip** below a 1px ink rule: **Word by word** table (Word / Form / Stem or root / Sense) with the selected word highlighted and a gold MEMBERS tag, and the **Lexicon** panel (indigo-deep) for the selected word. Non-members see the first row and a soft "Take a seat to read word by word" upsell, never a wall over the text.
- **Footer**: previous segment · segment key and version (`ph.1 · v1.2`) · next segment.
- The rest of the member tools (renderings on record, compare, Sanskrit search, private notes, export) follow board 13's content, restyled.

### 6.5 The editors' table (board 28) `/table`

Hero on indigo halftone: "Your readings, in print, under your name." with the audience line and **Ask for a seat** (gold, → the application form). Then **Four places at the table** (Contributor / Contributing editor / Co-translator / General editor, the last on indigo-deep); **How editors are paid** ("Every text has its own purse." with the points rule) beside five recognition rows (external review, DOI, Tarka byline, Congress panel, public ledger); and **Open calls**: dashed empty covers "Your name here", from texts without a general editor, with "See the release waves →".

### 6.6 Other public pages, no edition-style board yet

Build in the edition style from the reference boards: **Membership** `/membership` (board 14), **Reading rooms** `/rooms` and **Editions** `/editions` (board 15; editions show covers and spines, not riso pamphlets only), **Release waves** `/waves` (board 10), **Revision history** `/t/{text}/history` (board 6), **Ask for a seat** application `/table/apply` (board 3, every field in brief §5.3), **Offer a reading** (board 4, as a panel or page from the reader), **About / colophon** `/about`.

### 6.7 Desk (boards 29–33) `/desk`

- **Home (29)**: greeting with date; quick buttons (Open the review queue, Prepare a release); four tiles (Awaiting your decision with "n waiting over 14 days", Applications with referee replies, Next release with queued changes, Funds you share in); Your texts (role, live version, edition in print, open readings); Coming up (external reviews due, print proofs, reading rooms, the Annual Congress); At the table this week (activity with initials).
- **Review queue (30)**: filters (All / Renderings / Notes / Oldest first); a list of cards (type and segment, age in days in rust when over 14, old → new wording, contributor and comment count); the detail with the passage and the change shown in context (strike and highlight), rationale and sources, discussion, the four decision cards, an editable **note to the contributor** pre-filled from a template, and **Record and send** ("Goes into the v1.3 changelog · visible on the text's history").
- **Release builder (31)**: "v0.9 → Edition 1.0" as numbered steps with states: 1 changes in this edition (with full comparison); 2 external review (whole-number releases only; publishing waits for the report); 3 changelog; 4 outputs generated from the frozen text (web version with permalinks, TEI XML and plain text, DOI deposit listing every contributor, print interior PDF 6×9 facing pages, jacket and case from the series template, flags like "Needs ISBN"); 5 print and list (IngramSpark proof → approve → product in the Embodied Philosophy Press store); 6 pay out the edition fund. **Publish** is disabled with a reason until required steps are done. Side: proof preview and release history. Point releases (v1.3) skip review, print and payout.
- **Edition funds (32)** (admin): table of texts with balance, this year's income, editors and next payout; per-text ledger of what came in; **payout preview** by points; Approve and pay; export annual statements; public-ledger link. Payments happen outside the site at first (bank transfer); the Desk records them.
- **People & applications (33)**: tabs (Applications, Editors, Patrons) and counts by rung; applicant list with referee status; detail with position, ORCID, training, referee note, sample rendering and note; decisions **Seat as editor / Invite as general editor / Ask for more / Not now**; "Send invitation and contributor agreement" goes to the editorial board for sign-off first.
- **Texts & corpus** = the corpus planner (board 11). **Reading rooms** and **Settings** are not drawn: keep them plain.

### 6.8 Print (boards 18–22)

For the Phase 4 print pipeline: a 6×9 in hardback with jacket; the series cloth colours by collection; series page and title page; facing-page Devanāgarī / English spreads with notes and an apparatus of readings kept on record; a contributors' page naming everyone with an adopted reading; a colophon that sends readers back to the living text. Generate print PDFs from the same database (Paged.js or a LaTeX/reledmac route; propose one). Never retype.

---

## 7. Data the design needs beyond BRIEF.md

Add these to the brief's schema (Claude Code to refine):

- `texts`: `english_title` (e.g. "The Heart of Recognition"), `devanagari_title`, `door_level` (`open_door | some_sanskrit | deep_water`), `place` (e.g. "Kashmir"), `featured` (for "On the table this season"), `cover_style` overrides if any.
- `collections`: `cloth_colour`, `number`.
- `releases`: `is_edition` (whole number), `external_review` (reviewer, sent, due, report received), `doi`, `isbn`, `print_status`, `tei_url`, `text_url`, `pdf_url`.
- `renderings`: status names `in_text | on_record | under_review | declined` ("on_record" replaces "apparatus").
- `people`: `initials`, `initials_colour`; `ladder_rung` derived from points and roles.
- `points` and `edition_funds`, `fund_entries` (source, amount, date), `payouts` (release, person, points, amount, paid_at): Phase 3.
- `activity` (for "At the table this week" and the home feed), generated from decisions, releases and new editors.
- `settings`: licence name and link, verse of the week.

**What the mockups show that isn't true yet.** The boards show a future moment (Pratyabhijñāhṛdaya live at v1.2 with Edition 1.0 in print, contributors, a $5,580 fund). **At launch the Pratyabhijñāhṛdaya is v0.1 (editors' draft)** with Jake as the only editor, no print edition, no fund and no reading room. Every component must have a sensible state for that: no "Hold it" link without a book, no initials row with one person and three fake ones, no fund panel at $0 unless Jake wants it.

---

## 8. Build phases (updated)

The brief's phases stand, with these design changes.

### Phase 1: read the first text (MVP)

- Project setup, database, auth, roles, admin seed (Jake as admin and general editor), the tokens and base components from §5.
- Seed collections and texts from the corpus list (brief §10).
- Import the **Pratyabhijñāhṛdaya** as **v0.1** (brief §9 import rules unchanged).
- Pages: **Home (6.1)**, **the shelf and collection pages (6.2)**, **text page (6.3)**, **the reader (6.4)** in all three layouts without the member strip (or with its soft upsell), **revision history** (single version), **About / colophon**, and simple holding pages for Reading rooms, Editions and The editors' table that say what's coming and take an email address (Kit).
- **Done when**: Jake can open the home page, go to the shelf, open The Heart of Recognition, read all 20 sūtras with commentary in Facing, Stacked and English-only layouts, jump between sūtras, copy a citation, and it all works and looks right on a phone and a laptop.

### Phase 2: the editors' table

Ask-for-a-seat application and referee email; Offer a reading; Desk home, review queue and people (29, 30, 33); releases v0.1 → v1.0 with changelog, compare and credits; the editors' table page (28); corpus planner; PDF and BibTeX exports, then TEI.

### Phase 3: members and money

Stripe memberships and the member strip in the reader; word-by-word and lexicon; renderings on record, search, private notes; reading rooms; adopt a text; institutions; **edition funds, points and payout preview (32)**; Kit integration.

### Phase 4: Editions and breadth

Release builder through to print (31) and the Tarka Editions PDF and jacket templates (18–22); DOI deposits; the next launch texts; recruiting general editors.

---

## 9. Open decisions (ask Jake; don't guess)

From the brief, still open:

1. **Licence** for the translations (CC BY-SA 4.0 proposed). If open, nothing in the *text* is paywalled.
2. **Who can see drafts**: all approved editors, or only those approved for that text?
3. **Partial texts**: can one chapter of a long work be released as a version?
4. **Entity and payments**: Visarga as a programme of the Tarka nonprofit with EP as service provider (the business plan's recommendation), or an EP product. This decides the Stripe account. Default: Stripe test mode, account configurable.
5. **Prices** (placeholders): Member $8/month or $80/year, reduced $4/month; institutions $750 / $1,500 / $3,000 a year; reading-room seats $200; hardback ~$39.
6. **Domain**: not yet chosen or bought.
7. **Source edition** for the Pratyabhijñāhṛdaya.

New with the edition style:

8. **Home-page "presses" timeline**: Jake to approve the list, the wording and the disclaimer before it goes live.
9. **Fund and points rates** (30% editors' pool, 50/50 split, 1 point per reading or note, $1,000 signing honorarium) are proposals to check with an accountant and lawyer. Build them as settings, not constants, and don't show public ledgers until Jake says so.
10. **Door levels** for each text: Jake to set them (the mockups show Pratyabhijñāhṛdaya = Open door, ĪPK = Some Sanskrit, ĪPVV = Deep water).
11. **English titles** for texts ("The Heart of Recognition", "Verses on the Recognition of the Lord"): Jake to confirm each.

---

## 10. Where things stand today (1 December 2026)

- **GitHub**: `embodiedphilosophy/visarga`, branch `main`. Contents: `BRIEF.md`, and now `HANDOFF.md` and `design/`. No application code yet.
- **Vercel**: project `visarga` in the Embodied Philosophy team, linked to the repo. Its one production deployment (from the `Create BRIEF.md` commit) is "Ready" but serves nothing, because there's no site in the repo. **Vercel Authentication (SSO protection) is on for all deployments except custom domains**, so anyone not signed in to the team gets a login screen at `visarga.vercel.app`. Leave it on while building; turn it off, or add the custom domain, when Jake wants the public to see it. Framework preset is unset: set it to Next.js once the app exists.
- **Design canvas** (private to Jake): "Tarka Translations — Open Editorial System" in his Claude artifacts. Everything you need from it is in `design/`.
- **Related documents** (Jake's, private): "Visarga — Business Plan" (27 Oct 2026); "Tarka Translations — Corpus List" (25 Oct 2026; ask for a CSV); "Pratyabhijñāhṛdaya - July 18th Translation" (Google Doc, brief §9).

---

## 11. Cautions

Brief §11 applies in full: never invent Sanskrit, translations, notes, contributors or numbers; releases are immutable; credit everything; keep editorial logic behind an API; Jake doesn't apply patch files.

Also:

- **Mockup copy is draft copy.** Use it, but anything that states a fact about the world (the presses timeline, "≈160 texts", "100,000+") needs Jake's check before launch.
- **Don't reproduce other publishers' marks.** The presses timeline is text only: no logos or cover images from those series.
- **Gold is never text on paper.**
- **Every number on a public page comes from the database or settings.** No hard-coded counts.
