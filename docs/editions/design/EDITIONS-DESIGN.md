# Visarga Editions — design for code

*The screen design for **Visarga Editions**: the Manuscript Finder, the Edition Workbench and the School of Editing. It is a separate app on a Visarga subdomain (for example `editions.visarga.online`), sharing the brand, header and login with the translation site. Eleven mockups come with it, in `mockups/`. They are boards 72–82 on the design canvas.*

**Read with:**
- the **Visarga Editions: Product Spec**, which defines scope, the data model, the source tiers, licensing and the roadmap. Where this file and the spec differ on *what* to build, the spec wins; this file decides *how it looks and behaves*.
- **Creating Critical Editions: Course Curriculum**;
- **Visarga Editions: Design Brief**;
- the **repository registry Sheet**.

Jake will attach or link them.

---

## 0. How to use this (for Jake)

1. Unzip `visarga-editions.zip`.
2. Decide where it lives. Visarga Editions is a **separate app**, so Claude Code may suggest a new repo (for example `visarga-editions`) that shares login with `visarga`. Either way, Claude Code does the git steps.
3. Open Claude Code, drag the unzipped folder in, attach or link the product spec, curriculum and registry Sheet, and paste:

> I've attached visarga-editions, the screen design for Visarga Editions (Manuscript Finder, Edition Workbench, School of Editing), together with its product spec, course curriculum and repository registry. First, recommend whether this should be a new repo or live inside `visarga`, given that it's a separate app on its own subdomain with a shared login. Then set that up and copy the folder to `docs/design/` on a new branch with a pull request (you do all the git steps). Read `EDITIONS-DESIGN.md`, the mockups and the spec. Reply with (a) a build plan for **Phase 1 (Finder MVP)** only, (b) the schema, (c) how shared login with visarga.online will work, and (d) anything in the design you'd change. Wait for my OK before building.

---

## 1. Shared frame

- **Header (all screens):**
  - the Visarga logo;
  - a **Translations | Editions** switch, a segmented control (Editions active on paper; Translations links to visarga.online);
  - the nav **FINDER · WORKBENCH · SCHOOL** (active item with a 2px gold underline);
  - Help;
  - the account avatar.

  It shares the same account as visarga.online.
- **Tokens:** the Visarga edition style (`design/tokens.css` in `visarga`).

  | Token | Hex | Use |
  |---|---|---|
  | Paper | `#F6F3EC` | page ground |
  | Panel | `#EDE8DD` | panels |
  | Card | `#FBF9F4` | cards |
  | Rule | `#D9D4C7` | rules |
  | Indigo | `#2E3F7F` | actions |
  | Indigo dark | `#1F2C5C` | header and dark panels |
  | Madder | `#9C3B22` | eyebrows and **variants** |
  | Gold | `#D9A441` | **selected reading**, accepted groups |
  | Indigo tint | `#DCE2F4` | "Images online" badge |

- **Type:**
  - Newsreader for headings, **IAST Sanskrit**, shelfmarks and the apparatus.
  - IBM Plex Sans for all interface.
  - Noto Serif Devanagari for Devanāgarī, sized level with the Latin.
  - Every diacritic (ṛ ṝ ḷ ṃ ḥ ṅ ñ ṭ ḍ ṇ ś ṣ) must render. Each user can switch the script shown (IAST / Devanāgarī).
- **Imagery:** none except manuscript images, which are shown through the holding library's IIIF manifest and never re-hosted. In the mockups, leaves are drawn as placeholders.
- **Tags** (square, capitals, 10px Plex 600):

  | Tag | Style | Meaning |
  |---|---|---|
  | Images online | indigo tint | the library shows images |
  | AI · check | rust, dashed | machine-proposed, not yet confirmed |
  | Confirmed / Reviewed | pine | a person has checked it |
  | Members | gold | a member feature |
  | sample | dashed grey | placeholder data, mockups only |

- **Two density modes:** the Finder is airy (centred, generous whitespace). The Workbench is a working density: data tables, pinned columns, side panels.
- **Accessibility:** WCAG AA contrast on paper. Variants carry an **underline as well as colour**. There is full keyboard control in the Workbench (move between loci and witnesses, choose a reading, accept a line). Focus is visible.

## 2. Manuscript Finder (Phase 1)

**72 · Finder home.**
- A centred eyebrow, the headline "Find every manuscript of a Sanskrit work.", and one large search box (2px indigo border, Search button attached).
- Under it: "IAST, Devanāgarī, Harvard-Kyoto or plain spelling · matched to Pandit work IDs and known alternative titles", then example chips (Spandakārikā, स्पन्दनिर्णय, spanda nirnaya…).
- Four counts: works, witnesses, repositories, with images online. They are live from the database, with a link to the list of repositories indexed.
- Three short columns: Find / Edit / Learn.

**73 · Search results.**
- The search bar shows the **work it matched** and the spellings also searched.
- **Left filters:** script, material, images online, repository (counts beside each), date range.
- **Work card:** the Pandit ID, preferred title with its commentary, author, genre, and a count of witnesses, repositories and images. Buttons: Work record, **Save n to a project**.
- **Witness table:** siglum slot (empty in the Finder; sigla belong to projects), repository, shelfmark (Newsreader), script, material, date, folios, Images online badge, and a select box.
- Under it, **"Also matched"**: related works on the same root text (for example Spandasandoha, Spandapradīpikā).

**74 · Witness record.**
- **Left:** a dark IIIF viewer (fol. n of N, zoom, page turn, full screen, thumbnail strip), with the library's rights statement under it.
- **Right:**
  - catalogue facts (work, repository, shelfmark, script, material, date, folios, size);
  - **Source**: the catalogue and page, with a link;
  - a **Provenance note** box in pale gold, *only when needed*, for example for disputed Srinagar scans;
  - Cite this record.
- Actions: Report a correction, **Add to project ▾**.
- Facts are recorded with a citation to their source; long catalogue descriptions are not copied.

**75 · Mobile (required for 72–74).**
- **Home:** the stacked search box and a 2×2 grid of counts.
- **Results:** witness **cards** (repository, Images badge, shelfmark, script · material · date · folios), with filters in a bottom sheet.
- **Record:** the **image first**, then facts, source and rights, and a full-width Add to project.
- Side gutter of 16px, no horizontal scroll.

## 3. Edition Workbench (Phase 2; AI parts Phase 3)

**On every Workbench screen:**
- a breadcrumb and project title;
- a **step bar**: Witnesses · Transcribe · Collate · Stemma · Readings · Apparatus. Done steps show ✓ in pine, the current one is filled indigo-dark, and later steps are grey. At its right end, **"? Lesson for this step"** opens the matching module as a side panel.

**76 · Project overview.**
- A witness table: **siglum** (Newsreader, indigo; editable and draggable), witness and shelfmark, script · material, images, transcription status (None / AI draft · n lines to check / Reviewed / From e-text), next step, Open.
- **Right:**
  - "Before you can collate", with a progress bar and what's missing;
  - **Settings** (orthographic filters, apparatus form, script shown);
  - a dark **School** card for the current step's lesson.

**77 · Transcription.**
- A **two-column split**: the image on the left in the dark viewer, the diplomatic transcription on the right.
- **Line-synced:** the selected line is outlined in the text and highlighted on the leaf, and both sides scroll together.
- The toolbar has Gap, Correction (ac/pc), Marginal addition, Unclear, Line break and Damage, which make TEI.
- Each line has a number, the text in Newsreader, and a state:
  - **Confirmed** (pine);
  - **AI · check** (rust dashed, plus a pale tint and a dashed left rule on the row) with an Accept link.
- Actions: Accept all checked lines, **Mark as reviewed**.
- It is **diplomatic**: the scribe's spellings are kept. The record stores the reviewer of each line.
- AI transcription is a **Members** feature.

**78 · Collation.**
- **Controls:** a "Hide orthographic variants | Show all" toggle, the counts, and the locus navigation (‹ previous · next ›).
- **Grid:**
  - the columns are tokens labelled by pāda (1a, 1b…);
  - the first row is **EDITED**, in indigo tint, with the current locus in gold;
  - then one row per witness.
  - **Sigla column and edited row are pinned.** It must stay readable at 10–20 witnesses: row height 40px, horizontal scroll inside the card only.
  - Cells that agree with the edited text are ink-soft. **Substantive variants** are madder with an underline. **Orthographic variants** that are filtered show grey italic.
- **Right, the reading picker for the locus:**
  - each reading with its sigla, the chosen one gold;
  - a note field;
  - a stemma hint ("N₁ alone, not supported by its group. Why?", **Members**);
  - **Choose <reading>**.
- Collation runs on **Saktumiva 2.0** as a separate service and is rebuilt when a transcription changes.

**79 · Stemma.**
- An SVG tree: archetype ω, groups as circles, witnesses as sigla. The three states are:
  - **accepted by you**: gold fill and rule;
  - **proposed, not confirmed**: dashed rust;
  - **relation not settled**: dashed line.
- **Right:** for each group, its **shared errors** (locus, reading, sigla) and a short "Why these count" explanation. The AI explanation is a **Members** feature that *explains, never decides*.
- Actions: Redraw by hand, **Accept**.
- Link to Module 6.

**80 · Apparatus.**
- A white **page preview**: eyebrow, verse centred in Newsreader, rule, apparatus in edition style, then the sigla list.
- **Form** toggle, positive or negative. The other form is previewed beside it.
- **Conventions** (lemma ] variants sigla; ac/pc, om., add., conj., em.; orthographic variants in the introduction) with "edit house style".
- **Checks before export:** every locus has a reading, every siglum is listed, and empty reading notes are flagged in madder.
- **Export:**
  - TEI XML (free);
  - **Web edition** and **LaTeX (reledmac)** in Visarga house style (Members).

## 4. School of Editing (Phase 3)

**81 · Course module.**
- **Left rail:** progress (n of 10 and a bar) and the ten modules: done ✓ pine, current filled indigo, later outlined, Module 1 tagged Free.
- **Main:**
  - the module number, title and one-line aim;
  - a **video** (16:9, captions) and the lesson text in Newsreader;
  - **Worked example** card (from the teaching corpus, *to be confirmed against the source*);
  - dark **Exercise** card with **Start exercise**, which opens a practice project in the Workbench with known answers.
- **Feedback:** transcription and collation are checked automatically. Judgement exercises are marked against a rubric. The same lesson also opens as the step bar's help panel.

**82 · Membership and pricing.**
- The headline "The finder and the edition tools are free."
- Three cards: Free ($0), **Member** (dark, gold Join, price `[open]`, bundling with translations `[open]`), and The course (try Module 1 free).
- The free-versus-member table from the spec, and the GPL-2.0 note for Saktumiva and upama changes.
- Membership is checked on the server (`canAccess`), as on visarga.online.

## 5. AI: always marked, and capped

The spec's AI features (handwriting transcription, catalogue extraction, stemma explanations, the tutor) are the only parts of Visarga that call a model at run time. Build them so that:

1. **Every AI output is visibly marked** until a person confirms it: the AI · check tag, dashed rust, a tint. It never prints a reading in the edited text and never invents a witness, shelfmark or reading.
2. **Members only**, with a **monthly allowance per member** (for example *n* folios of AI transcription a month), shown in the account. When the allowance runs out, the button explains why and the manual path still works.
3. **Run where cheap:** catalogue extraction (Phase 4) runs as a **batch job** from an admin screen with a spending cap, never per user. Cache AI transcriptions per witness and folio, so a second user who adds the same witness gets the existing draft to review.
4. **Log usage and cost** in an admin view, so the cost stays visible as members grow.

## 6. States to build

- **Finder:** no match (suggest spellings and related works); a work with no images online; a record with a provenance warning; a Tier 4 (closed) source, linked out only, with existence recorded.
- **Workbench:** a witness with no images (transcribe from a copy or upload); an AI draft partly checked; collation out of date after a transcription change ("Re-run collation"); a locus with no reading chosen; export blocked by checks.
- **School:** a locked module for non-members (show the aim and the worked example's title, then Join); a completed module; the certificate on passing the final project.
- **Free-plan limit:** a fourth project prompts membership, and existing projects stay open.

## 7. Placeholders and open decisions

- **Placeholders**, all marked "sample" in the mockups: every shelfmark, date and folio count; the variants in 1.1 and the shared errors behind group α; whether K derives from O; the counts on Finder home; the course's worked-example pages.
- **The verse** is real: *yasyonmeṣanimeṣābhyāṃ jagataḥ pralayodayau | taṃ śakticakravibhavaprabhavaṃ śaṅkaraṃ stumaḥ ||*
- **Open, from the spec:**
  - the exact domain;
  - the membership price and whether it bundles Visarga translations;
  - approaching Charles Li (Saktumiva) and SAMHiTA as partners;
  - the 5–10 demo works;
  - DOIs at launch or later;
  - who checks AI-extracted catalogue records.
- **Added by design:**
  - the AI allowance per member;
  - whether the **Translations | Editions** switch remembers the last side used.
