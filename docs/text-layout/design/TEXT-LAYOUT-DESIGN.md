# Visarga: the standard text layout — design's answer

*This is design's reply to "Visarga: the standard text layout" (the code handoff, 1 Dec 2026), and it goes back to code. Seven mockups come with it, in `mockups/`. They are boards 44–50 on the design canvas.*

**Status: agreed by design, pending Jake's sign-off on the items in section 6.**

> **Amendment, 7 December 2026 (Jake).** A text is now read a *page* at a time, not a segment at a time. A page is a part of the text (a chapter, a section, or a run of short sections; at most 40 units), and its segments run down the page in the slot order below, each with its own anchor, reference and citation. The apparatus, the study and the citation of each segment sit under a "Apparatus · Study · Cite" disclosure beneath it. Segment URLs still work and land on the segment inside its page. See `CLAUDE.md` ("Build budget") and `src/lib/parts.ts`.

Order of authority is unchanged: `docs/launch-2026-12/HANDOFF.md`, then `design/`, then the layout proposal as amended by this file.

---

## 0. How to use this (for Jake)

1. Unzip `visarga-text-layout.zip`.
2. Open Claude Code in the `visarga` repo, drag the unzipped folder into the chat, and paste:

> I've attached visarga-text-layout, design's answer to the standard text layout handoff. Copy it into the repo at `docs/text-layout/design/`, commit it on a new branch and open a pull request (you do all the git steps). Then read `TEXT-LAYOUT-DESIGN.md` and the mockups. Reply with your plan for section 9 of the layout handoff (the one reader component, the key migration, the translator template and the conformance check), and list anything here you disagree with. Wait for my OK before building.

---

## 1. The slot order (answers question 1)

The proposal's order is confirmed, with one change: **translator's notes move up**, beside the translation. That way they are read together with it, not after the commentary.

| # | Slot | Rule |
|---|---|---|
| 0 | Division head | Full form above the **first** segment of a division. Elsewhere, a one-line collapsed head ("Part 2 · Lollaṭa · show the root text"). |
| 1 | Reference line | `SŪTRA 1` (Plex 600, madder, tracked), then "· division · source pages · version" in `ink-soft`. |
| 2 | Heading | Only where the segment has its own title (Rasa-sūtra sections). It is an `h1` at 40px. |
| 3 | Source text | Devanāgarī, then IAST divided by pāda with " / ". The "unproofed" chip sits after the Devanāgarī until it has been checked. |
| 4 | Translation | The **largest type on the page**. If absent, the "in preparation" box goes in the same place (section 2). |
| 5 | Translator's notes | Desktop: in a 220px margin column beside the paragraph they belong to, with a superscript number in the text. Phone: under the paragraph, collapsed to "Note 1". |
| 6 | Commentary | **One slot with language tabs**: English · Sanskrit. It defaults to English where it exists, otherwise Sanskrit. The first two paragraphs are open, then "Read on · n more paragraphs, on this page". Nothing in this slot is gated. |
| 7 | Apparatus | **One box with tabs**: Variants · Parallels · Notes (the edition's notes) · Sigla. Tabs with nothing in them are hidden, and the box is hidden if every tab is empty. |
| 8 | Study | Three members' panels with previews, then the join band. If the text has no study material: **one** "in preparation" panel (section 2). |

Hierarchy on the page: translation > Devanāgarī > segment heading > commentary body > IAST. On a phone the order is the same and every size steps down (section 5).

## 2. A text with no translation yet (answers questions 2 and 6) — board 47

- The **Sanskrit leads**: Devanāgarī at full size, then IAST, exactly as on a translated page. Nothing moves up to fill the gap.
- The translation slot holds a **dashed madder box**: "Translation · in preparation", one sentence ("A Visarga translation of the Spandakārikā is in preparation. Until then, the Sanskrit and its commentary are here to read."), and a "Tell me when it's ready" button. The button adds the reader to a per-text waiting list, which reuses the `waitlists` table with a `text:<slug>` programme key.
- The commentary slot shows the **English tab greyed out ("in preparation")** and the Sanskrit tab active. That makes the Heart and the Sanskrit-only texts the **same slot** (question 2 and inconsistencies 1–2).
- **Members' panels with nothing behind them:** one card with the Members tag reading "Word by word, why each rendering, and an editorial reading are in preparation for this text. Members will find them here as they arrive." It links to a text whose study material is ready. Never show three empty panels.
- **Public shelf (open decision):** design recommends the label **"Sanskrit · translation in preparation"**, not "Live", so that nobody arrives expecting English.

## 3. Components

### Division head (question 3) — boards 44, 45, 48

This is one component with three weights:

1. **Heading only:** a 3px indigo top rule, an eyebrow ("Second niḥṣyanda · 2.1–2.7"), and the title (Newsreader 500, 32px).
2. **+ description:** the same, plus one italic line in `ink-soft`, 18px.
3. **+ root verse:** an `indigo-dark` panel with halftone. It holds the eyebrow in gold, the title, the description, then "ROOT TEXT · BHARATA" with the Devanāgarī, IAST and translation in light ink.

The Heart's five movements now show, using weight 2 (inconsistency 5). The **movement titles in the mockups are placeholders**; take them from the data.

### Contents (question 4) — boards 45, 46

- **Always grouped.** A text without divisions has **one unnamed group** (inconsistency 3).
- Each group row reads "First movement · 1–4", with ± on the right. The current division is open and the rest are closed.
- Front matter sits above the groups as plain rows. Back matter is the last group, "After the text".
- Desktop: the contents sit in the sticky sidebar, scrolled so the current item is visible.
- Phone: a **"☰ Contents" button** in the location bar opens a **bottom sheet** at about 85% height, opened at the current division.

### Apparatus (question 5) — boards 45, 47, 48

- One `paper` box with tabs, placed after the commentary. The first tab is the first one that has content.
- The variants tab shows the first three entries inline, then "All n readings".
- The sigla key sits under the variants in Plex 12px.
- The Spandakārikā's 53 notes held in data appear here under **Notes** (inconsistency 4). The Heart's variants appear under **Variants**.

### Citation (inconsistency 6)

Every text uses one string: *The Visarga editors, trans., <Title>, <version>, <unit> <key>. Visarga, <year>. <permalink>.*

- A Sanskrit-only text uses **"ed."** in place of "trans." until it has a translation.
- The cite box has three actions: copy, BibTeX, and permanent link.

## 4. Other pages and modes

- **Front and back matter (question 7)** — board 50. These use the **same shell**: header, location bar ("‹ Sūtra 20 · After the text · Glossary · Colophon ›") and sidebar. The page itself is plainer: one prose column, `h1` at 46px, no source/translation stack and no study panels. The glossary has an alphabet jump row and two columns per entry: the term in indigo italic, then the definition. Keys follow the `front/<slug>` and `back/<slug>` scheme.
- **Facing mode (question 8)** — board 49. There is a toggle in the location bar: **Stacked | Facing**. Facing mode is **open to everyone**, because it lays out open content and is not a study tool.
  - It appears on desktop only, at 1200px and wider. Below that the toggle is hidden.
  - Sanskrit sits on the left and English on the right, aligned **row by row on paragraph keys** (`1`, `1.c1`, `1.c2` …), so it needs the importer's paragraph matching.
  - The sidebar folds into the contents button.
  - The apparatus and study panels follow at full width.
- **Print (question 9).** Yes: one structure feeds both. Facing mode *is* the book's facing-page spread (board 21), and the slots map onto the book like this:

  | Web | Book |
  |---|---|
  | Reference line | Running head |
  | Division head | Part-title page |
  | Translator's notes | Footnotes |
  | Apparatus | Apparatus at the foot of the page |
  | Back matter | Back matter |

  Members' slots never print.

## 5. Measurements (against `design/tokens.css`)

| Element | Desktop | Phone (<900px) |
|---|---|---|
| Page max width / padding | 1280 / 32 | — / 16 gutter |
| Main column / sidebar / gap | max 820 / 280–320 / 56 | one column; sidebar content moves below the text |
| Notes margin column | 220, gap 32 | under the paragraph, collapsed |
| Translation (Newsreader 400, lh 1.3) | 36 (30 when the segment has a heading) | 26 |
| Devanāgarī (Noto Serif Devanagari 500, indigo, lh 1.5) | 34 · 24 under a heading · 26 in a root verse | 26 |
| IAST (italic, ink-soft) | 21 | 17 |
| Segment heading `h1` | 40 | 30 |
| Division title / description | 32 / 18 italic | 24 / 15 |
| Commentary body (lh 1.7) | 20 | 18 |
| Reference line, labels (Plex) | 13 | 12 |
| Eyebrow (Plex 600, tracking 3px, madder) | 12 | 11 |
| Translator's notes | 15, lh 1.5, 2px madder left rule | 15 |
| Tabs (Plex 500) | 13, active tab 2px indigo underline | 12 |
| Vertical rhythm between slots | 26–34 | 18–22 |

Phone extras: a sticky bottom bar with "‹ previous · next ›", and the location bar reduced to "☰ Contents · Sūtra 1 of 20 · cite". Breakpoints: 900px (sidebar moves below) and 1200px (facing mode available).

## 6. For Jake to decide (layout handoff section 10)

1. **English licence.** The Heart manuscript says "All rights reserved", but the site standard is CC BY-SA 4.0. *Design assumes CC BY-SA 4.0* and shows two licence lines on every page (Sanskrit and English).
2. **Launch label, v0.9 or v1.0.** The mockups show v0.1, as the site does today.
3. **Showing unproofed Devanāgarī.** *Design recommends showing it*, with the small pale-gold "unproofed" chip shown in the mockups. The IAST stays authoritative.
4. **References to material the site doesn't have** (the "Tasting Together" handout, "Catechism §§"). *Recommend removing them* from the public text and keeping them in the manuscript as private notes.
5. **Shelf label for Sanskrit-only texts.** *Recommend* "Sanskrit · translation in preparation" (section 2).

## 7. Mockups

| File | Board | Shows |
|---|---|---|
| `44-anatomy` | 44 | the slot stack, the three division-head weights, the list of states |
| `45-segment-desktop` | 45 | Heart, sūtra 1: translation present, first segment of a division, members' previews, join band |
| `46-segment-phone` | 46 | the same on a phone, plus the contents bottom sheet |
| `47-no-translation` | 47 | Spandakārikā 1.1: Sanskrit leads, "in preparation" box, Sanskrit commentary tab, a gap in the source, a single study panel |
| `48-division-notes` | 48 | Rasa-sūtra §12: root-verse division head, segment heading, margin notes, no commentary slot |
| `49-facing-mode` | 49 | Sanskrit and English rows side by side |
| `50-front-back-matter` | 50 | the glossary in the plainer shell |

The `png/` folder holds full-page screenshots at 2× and `html/` holds standalone pages. Both are references; build from the tokens and don't copy the inline styles. Text in `[brackets]`, the Rasa-sūtra section titles, the Heart movement titles and the Spandakārikā page numbers are placeholders; take the real values from `content/`.
