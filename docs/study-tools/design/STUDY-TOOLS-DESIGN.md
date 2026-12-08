# Visarga: members' study tools — design for code

*Three members-only tools and one place to keep what they make:*

- **Make an anthology:** search every text for a theme and make one document with the Sanskrit, translation and citation of each passage.
- **Annotated bibliography:** collect sources, write a note on each, and export.
- **Research bibliography:** name a theme or a text and get a checked draft bibliography to review.
- **Your documents:** the members' list of everything they have made.

*Nine mockups come with it, in `mockups/`. They are boards 63–71 on the design canvas.*

**Decided:**
- All of it is for **members only**. Every text stays free to read.
- The names are "Make an anthology" / "anthology", "Annotated bibliography" and "Research bibliography", kept together under "Your documents".
- **No AI model runs on members' requests** (Part D). Everything is search, catalogue look-ups and templates, so costs don't grow with the number of members.

It builds on what already exists:
- the members' search;
- the standard text layout's segment keys and citation pattern;
- the `canAccess` gating rule;
- the edition-style tokens;
- the Playwright and paged.js PDF pipeline.

---

## 0. How to use this (for Jake)

1. Unzip `visarga-study-tools.zip`.
2. Open Claude Code in the `visarga` repo, drag the unzipped folder into the chat, and paste:

> I've attached visarga-study-tools, the design for three members-only study tools (anthologies, annotated bibliographies, research bibliographies) and the "Your documents" list. Copy it into the repo at `docs/study-tools/design/`, commit it on a new branch and open a pull request (you do all the git steps). Read `STUDY-TOOLS-DESIGN.md` and the mockups, then reply with (a) the build order you suggest, (b) the schema additions, (c) how you'd make the documents (PDF, Word, Markdown, BibTeX, RIS), and (d) anything you'd change, especially in Part D on costs. Wait for my OK before building.

---

# Part A · Make an anthology (boards 63–68)

### A1. What it does

It's three steps, shown as a step bar: **Find passages → Arrange → Make the document.**

It lives at **Study › Make an anthology** (`/study/anthology`), signed-in members only. Saved anthologies appear under **Study › Your anthologies**.

### A2. Find (board 63)

- **One search box** ("the guru"). Under it, the **word list** the search will use, shown as removable chips: *guru, ācārya, deśika, gurumukha, śrīguru, teacher*. There is also a struck-through suggestion the reader can add back (*master*) and "+ add a word".
  - Each Sanskrit word matches **every inflected form and every compound containing it** (*gurur, guroḥ, gurubhāratīm …*).
  - English words match the Visarga translation.
  - IAST, Devanāgarī and Harvard-Kyoto input all work, as they already do in search.
- **Where the word list comes from:** the lexicon (synonyms of the headword) and the **editors' theme index** (A5).
- **Mode toggle:**
  - **Words and their forms** (the default) is exact and explainable.
  - **Words + passages about the theme** adds passages that never use the word: editor-tagged ones and machine-matched ones. Machine-matched results carry a rust **MACHINE-MATCHED** tag, are **never pre-chosen**, and are marked as such in the document.
- **Each result** is one segment or one commentary paragraph, shown in the standard slot order but compact:
  - the reference line (text, key, and for commentary the paragraph number and any quoted source);
  - two tags: *kind* (Root text / Commentary / Quoted verse / Sanskrit only) and *why it matched* (Names / Discusses / Mentions the guru, or Machine-matched);
  - the Devanāgarī and IAST with the matched form highlighted (pale gold, gold underline);
  - the translation with the matching English highlighted;
  - the text and version, "Open in context" and "Show commentary".
- **A passage with no Visarga translation** is shown with the Sanskrit and one rust line: "No Visarga translation yet. The document will carry the Sanskrit with 'translation in preparation'." **Nothing is ever machine-translated.**
- **Left filters:**
  - kind of passage (root, commentary, quoted verse, translated only);
  - texts, with counts;
  - order: by text in shelf order (default), by closeness of match, or by date of the text.
- **Right, sticky:** "Your anthology". It shows the count, a list of the chosen passages and **Arrange and make the document →**.
  - The anthology is saved to the account under the search's name as the reader goes, so they can come back and add to it.
- How relevance is decided:

  | Label | Meaning |
  |---|---|
  | Names | The word is the subject or a predicate of the passage. |
  | Discusses | The passage is tagged with the theme, or the word appears two or more times. |
  | Mentions | The word appears once, for example inside a compound. |
  | Machine-matched | Found by semantic search only. |

  The exact rule is code's call; keep the four labels.

### A3. Arrange (board 64)

- **Title** (defaults to the search) and an optional **line of introduction**.
- **Passages grouped by text** under editable headings. Readers can drag to reorder, add their own headings, add **a note under any passage**, and remove passages.
- **What each passage shows:**

  | Option | Default |
  |---|---|
  | Devanāgarī | ✓ |
  | IAST | ✓ |
  | Visarga translation | ✓ |
  | Translator's notes | ✓ |
  | Commentary on each passage (first paragraph) | off |
  | Context: the verse before and after | off |
  | **Word by word** (members) | off |

- **Citations:** Visarga style (default), Chicago or MLA, plus two options, both on by default:
  - "Cite the exact version of each text";
  - "Add a BibTeX list at the end".
- **Format:**
  - PDF (default), Word, Markdown, or **Facing-pages PDF** (Sanskrit left, English right, reusing facing mode).
  - Page size: A4, US Letter or 6 × 9 in.
- A live thumbnail of the first page, the page count, and the **Make the document** button (gold).

### A4. The document (board 65)

These rules apply to every format:

1. **Title page:** the eyebrow "VISARGA · AN ANTHOLOGY OF PASSAGES", the title, the introduction, contents with page numbers, and one line recording the search (words, mode, "4 of 31 passages chosen").
2. **Passages,** grouped under text headings. Each one has:
   - the reference line in Plex capitals (madder);
   - the Devanāgarī, then the IAST in italic, then the translation (or the italic rust "A Visarga translation is in preparation.");
   - the reader's own note with a 2px madder rule;
   - **the full citation** under each passage, with its permanent link to that version.
3. **Sources, versions and licences:** a table with text, version, where the Sanskrit comes from, and the licences. Below it is a fixed paragraph:
   - "Some Sanskrit here is licensed for non-commercial use only and is not cleared for anything sold";
   - the CC BY-SA line for the translations;
   - unproofed Devanāgarī stays marked;
   - **"Passages were found by word search and chosen by the reader; none was machine-translated."** If any machine-matched passage was chosen, the sentence becomes "… some were found by machine matching and are marked."
4. **BibTeX page** when chosen.
5. **Running foot:** "<Title> · compiled on Visarga, <date>" and the page number. There are no names of editors or of the organisation, per the independence rule.
6. Type: Newsreader for text, Noto Serif Devanagari for the Sanskrit and IAST, and Plex for labels and citations, all using the site tokens.

**Versions:** an anthology stores the **segment keys and version** of each passage. When a text gets a new version, "Your anthologies" offers **Remake with the latest versions**. The old document stays citable because it cites the old version.

### A5. Other states (board 66)

- **Not a member** (signed out, or a free account). `/study/anthology` shows an explanation page instead of the tool:
  - one line saying what it does;
  - "Making anthologies is for members";
  - a faded sample anthology ("the guru");
  - Join, Reduced rate and Sign in.

  There is no search box, no results and no word list. The texts themselves stay free everywhere else.
- **Machine-matched passage.** It has a rust tag, is never pre-chosen, and is marked in the document.
- **Nothing found.** The page says "No passages use these words yet.", suggests related words from the lexicon, and offers the "about the theme" mode.
- **The theme index (Desk, editors).** A short controlled list of themes (guru, grace, recognition, the five acts, māyā…). Each theme has its word list and the passages tagged with it.
  - A tagged passage is found by its theme even without the word, and is **not** marked machine-matched, because a person chose it.
  - This needs a "Themes" item in the Desk sidebar under Texts, next to Study material.
- **Phone.** The word chips collapse to "+n". The anthology becomes a bottom bar ("4 chosen · Arrange →"). Arrange is a single column with options below.

### A6. Your documents: the members' dashboard (boards 67–68)

**On the Study home (board 67).** Below "Your reading" sits a **Your documents** section with three tabs (Anthologies · Annotated bibliographies · Research bibliographies) and a "See all n" link.
- Each tab shows its three most recently updated items, each with:
  - a small first-page thumbnail;
  - the title and a status tag;
  - "n passages · n texts · updated <date> · <format>";
  - one action.
- A line above the list says when one needs remaking.
- The sidebar gains a **Make something** card with three entries: An anthology, An annotated bibliography, A research bibliography. Each has a one-line description, and the card sits above "New since your last visit" and "Search all texts".

**The full list at `/study/documents` (board 68).** It has the same three tabs, plus buttons for "+ New anthology", "+ Annotated bibliography" and "+ Research bibliography". Board 68 shows the Anthologies tab; the other tabs use the same row pattern (Part E).
- **Filters** (Anthologies tab): All · Need remaking · Drafts. **Sort:** recently updated (default), title, or date made.
- **Each row** has the thumbnail, the title, the introduction line, counts, the updated date and format, and a status tag. There are three statuses:

  | Status | Tag | Main action |
  |---|---|---|
  | Up to date | indigo tint | **Download** |
  | A cited text has a newer version | gold, "2 texts have newer versions", plus a line naming them | **Remake with latest versions** (gold) |
  | Draft, never made | dashed | **Continue** (back to Arrange) |

  Every row also has links to Open, Add passages, Duplicate, Rename and Delete. Delete asks for confirmation and can be undone for 30 days.
- **A detail panel** for the selected anthology shows:
  - the search used and the passages, by reference;
  - the versions cited and when it was made, with the page count;
  - **Download again** in any format (PDF, Word, Markdown, facing-pages PDF, BibTeX), all made from the same saved anthology without remaking it;
  - a short note explaining remaking.
- **Remaking** first shows, passage by passage, what changed between the version cited and the latest (reusing the compare view), then makes a new copy. The previous document is kept in the anthology's history and stays valid, because it cites the version that was read.
- **Empty state:** "You haven't made an anthology yet." and "Start an anthology".
- **After cancelling:** "Your 4 anthologies are saved. Documents you already downloaded are yours. Rejoin to open, change or remake them." with a Rejoin button. The list stays visible but cannot be opened.
- **Data:** made files go in the shared `documents` table (Part E), so earlier versions can be downloaded again. "Need remaking" is computed from the cited versions against each text's live version.

### A7. Data and build notes

- **Search unit:** a segment or a commentary paragraph, addressed by its standard key (`ss/2.6`, `ss/2.6.c3`). Quoted verses inside commentary are detected by the importer's `[verse]` paragraph marker.
- **Morphology:** stem-and-compound matching on IAST (normalise to one form, match stems in compound members). Start with a lexicon-driven stem list per headword. A Sanskrit morphological analyser can come later.
- **New tables:**
  - `themes`: slug, title, word list.
  - `theme_tags`: theme, segment key, editor, date.
  - `anthologies`: owner, title, intro, query, mode, options, created and updated dates.
  - `anthology_items`: anthology, segment key, version, order, heading, note, matched_by.
- **Output:**
  - Render the document as HTML with the tokens, then make the PDF from that (the Playwright and paged.js pipeline already used for the edition PDFs).
  - Word through docx generation.
  - Markdown straight from the data.
- **Gating:** use `canAccess(viewer, 'study:tools')` for the whole route and its API: the page, the search endpoint it calls, saving anthologies and making documents. The server checks membership on every request. Don't rely on hiding the page. A cancelled member's saved anthologies are kept and come back if they rejoin.
- **API, MCP and `/llms.txt`:** Anthology is **not** exposed. The public API, MCP and `/llms.txt` keep serving the open text only, as now. The existing members' search in Study is unchanged.

---

# Part B · Annotated bibliography (boards 69, 71)

A member's own list of sources with a note on each. It lives at `/study/bibliographies/<id>`.

**The steps are Add sources → Annotate → Make the document.**

- **Add a source** in one of three ways:
  - search the **Visarga catalogue** (editions, translations and studies the editors have recorded, plus the open catalogues in Part D);
  - **DOI / ISBN**;
  - **Paste BibTeX or RIS**.

  Every source is **checked against a catalogue record** before it is added, so author, title, year and publisher are right. A source that can't be found can be entered by hand and is tagged **Entered by you**.
- **Each entry** has:
  - a kind tag (Edition, Translation, Study) and a **Verified** tag;
  - the citation with a hanging indent;
  - the member's annotation, edited in place and saved as they type, with a word count;
  - green **↳ links to the Visarga passages** the source bears on (for example "Heart of Recognition · Sūtra 4"). These are added automatically when a source is the edition behind a Visarga text or is cited in its notes, and members can add their own.

  An entry with no note shows "+ Write an annotation". Entries can be dragged to reorder, edited or removed.
- **Arrange:** by kind (the default: Editions · Translations · Studies, each A–Z), A–Z by author, by date, or the member's own order.
- **Citation style:** Chicago (the default), MLA or APA. There are three options:
  - show which Visarga passages each source bears on (on by default);
  - include sources without an annotation (on by default);
  - add an introduction.
- **Export:** PDF, Word or Markdown, plus **BibTeX** and **RIS** files (for Zotero and EndNote).
- **Start from:** an empty list, an **anthology** (every edition and translation it cites), or a **research bibliography** ("Turn into an annotated bibliography").
- **The document (board 71, left):**
  - the eyebrow "VISARGA · AN ANNOTATED BIBLIOGRAPHY", the title, the count and the style;
  - entries grouped by kind, each with its citation, annotation and a "Bears on:" line;
  - a closing line: "Annotations by the reader. Citation details checked against library catalogue records."
  - the running foot "<Title> · compiled on Visarga, <date>".

---

# Part C · Research bibliography (boards 70, 71)

A **checked draft** for a theme or a text, which the member reviews. It lives at `/study/research/<id>`.

**The steps are Set the theme → Review the draft → Make the document.**

- **Set the theme:** free text ("the guru in Kashmir Śaivism") or **a text on Visarga**. There are three filters:
  - **Include:** primary passages on Visarga, editions, translations, studies; manuscripts off by default.
  - **Languages:** English, French, German and Italian on by default.
  - **Published:** any time by default.

  A short "How it's made" panel says: "Assembled automatically from library catalogues and Visarga's own texts: no AI writing. Every entry is checked against a catalogue record; anything that can't be checked is left out and listed."
- **Review the draft:**
  - A gold banner reads "Draft · n entries, all checked against a catalogue. n left out."
  - Entries are grouped as **Primary passages on Visarga · Editions · Translations · Studies**. Each has a tick box (on), tags, the citation, and a "Why it's here:" line, for example "translates Śiva Sūtras 2.6 and the Vimarśinī" or "catalogue subject: gurus, South Asia".
  - There are three tags:

    | Tag | Colour | Meaning |
    |---|---|---|
    | **On Visarga** | pine | a passage from a Visarga text |
    | **Verified** | indigo tint | matched to a catalogue record |
    | **Subject match** | rust outline | matched on catalogue subject headings only; "read before you cite" |

  - A dashed **"Left out: n entries we couldn't verify"** panel lists what was dropped and why ("no record found", "year doesn't match the record"). Nothing unverifiable ever reaches the document.
  - The sidebar shows counts by group, **Make the document**, **Turn into an annotated bibliography** and **Make an anthology from the n passages**. There is also a tag key and a "What it can't do" note: recent articles, non-Western-language scholarship and manuscripts may be missing.
- **The document (board 71, right):**
  - the eyebrow "VISARGA · A RESEARCH BIBLIOGRAPHY", the title, and the scope line;
  - a **"How this was made" box** saying it was assembled automatically from library catalogues and Visarga's texts, reviewed by the reader, every entry matched to a catalogue record, n unverifiable suggestions left out, † marking subject matches, and that coverage is incomplete;
  - then the groups, with Visarga passages cited to their version and permalink.
- **Caching:** a research bibliography is stored by its normalised theme and filters. The next member who asks the same thing gets the stored draft at once, refreshed monthly. Editors can **prepare drafts for common themes** in the Desk (the theme index from A5). Those carry an "Editors' selection" line.
- **Allowance:** *suggested*, 10 new research bibliographies per member per month. Cached ones don't count. This mostly protects the free catalogue services from heavy use.

---

# Part D · Costs: no AI model on members' requests

None of these tools needs Claude or any paid AI model when a member uses them. Build them this way:

| Piece | How | Ongoing cost |
|---|---|---|
| Anthology word search | Postgres full-text search, IAST normalisation, Sanskrit stem lists from the lexicon, compound matching, the editors' theme index | hosting only |
| "Passages about the theme" | **Embeddings computed once per passage at import** with a free open-source multilingual model, stored with `pgvector` in the existing Postgres. A query embeds one short phrase (the same small model on the server) and does one vector lookup. | a one-off per text, then near zero |
| Documents (PDF, Word, Markdown) | HTML templates on the tokens, then the existing Playwright and paged.js pipeline for PDF, a docx library for Word | none |
| Citation formatting, BibTeX, RIS | `citeproc-js` with CSL styles (Chicago, MLA, APA) | none |
| Checking sources | Free open catalogues: **OpenAlex**, **Crossref** (DOIs), **Open Library** (ISBNs), plus Visarga's own `sources` table. WorldCat is paid; leave it out at first. | free (be polite: cache, rate-limit, send a contact email in the User-Agent) |
| Research bibliographies | catalogue subject and keyword queries, ranked by subject-heading match, citation counts and language, joined with Visarga's passage search; **cached per theme** | near zero |

**Rules:**
- No generative model writes anything a member reads. "Subject match" and "Machine-matched" describe *how something was found*, not AI writing.
- If an AI feature is wanted later (for example a one-line summary of each study), run it as a **batch job from the Desk** on a small, cheap model with a **monthly spending cap**, store the output, and show it to everyone. Never run it per member request.
- Log catalogue calls and cache hits in the Desk Settings health panel, so usage is visible.

---

# Part E · Data, gating and API (all three tools)

- **Gating:** `canAccess(viewer, 'study:tools')` covers every route and endpoint in Parts A–C, checked on the server for each request. Non-members get the explanation page with Join (board 66 pattern), which needs a variant for each tool.
- **Cancelled members:** what they made is kept and shown in "Your documents" but can't be opened, with "Rejoin to open, change or remake them". Files already downloaded are theirs.
- **Not in the public API, MCP or `/llms.txt`.** Those keep serving the open text only.
- **New tables**, beyond A7:
  - `sources`: the catalogue of editions, translations and studies. Fields: kind, CSL-JSON, identifiers (DOI, ISBN, OpenAlex ID), verified_at, source of record, and which Visarga texts or segments it bears on.
  - `bibliographies`: owner, kind (`annotated` / `research`), title, intro, style, arrangement, options, created and updated dates.
  - `bibliography_entries`: bibliography, source, annotation, order, tags, linked segment keys, included (bool), why (text), matched_by (`verified` / `subject` / `visarga` / `manual`).
  - `research_queries`: normalised theme and filters, result snapshot, made_at, left_out (with reasons), prepared_by_editor (bool).
  - `documents`: one table for every made file across tools. Fields: owner, tool, item id, format, file, versions cited, made_at. This replaces `anthology_documents`.
- **"Your documents"** (A6, boards 67–68) has three tabs (Anthologies · Annotated bibliographies · Research bibliographies). Each tab uses the same row pattern: thumbnail, title, status tag, counts, updated, format, a main action and the Open / Duplicate / Rename / Delete links. The status tags are:
  - research bibliographies: "Refreshed" / "Older than a month";
  - annotated bibliographies: "n sources without a note".

---

# Part F · Decisions for Jake

1. **Machine-matched passages** in anthologies: launch without them (words plus the theme index) and add them once the embeddings are in? *Suggested: yes, launch without.*
2. **Research-bibliography allowance:** 10 a month per member? *Suggested.*
3. **Shared documents** (a link a teacher can send to a class): later. *Suggested.*
4. **Editors' prepared research bibliographies** for the common themes at launch: which themes? (guru, grace, recognition, the five acts, māyā…)

# Placeholders

The anthology's four sample passages are real verses:
- Śiva Sūtras 2.6;
- Mālinīvijayottara 2.10, quoted in the Vimarśinī;
- Yogasūtra 1.26;
- the Spandakārikā's closing verse.

Their translations are design drafts, and in the build each must come from the live corpus.

The bibliography entries shown are real books (Chatterji 1911; Singh 1963 and 1979; Muller-Ortega 1989; Dyczkowski 1987; Torella 1994; Copeman and Ikegame 2012). The annotations and "Why it's here" lines are examples.

Counts, dates, titles of members' documents, `[edition]`, `[no.]` and `[permalink]` are placeholders.
