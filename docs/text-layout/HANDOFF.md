# Visarga: the standard text layout

A handoff for design, to be brought back to code. It describes the one layout every text on Visarga should
use, from the way a translation is written to the way a page reads. Four texts are live and each has grown
its own layout. This document names what they share, what differs, and what design is asked to decide.
Once the layout is agreed, every text, current and future, is held to it.

Status: **proposed, for design review.** Nothing here is final until design returns with the layout.

Read first, in this order of authority: `docs/launch-2026-12/HANDOFF.md` (launch rules, wins on any
conflict), then `design/` (edition-style tokens and mockups), then this file.

---

## 1. What is being decided

1. **One anatomy** for a text and for each unit of a text (the same slots, in the same order, everywhere).
2. **One reader layout** that renders that anatomy, whatever the text (a sūtra, a kārikā, a gāthā, a section).
3. **One authoring layout** (the manuscript a translator writes) that maps one-to-one onto the reader, so a
   translation can be imported and checked mechanically.
4. **One set of keys, citations and API shapes** so a person, an agent and a printed book all point at the
   same thing in the same way.

The reason: a text should not need new design or new code each time. A new text arrives as data, fits the
layout, and looks like the rest of the library. Translators work to one template. Readers learn one page.

---

## 2. The anatomy

```
Text
├─ Front matter          title page · about this edition · introduction · abbreviations · how it is arranged
├─ Divisions (optional)  movements · parts · niḥṣyandas: a heading, a short description, sometimes a root verse
│   └─ Segments          the unit: a sūtra, kārikā, gāthā or section
└─ Back matter           closing verses · colophon · glossary · catena of loci · notes on this printing
```

Each text names its own unit, but the layout does not change:

| Text | Unit | Divisions | Segment keys |
|---|---|---|---|
| The Heart of Recognition | sūtra | 5 movements | `opening`, `1` to `20` |
| The Rasa-sūtra with the Abhinavabhāratī | section | 7 parts | `introduction`, `1` to `60` |
| Mahārthamañjarī with the Parimala | gāthā | none | `opening`, `1` to `71`, `closing` |
| Spandakārikā with the Nirṇaya | kārikā | 3 niḥṣyandas | `opening`, `1.1` to `3.19`, `epilogue` |

**Proposal:** one key scheme, `front/<slug>`, `<n>` or `<division>.<n>`, `back/<slug>`, used in URLs, the API,
citations and the contents list. Design is asked to confirm it reads well in the address bar.

---

## 3. The slots of a segment

Every segment page is the same stack of slots, in this fixed order. A slot that has nothing is omitted, never
shown empty, except where a members' item shows its open preview (section 3.2).

### 3.1 Open to everyone

| # | Slot | What it holds | Notes |
|---|---|---|---|
| 1 | **Reference line** | unit label, number, division, printed pages in the source edition, version | e.g. "Sūtra 1 · First Movement · KSTS 3, pp. 6–7" |
| 2 | **Heading** | the segment's own title, where it has one | Rasa-sūtra sections have titles; sūtras do not |
| 3 | **Source text** | Devanāgarī, then IAST divided into pāda | Devanāgarī is generated and flagged "unproofed" until checked. IAST is authoritative |
| 4 | **Translation (rendering)** | the Visarga translation of the segment's root text | The largest type on the page. If there is no translation yet: "A Visarga translation is in preparation." |
| 5 | **Commentary** | the classical commentary, in translation | First two paragraphs open, the rest behind a "read on" control, still in the page. Nothing is gated here |
| 6 | **Commentary in Sanskrit** | the original commentary text | Collapsed by default. Gaps in the e-text show as […] |
| 7 | **Notes** | translator's notes | Marked as notes, set apart from the translation |
| 8 | **Apparatus** | variant readings with manuscript sigla; parallels (loci) | "All N readings" control. Sigla key beside it |
| 9 | **Division head** | shown above the first segment of a division | division title, description, and the root verse where the division has one (Bharata's text in the Rasa-sūtra) |

### 3.2 Members only, always with an open preview

Gating lives in one place in code (`canAccess(viewer, feature)`); the server sends only the preview to anyone
who is not a member. Never a blank lock; never hidden with styling alone.

| Slot | Feature key | Open preview |
|---|---|---|
| **Word by word** | `study:word-by-word` | first two rows of the table |
| **Why this rendering** | `study:rendering-reasons` | first line |
| **Editorial reading** | `study:editorial-reading` | first 230 characters, ending "[…]" |
| Study guides, lexicon, compare, notebook | later | to be designed |

After the three panels: the **join band** ("Read the full study of …", Join and Reduced rate).
Where a text has no study material yet, the panels say "In preparation. Members will find it here as it
arrives." Design is asked to confirm that this reads as honest and not as a missing feature.

### 3.3 The page frame

- **Top bar:** previous, current "n of N", next; version and "working draft"; "cite".
- **Sidebar:** contents (grouped by division, the current division open); the **cite box** (full citation,
  permanent link, copy button); **sources and licences**; the free weekly-verse sign-up.
- **Mobile (under 900 px):** the sidebar moves below the text; contents become a button. 16 px side gutter,
  no horizontal scroll.

---

## 4. How the four live texts differ today

Where a text lacks a slot it is because the material does not exist yet, not because the layout allows it.

| Slot | Heart | Rasa-sūtra | Mahārthamañjarī | Spandakārikā |
|---|---|---|---|---|
| Source text | yes | yes | IAST only | IAST only |
| Translation | yes (v0.1) | yes (v0.1) | no | no |
| Commentary (English) | yes | no, the text is Abhinavagupta's own, rendered as the translation | no | no |
| Commentary (Sanskrit) | collapsed | no | yes, shown in full | yes, shown in full |
| Notes | no | yes, 53 | no | no |
| Variants | yes | no | no | no (53 notes held in data, not yet shown) |
| Division head | movements, not shown | parts, with root verse | none | niḥṣyandas, with overview |
| Members' panels | word by word (sūtra 1), editorial reading | placeholders | none | none |
| Contents | flat list | grouped by part | flat list | grouped by niḥṣyanda |

Inconsistencies design should resolve:

1. Sanskrit-only texts show the Sanskrit commentary as the main body, which breaks the "translation is the
   largest thing on the page" rule. What leads a page that has no translation?
2. The Heart's commentary is open in English; for Sanskrit-only texts it is open in Sanskrit. Is that one
   slot or two?
3. Contents are flat in two texts and grouped in two. One pattern is needed.
4. Variants appear on one text and sit unused in data on another.
5. Heart division heads (the five movements) are not shown; the Rasa-sūtra's are prominent.
6. Citation wording differs slightly by text.

---

## 5. The authoring layout (what a translator writes)

A translation arrives as **one Markdown file per text**. It is imported by a program that checks every
paragraph against the source, so the layout must be followed exactly. Anything outside it is reported, not
guessed.

```markdown
# <Title> — Edition <x> manuscript

# Front matter
## Title page
## Copyright page
## About this edition
## Preface
## How this edition is arranged
### Abbreviations

# Part One · The <Units>
## <Division title> (<Units> n–m)            ← one per division; one line of description under it
### <Unit> 1                                  ← one per segment, in order, numbered as the source numbers them

**Transliteration:** <IAST, divided into pāda with " / ">

**Rendering:** <the translation of the root text>

**Reading:**                                  ← members only. May be absent.

<editorial reading, one or more paragraphs>

**Loci:** <parallel passages, in running text>

**Commentary:**                               ← translation of the classical commentary

<paragraphs. A quoted verse is a paragraph that begins "[verse]".>

# After the text
## Closing
## <Catena, appendix …>

# Reference
## Glossary
## Notes on this printing

# Corrections to the Sanskrit text (Part Two)
```

Rules the importer relies on:

- One `### <Unit> n` per segment, numbered as the source numbers it. Divisions are `##`.
- Field labels are bold and end in a colon: `Transliteration`, `Rendering`, `Reading`, `Loci`, `Commentary`,
  `Notes`. A field is absent, not blank, when there is nothing to say.
- Italics mark Sanskrit words and emphasis. No other inline markup.
- No names of people or organisations in the translation text that would appear on the public site.
- Sanskrit is **not** typed by the translator. It comes from the edition (an e-text, checked against a scan).
  The translator supplies only the divided transliteration, as a cross-check.
- The translator's own words stay as written. If the importer finds something it cannot place, it says so.

`content/source/manuscript.md` (the Heart) is the working example of this layout.

---

## 6. Citations, versions, licences

- **Citation:** *The Visarga editors, trans., <Title>, <version>, <unit> <key>. Visarga, <year>. <permanent link>.*
  Same pattern for every text. A citation names the version read.
- **Versions** are dated and numbered; a published release is immutable (enforced in the database).
  The label shown today is `v0.1` ("working draft"). Whether launch is v0.9 or v1.0 is undecided.
- **Licences, shown per text and per slot:** the Visarga translation, notes and introduction are CC BY-SA 4.0,
  credited to the editors. The Sanskrit is credited to its source and carries that source's licence (the
  Muktabodha e-texts are CC BY-NC 4.0 and **not cleared for commercial use**, so they cannot go into anything
  sold). Design should leave room for two licence lines on a page.

---

## 7. What the code already enforces (design may rely on it)

- Tokens: `design/tokens.css` (paper, ink, indigo, rust, gold; Newsreader, IBM Plex Sans, Noto Serif
  Devanagari). Gold is never text on paper.
- Everything in the text is open; members pay for the study layer; every members' item has an open preview.
- Public read-only JSON, Markdown, `/llms.txt` and an MCP server return exactly what an anonymous reader sees
  and never the members' layer. A layout change must keep every slot addressable by key.
- Independence rule: the built site never names the people or organisation behind it (a build scan checks).
- Reader pages for members are rendered per request; for everyone else they are static.

---

## 8. Questions for design

1. The segment page: confirm the slot order in section 3, or reorder it. What is the visual hierarchy between
   source, translation and commentary on desktop and on a phone?
2. A text with no translation yet: what leads the page, and how does "in preparation" look so it feels
   intentional?
3. Division heads: one treatment for a plain heading, a heading with a description, and a heading with a root
   verse.
4. Contents: one pattern for a flat list and a grouped one (open division, scroll position, a phone drawer).
5. Apparatus: how do variants, parallels and translator's notes sit together without crowding the page?
6. Members' panels with nothing behind them yet: tone and look.
7. Front and back matter pages (introduction, glossary, notes on this printing, colophon): do they use the
   same reader shell or a plainer one?
8. A **side-by-side mode** for source and translation (the facing-page spread in the book mockups): is it part
   of this layout, and is it a members' feature?
9. Print: the edition-style book pages already exist as mockups. Does the web layout map onto them, so one
   structure feeds both?

---

## 9. What returns to code

Design returns, for the segment page and the front/back matter pages: desktop and phone layouts, the states
(translation present, translation absent, members' panels open and closed, gap in the source), spacing and
type sizes against the tokens, and the answers to section 8.

Code then:

1. builds one reader component driven by the anatomy, replacing the four per-text readers;
2. moves every live text onto the common keys and citation pattern;
3. writes the translator template as a downloadable file and a check that rejects a manuscript that does not
   follow it;
4. adds a **conformance check** to the build, so a text that does not fit fails visibly.

### A text meets the standard when

- [ ] its segment keys follow section 2
- [ ] every segment renders the same slots in the same order
- [ ] a missing slot is omitted or shows its honest "in preparation" line
- [ ] its manuscript follows section 5 and imports with every paragraph matched to the source
- [ ] its citation follows section 6, and its licences are shown per slot
- [ ] the open and members' content come from the one `canAccess` check, with previews
- [ ] its Sanskrit is credited to its edition, with the licence and "not cleared for commercial use" where it applies
- [ ] it is readable on a phone with a 16 px gutter and no horizontal scroll
- [ ] the public API, Markdown, `/llms.txt` and MCP return the same open content
- [ ] the build's name scan passes

---

## 10. Open decisions that affect the layout

- The English licence: the Heart manuscript says "All rights reserved"; the site standard is CC BY-SA 4.0.
- v0.9 or v1.0 as the launch version label.
- Whether the Devanāgarī is shown before it has been proofed, and how the "unproofed" flag looks.
- References inside translations to material the site does not have (a "Tasting Together" handout; "Catechism §§"
  in the Heart's parallels). Leave, mark, or remove?
- Whether the Sanskrit-only texts appear on the public shelf as "Live" or as "Sanskrit only".
