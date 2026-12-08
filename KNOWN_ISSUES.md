# Known issues and questions for the general editor

Things the importer or build noticed and did **not** silently settle. Each needs a decision.

## Sanskrit e-text (M00350)

1. **Sūtra 7 footnote (KSTS p. 15).** The e-text opens a footnote "[vāmadevena ca malatrayasvarūpam…"
   and never closes it. The 1911 scan shows why: the footnote runs on past its three verses
   ("tatra āṇavenaikena malena saṃyukto vijñānākalaḥ; dvābhyām āṇava-māyīyābhyām…") and the
   transcription gap in that line swallowed its ending. It is stored as a note marked *truncated*;
   nothing is repaired. (An earlier version of the importer closed it after the third verse. That was
   wrong and has been removed.)
2. **A closing notice** reading "E-texts may be viewed only online or downloaded for private study."
   appeared at the end of the first PDF you sent ("Sanskrit Only"), but not in the complete e-text PDF
   or in the text you pasted. If it comes from Muktabodha's own download, it is stricter than the
   CC BY-NC 4.0 header. Before the Sanskrit is shown publicly, mirrored, exported or printed, confirm
   with Muktabodha what is allowed. It is flagged `commercial_cleared = false`.
3. **The 20 gaps can be filled from the 1911 scan.** The importer prints them as […] as you asked.
   Say if you want them transcribed from the printed pages (in Devanāgarī, then transliterated) for
   you to check.
4. **Seven runs of dots** in the e-text (sūtras 4, 12, 15 and 20) are left as they are. They look
   like elisions in quoted verses, not transcription gaps, and are not in the list of 20.
5. **Verse line breaks inside the commentary** are not preserved: quoted verses run on as prose with
   their dandas. Fixing this means marking verse lines by hand.
6. **Sūtra 11**: the e-text line is restored as you specified. The KSTS apparatus for it records a
   different reading (*bījāvasthānatadvilāpana*, MSS k, g, ṅ); it is kept in the apparatus.

## Mahārthamañjarī (M00035)

1. **The gāthās are in Sanskrit, not Prakrit.** The e-text gives each of the seventy gāthās (and the
   71st, the author's closing verse) as Sanskrit. The Prakrit originals are in the KSTS 11 scan and are
   not in the e-text. Say if you want them transcribed.
2. **Which edition.** The e-text follows the Trivandrum Sanskrit Series no. 66 (1919), while your corpus
   sheet says KSTS vol. 11. The header says the facsimile is KSTS 11. Both are recorded; please confirm
   which should be the "source edition" shown on the text page.
3. **Four verses carry no number of their own** (gāthās 10, 12, 38, 64). The importer finds each from
   its introduction. **Gāthā 38's verse is a single line** ("prakaṭitapañcaskandhe catuṣṣaṣṭirbhavanti
   vṛndacakre |"), which may be a half verse in the e-text.
4. **The end of gāthā 2's commentary is inferred**, because its closing number is missing. The e-text
   also prints gāthā 32's closing number as "| 32 ||" with one bar; this is read as intended.
5. **A transcriber's query mark** "(?)" stands in the commentary on gāthā 32 ("…avakhaṇḍana(?)pāṇḍitya…").
6. **No apparatus, no gaps, no page numbers.** This e-text has none of them, so the text cannot be cited
   by page of the 1919 edition.
7. **Licence:** CC BY-NC 4.0, not cleared for commercial use, the same condition as M00350.

## Rasa-sūtra with the Abhinavabhāratī

1. **Rights in the Sanskrit.** The Sanskrit follows a modern edition with two Hindi commentaries
   (the "MS ed."), whose publisher, editor and year are not recorded in the translation. It is probably
   still in copyright. It is imported because you decided to use it; please confirm that you may
   publish it, and tell me the edition's details for the source record.
2. **Four sections' Devanāgarī could not be checked** against the transliteration (§8, §10, §33, §53) and
   is left exactly as extracted. §33 and §53 are Prakrit, where the transliteration spells a vowel
   sequence differently from the Devanāgarī. Please proof these four.
3. **The Devanāgarī spacing was repaired in 56 sections** (368 spaces changed, no letters changed). Where
   the original joins a word-final consonant to the next vowel or leaves them apart, the original is kept.
4. **Scope.** The translation stops before the commentary on Bharata's verses 32–33 (pp. 681–686), which
   is in preparation. The text page should say so.
5. **Which corpus row.** I have attached it to *Abhinavabhāratī* (collection 5). It also contains
   Bharata's own prose, so say if it should sit under *Nāṭyaśāstra* instead, or as its own text.
6. **One paragraph-count mismatch** (§48): the Devanāgarī is one paragraph where the transliteration has
   two, so its Devanāgarī is kept as one paragraph.

## Edition and licensing

7. The manuscript's "About this edition" says "This is Edition 1.0 of the text"; Visarga imports it
   as **v0.1**. That sentence needs rewording.
8. The manuscript says "All rights reserved" for the English. The site-wide licence is undecided
   (BRIEF open decision 1); each source's licence is shown separately until you decide.

## Corpus sheet

9. The sheet has 177 texts; the brief and the home-page mockup say "about 160". The site shows the
   real count.
10. 166 of 177 texts have no tier and 176 have no door level. Their public status stays blank until
   you set them. The sheet's `suggestions` tab (waves 2 and 3) has not been applied.
11. 121 texts have source edition "[to be confirmed by Jake]". Shown as placeholders.

## Spandakārikā with the Nirṇaya (M00163)

- **Misnumbered closer.** In the source, the commentary on kārikā 3.16 ends with a printed "|| 17 ||". The importer treats it as the end of 3.16's commentary; the real 3.17 follows and has no commentary ("asya ślokasya ṭīkā na labdhā", kept as a note).
- **Verses printed together.** Eleven kārikās are printed in runs with one commentary after the last (1.6–7, 1.12–13, 1.14–16, 1.23–25, 2.1–2, 2.3–4, 2.6–7, 3.1–2, 3.4–5). The earlier verse in each run has an empty commentary on purpose.
- **Damaged line.** The commentary on 3.8 opens with a run of asterisks (`************* * * mnā ?`) where the e-text could not be read. Kept as printed; check against the 1925 scan.
- **Gaps.** 22 `##-` gaps are marked […]. They can be filled from the scan (KSTS 42, held outside the repo).
- **Closing niḥṣyanda.** The fourth niḥṣyanda (two verses with commentary, then six concluding verses) is kept as one block (`sp.4`) and is not yet split.
- **Rights.** The Sanskrit is the Muktabodha e-text, CC BY-NC 4.0, not cleared for commercial use. The 1925 scan also carries Shastri's English translation, which Visarga is not using; the Visarga translation is to be new.

## Standard text layout (built from design's answer, 1 Dec 2026)

- **Left out of the public text (decided by the engineer, reversible in `src/lib/public-text.ts`).** Nine of the Rasa-sūtra translator's notes and one sentence in the Part 4 description that refer to the "Tasting Together" handout, and the closing "Catechism §§…" clause of the Heart's parallels lines. The source files and generated data still hold them. One Heart reading paragraph (members only, sūtra 8) still says "which the Catechism named *paryavasāna*"; it is prose, so it was not edited.
- **Not built yet:** "history" (version history page), "save my place" (needs accounts' reading history), and Facing mode beyond the source text beside the translation (row-by-row alignment of commentary needs paragraph keys the importers do not record).
- **Division titles and descriptions** come from the data. The Spandakārikā's niḥṣyandas have a Sanskrit name and a collapsed Sanskrit overview, but no English description, and individual sūtras have no titles of their own.
- **Sigla of the Spandakārikā** are shown as found; their key belongs to the 1925 edition's introduction, which is not transcribed.
- **Devanāgarī for the Mahārthamañjarī and the Spandakārikā** is generated from the transliteration (the Heart's method) and marked unproofed. Prakrit forms in the Mahārthamañjarī may transliterate imperfectly.
- **Long Sanskrit commentary** in those two texts is one block in the e-text; the page breaks it into display paragraphs after a danda (about every 900 characters) so it can be read in parts. The text itself is unchanged.
- **Back matter:** the Heart has closing verses and a glossary. Its abbreviations list and front matter name the editors' earlier book and publisher, so they are not shown.

## Spandasaṃdoha, Visarga Edition

- **Source is a shared document.** The text was exported from the editor's Docs page; later edits there are not picked up until it is exported again and re-imported (`npx tsx scripts/parse-samdoha.ts`).
- **Emphasis inside the IAST.** Three IAST blocks (¶8, ¶37, ¶38) carried stray bold markers in the document. The importer drops unpaired or empty markers and keeps one real bold word (¶37, *pra*).
- **Notes with quoted verses** are shown under the paragraph at full width; short notes sit in the margin.
- **Not imported:** the editor's own variant apparatus and footnotes (the document says they are left out on purpose).

## Upload tool (Desk)

- **Who is an editor:** the emails listed in `MEMBER_EMAILS`. There is no separate editor role yet.
- **Markdown only.** Word and PDF files are not accepted; a manuscript must follow the standard layout (template in `public/templates`). The check reports every departure by line.
- **A published upload is read from the database**, so it appears within a minute with no new build. It does not yet appear on the shelf lists, in the API, in search, in `/llms.txt` or in the MCP server, and has no Sanskrit commentary tab or variant readings.
- **Devanāgarī** for an uploaded text is generated from the translator's transliteration and marked unproofed.
- **Title and copyright pages** are never published as pages, because they name the editors; other front and back matter is, so check it before publishing.
- **Publishing again replaces the previous version**; versions are not yet kept as an immutable history for uploads.

## Spandakārikā with the Nirṇaya, Visarga translation

- **Source is a shared document** (see `content/source/README.md`). The document said it was still in instalments when imported; later edits are not picked up until it is exported and re-imported.
- **Devanāgarī check.** Each block was compared with its IAST after the word divisions were removed (the document's IAST shows sandhi junctions, its Devanāgarī joins them). All 198 units and 83 quoted verse blocks match.
- **The e-text is still used** for the variant readings and the edition's notes in the apparatus box, and for the Sanskrit overview of each niḥṣyanda. The verse and commentary text on the page now come from the translation document.
- **Verses printed together** share one translation, shown on the last verse of the group; earlier verses say so.
- **Section colophons and headings** (§-less named units such as "Heading (p. 44)") appear at the end of the commentary they follow in the document, not at the start of the next niḥṣyanda.

## Search across the texts (members)

- **How it matches.** The query and the text are folded (no diacritics, hyphens, avagrahas or word divisions) and matched as substrings, so *svatantra* finds *svātantrya* and also any compound that contains it. It does not know sandhi or inflection beyond that, and does not rank by meaning.
- **Themes** are curated lists of Sanskrit terms and English words in `content/themes/themes.json` (14 to start). They are a starting point for the editors to refine, not a finished index.
- **What is searched:** the Sanskrit (transliteration), translations, commentary in English and Sanskrit, notes, and for members the editorial readings. The Devanāgarī is not indexed; a Devanāgarī query is transliterated.
- **Gating.** Readers who are not members see the number of pages found and the first three; the rest, and the filters by text and by kind of text, are for members. The server sends only what the reader may see.
- **Not yet in search:** texts published from an upload on the Desk, front and back matter pages, and the Mahārthamañjarī's translation (there is none yet).

## Vātūlanātha-sūtras, Visarga edition

- **Source is a shared document** (see `content/source/README.md`). Later edits are not picked up until it is exported and re-imported with `scripts/docs-export-to-md.py` and `npx tsx scripts/parse-vatulanatha.ts`.
- **Slug and keys.** Slug `vatulanatha-sutras`, added to the corpus sheet as a new row (178 texts). Pages: `front/about`, `front/opening` (invocation, six verses, introduction, notes, apparatus), sūtras `1`–`13`, `back/colophon`. The document's own keys (`vns.1` and so on) are used only inside the apparatus blocks.
- **Apparatus.** All 8 entries are shown in a "Readings" tab (kind, open or settled, every reading with its sigla and the adopted one marked, every rendering in the text, on record or declined, with credit). Eight of eight lemmas are found in their segment; a lemma that is not found fails the import. The lemma is listed but not yet highlighted in the Sanskrit. The apparatus is in the API and the Markdown of each sūtra.
- **Corrections register.** The 16 corrections are listed under "Corrections to the e-text" on the About page and checked against the text at import. A correction whose stem ends in -a may run into a following vowel.
- **Editors' working language.** The About page is the editors' note as written, except that the paragraph describing the YAML apparatus format is replaced by a plain sentence. The note still says "I have not checked" the manuscripts A, B, C, and calls the draft a first translation made with a language model; the editors may wish to reword that before the text is promoted past v0.1.
- **Devanāgarī** is generated from the IAST, so the sūtra shows the "unproofed" chip. A divided "ṃ a" in the IAST is matched to the joined "ma" of the Devanāgarī.
- **Glossary left out** by the editors' request; the "Key terms" table and "Open items" in the source are not shown.
- **Sanskrit licence.** Muktabodha M00099, CC BY-NC 4.0, not cleared for commercial use.

## Mahārthamañjarī with the Parimala, Visarga edition

- **Replaces the Sanskrit-only text.** Same slug (`maharthamanjari`) and verse keys 1–71. Pages: `front/about` (with the TSS/KSTS concordance), `front/opening` (the thirteen opening verses and ¶1–3), verses `1`–`71`, `back/closing` (¶451–454 and the colophon). The old `opening` and `closing` addresses still redirect.
- **What a verse page holds.** The TSS Sanskrit and the translation; the KSTS Prakrit beneath the Sanskrit (absent for verses 29, 37, 39–41, 47, each with the editors' reason); the note; and the Parimala on that verse in the commentary tabs, ¶ by ¶ with its notes.
- **Source typo kept.** ¶71's IAST reads "drṣṭyā" where its Devanāgarī correctly has dṛṣṭyā. It is shown as given; the import test lists it as the one known mismatch.
- **Editors' working language.** The About page is the editors' note as written. It still says the first instalment gives the root text and the opening of the Parimala (the document now holds all of it), and it speaks in the first person ("I worked from…"). The TSS e-text is not yet collated against a printed copy, and the Prakrit is as printed, uncollated.
- **Devanāgarī** of the Sanskrit is generated from the IAST ("unproofed"); the Prakrit Devanāgarī is typed from the KSTS page.
- **Not yet shown:** the commentary of a verse is long and sits in tabs; there is no per-paragraph (¶) page or permalink, only the verse page.

## The Heart of Recognition, Second Edition

- **What changed on the site.** Sūtra translations, the whole vṛtti (English and Sanskrit, passage by passage, with quoted verses and tables), the lead-ins, the notes on the terms ("Terms" tab), the revision notes ("Revision" tab) and the unfolding and contemplation (members) now come from the Second Edition. Parts are the book's four (1–4, 5–8, 9–14, 15–20), not the first edition's five movements. New pages: About this edition, Editor's afterword, Revisions in this edition; the opening and closing pages are the book's.
- **Wording changed throughout.** The Second Edition says "awareness", "sovereign", "knower" where the first said "consciousness", "autonomous", "experient". Not yet updated to match: the word-by-word study of sūtra 1 (its "sense" column), the glossary, and the themes list (`content/themes/themes.json`).
- **Plainer terms are public; unfolding and contemplation are members' study.** The "In plainer terms" boxes are shown with the commentary to everyone, as reading aids. The unfolding and the pointing for contemplation are in the members' study panels and in search for members only, never in the API. Say if the boxes should be members' too.
- **Sūtra Sanskrit unchanged.** The sūtra line still comes from the e-text (with its variants). The book's print differs in word division and sandhi, and in one place in sense: sūtra 9, e-text "saṃkocān malāvṛtaḥ" (sandhi), book "saṃkocāt malāvṛtaḥ". Check against KSTS 3 before choosing.
- **Commentary Sanskrit is the book's**, with the editors' hyphens in long compounds, and replaces the e-text's block; the e-text's variant readings are still listed, anchored to the e-text, not to the book's hyphenation.
- **Reading the PDF.** Paragraph breaks across a page are rejoined by rule (a full last line, or no sentence end); the importer test checks that every converted paragraph is held. The Sanskrit of each passage is shown folded above its English; the Sanskrit tab shows the Sanskrit alone. Facing mode does not align passages.
- **Editors' working language.** The About page is the editors' text as printed: it calls the book the "second edition" and refers to the "first printing", and the revision notes compare with it. Readers of the site never saw that printing; the editors may want a web version of those notes.
- **Rights.** The PDF's copyright page says all rights reserved; the site states CC BY-SA 4.0 for the translation. That page is not published. Confirm which applies to the new material before the text leaves v0.1.
- **Not done:** the KSTS 3 scan was not collated against the book's Sanskrit.

## Siddhitrayī, Visarga translation (three texts)

- **Three texts, one document.** `ajadapramatrsiddhi` (27 parts, with Harabhaṭṭa's vṛtti), `isvarasiddhi` (31 parts) and `sambandhasiddhi` (14 parts), each with its own About, Title and Colophon pages. They share one source file and one About page. The corpus sheet already had a row for each.
- **Pages.** A page is a verse unit ("Kārikā 2", "Kārikās 4–5") or a prose section ("§3 · …"), in the order of the print, numbered 1, 2, 3… The citation says "part n". Each instalment's introduction sits above its first page. Ajaḍapramātṛsiddhi kārikā 22 has no vṛtti of its own: it is shared with 23, and 22 says so.
- **Lacunae** in the Īśvarasiddhi are shown as […], as in the source; nothing is filled in.
- **Source spellings kept.** In Sambandhasiddhi §7 and §9 the IAST writes the sandhi (pramātur asya, gaur iti) where the Devanāgarī keeps the visarga. The import test lists these two as the only Devanāgarī/IAST differences.
- **Editors' working language.** The About page is the editors' text, including its table of six instalments (not shown) and sentences about the layout.
- **Not yet in the corpus sheet:** nothing to add, but the sheet lists no `approx_units` for these three.

## Membership payments (Stripe)

- **Built, not switched on.** Checkout, the webhook that writes `memberships`, and the billing portal are in (`src/lib/billing.ts`, `src/app/api/billing/*`). They need the Stripe products, prices, tax setting, webhook and six environment variables in `docs/payments-setup.md`. Until all are set the Join page shows the waiting list as before.
- **Not tested against Stripe.** The plan and period logic is unit-tested; the live round trip (checkout, webhook, portal) has not been run, so do it in Stripe test mode first.
- **Choices made:** Stripe with Stripe Tax (you file the returns), four plans (member year and month, reduced month, founding year), sign-in required before paying, access to the end of the paid period. Teacher and gift memberships stay on the waiting list.
- **Reduced rate** is a plain plan on trust; there is no proof of eligibility.
- The Join page FAQ now says Stripe takes payment and adds tax; it no longer mentions a merchant of record.

## Nyāyabindu with Dharmottara's Ṭīkā, Visarga translation

- **One text for two rows.** The corpus sheet lists the Nyāyabindu (`nyayabindu`) and the Ṭīkā (`nyayabindutika`) separately. The translation holds both, sūtra by sūtra, so it is live as `nyayabindu` only; the `nyayabindutika` row still shows under "still to do". Decide whether to merge the two rows.
- **Pages.** A page is a sūtra (`1.1` … `3.163`), with the sūtra, its translation and note, and Dharmottara's passages in the commentary tabs (English, transliteration, Devanāgarī). Dharmottara's opening verse (with the first introduction) and his closing verses have their own pages. The chapter and instalment introductions sit above the first sūtra they open.
- **Numbering.** The edition does not number the sūtras; the editors' numbers (chapter.sūtra) should be checked against Malvania's edition (1971), as the document says.
- **Variant readings.** The editor's "Variants:" lines (readings of ka and kha against the print) are shown in the apparatus: those of the form "ka *x* for *y*" as variants, the rest as remarks. Gathered for a sūtra from all its passages, not placed against the passage.
- **Passages that follow an instalment heading.** In the document, some "Introducing sūtra …" passages come right after an instalment heading; they are the end of the previous sūtra's commentary and are placed there.
- **Source spelling kept.** In §16 of 1.20 the IAST has "vyāvṛttyasārūpyaṃ" where the Devanāgarī has "vyāvṛttyāsārūpyaṃ"; it is the one Devanāgarī/IAST difference.
- **Sanskrit licence.** Not yet confirmed (the document says the lines are transcribed from page images of the Banaras edition).
- **Facing mode** does not align passages with the sūtra.

## Nāṭyaśāstra 1–3 with the Abhinavabhāratī (GOS vol. 1)

- **One text.** Chapters 1–10 are pages of `abhinavabharati`, keyed `1.1`–`1.31`, `2.1`–`2.17`, `3.1`–`3.8` `4.1`–`4.51` (193 numbered commentary paragraphs) and `5.1`–`5.16` `6.1`–`6.38` and `8.1`–`8.6` (chapter 8: Bharata only, as no commentary on it survives; section 8.3 (vv. 57–96) has no English translation in the Doc yet), `7.1`–`7.11` (chapter 7: 37 paragraphs; the commentary does not survive for pp. 342–350 and 375–378, so 7.3, 7.4 and 7.11 are Bharata only; chapter 6, below; chapter 5: 42 paragraphs; 5.16 is an appendix passage Abhinava does not comment on, given in Devanāgarī and English only) (chapter, then position; the heading gives the verses it covers). The Rasa-sūtra section of chapter 6 keeps its keys `1`–`60`. The editors say it will be slotted into chapter 6 with GOS page numbers added: that move (and the keys becoming `6.n`) is not done. Until then the contents list shows chapters 1–6, then "Chapter 6 · Part n".
- **A page is a stretch of verses.** Bharata's verses (Devanāgarī, IAST, English, with the editor's variant note beside the English) sit at the top, and Abhinavagupta's paragraphs (§n) in the commentary tabs. Chapter 1's opening verses are one page with no commentary tab. Chapter 1 §1–§5 are the opening verses; the commentary runs §6–§110; chapter 2 restarts its § numbering at 1.
- **Variant readings are notes, not an apparatus.** The editor's "Note: variants include …" lines are kept as notes; they are not yet split into readings and sigla.
- **Devanāgarī** is unproofed, and unlike the other texts it is not checked against the IAST (the commentary Devanāgarī carries the edition's brackets and "(?)" marks, so most paragraphs would be flagged).
- **Search and API** index the English, transliteration and notes of each page; Devanāgarī commentary is not searched.
- **Sanskrit licence** of the GOS text is not confirmed.
- **Chapter 3** has its note headed "Note on the Translation" (no "A"), and a lone opening verse and closing verse/colophon under their own "Abhinavabhāratī · …" headings; both are read as commentary paragraphs without a § number. Its Bharata-only sections (3.4–3.7) have no commentary tab.

## Nyāyasūtra with Vātsyāyana's Bhāṣya, Visarga translation

- **One text for two rows.** The corpus sheet lists the Nyāyasūtra (`nyayasutra`) and the Nyāyabhāṣya (`nyayabhasya`) separately; the translation holds both, so it is live as `nyayasutra` and the Bhāṣya row still shows "to do". `HOME_COVERS` in `src/lib/corpus.ts` still names `nyayabhasya`.
- **Pages.** A page is a sūtra (`1.1.1` … `5.2.24`, 528 in all), with the sūtra, its translation and notes, and Vātsyāyana's passages in the commentary tabs. What comes before a sūtra in the document (Vātsyāyana's introduction, lead-ins, "Part n" headings, an instalment's introduction) is shown with the sūtra that follows it, and the later-commentary page references ("Vārttika p. 1 …") are kept in the data and the API but not yet shown on the page.
- **Left out of the public pages, kept in the data.** The paragraph "Earlier drafts" in the about text, and each instalment's "Changes from the earlier draft" list (47 items), record how the translation was made and mention the editors' dissertation and working documents. Say if they should be shown.
- **Variant readings** (J, C, T, TC) are shown as remarks in the apparatus tab, not as structured readings.
- **Devanāgarī** is generated by the editors from the checked transliteration; it is shown as unproofed and is not checked against the IAST here.
- **Sanskrit licence** (Thakur 1997, ICPR) is not confirmed.
- **Where numbering is not Thakur's.** Sūtra numbers are Thakur's; no check against other editions.

## Desk (new design, first build)
- Built: roles (Editor/Admin via `ADMIN_EMAILS`), Today, Add a text, drafts, Shelf, Study coverage, Members (masked, grant by hand), Lists, Numbers, Settings.
- Placeholders marked "Opens at launch": Review queue, Releases, Weekly verse.
- Not built: revealing a full email with an access log; re-import and version history on the Shelf; study events; "Your reading" on the study home.
- The Desk pages have not been viewed in a browser here (they need a signed-in editor); check them on the live site.

## Vākyapadīya, Kāṇḍas I–III
- **All three kāṇḍas are live:** I (1.1–1.156), II (2.1–2.487) and III (3.s.n, fourteen samuddeśas, 1,323 kārikās). Kāṇḍa III is long: its Vṛttisamuddeśa alone has 627 verses.
- **Kāṇḍa III translations are marked “Tentative”** in the notes where they still need checking against Helārāja's *Prakīrṇaprakāśa*; the Doc says it is drafted for review. Some verse notes also flag likely misprints in the 1965 print.
- **Rights.** The Sanskrit is typed from the scan of the Abhyankar–Limaye edition (Poona 1965). Rights in that edition are not confirmed, and the licence line says so.
- **Variants and notes** are shown as the numbered margin notes of each kārikā, in the order the manuscript gives them. Added verses that some witnesses carry (after 1.44, 1.76, 1.86, 1.120, 1.127, 1.128, 1.132, 1.138, 1.143) appear in those notes, not as pages of their own; they are not counted among the 156.
- **Three readings flagged by the editors** in the note on the eleven added verses at 1.143 (e.g. *praṇavāgninibandhinī* against *prāṇavṛttinibandhanī*) still need checking against another source.
- **Devanāgarī unchecked** against the scan, like the other typed texts.

## Nāṭyaśāstra 6 (rasa) with the Abhinavabhāratī
- **Two copies of the rasa-sūtra.** The chapter 6 upload brings in the earlier Rasa-sūtra translation, rechecked against GOS, as sections 6.9–6.15 (Parts One to Seven), with its own paragraph numbers §1–§60 so that cross-references still work. The earlier standalone pages (keys `1`–`60`, `front/introduction`) are still live, listed in the contents as "Earlier translation of the rasa-sūtra". Several paragraphs differ between the two. Decide whether to retire the old pages; nothing links to them from the new chapter.
- **No English in the manuscript** for Bharata's vv. 67–68 (section 6.30) and vv. 77–82 (section 6.34). The pages say so; the Sanskrit is there.
- **Section 6.8** is a divider with an introduction only (no Sanskrit).
- Ordered lists in the Docs export now keep their numbers (the notes refer to "point 7"). Earlier chapters were exported before this fix; any numbered list in them would show as bullets.
- The chapter 6 numbering resumes at §16 after the rasa-sūtra, so §1–§15 occur twice in the chapter (once in each run).

## Mālinīvijayavārttika, Kāṇḍa I
- **Kāṇḍa I only** (1.1–1.1135); Kāṇḍa II (335 verses) is to follow. The listing blurb says so.
- **1.594–1.596 do not exist in the print.** Both witnesses jump from 593 to 597, so there are 1,132 verse pages, not 1,135. The note at 1.597 and the corrections register explain it.
- **A first-pass draft.** The Doc calls the translation a first-pass draft for editorial revision; 160 apparatus entries record the uncertain readings (60 still open; 2 are cruces and 8 are construals). The “Open questions” page publishes the editors' own checking list, as written.
- **Sanskrit rights not confirmed.** The Sanskrit comes from the Muktabodha e-text M00158 (after KSTS 32) and Sagar's 1985 edition. Other Muktabodha e-texts on the site are CC BY-NC 4.0; confirm that for M00158 and for Sagar before the Sanskrit is used in anything sold.
- **Import checks that flag, not fail:** five apparatus lemmas differ from the verse only by sandhi at their edge (1.159, 1.212, 1.609, 1.662, 1.808); the Devanāgarī of 1.351 (lacuna dots) and 1.620 does not match the IAST letter for letter. The importer test pins these lists, so a new one fails the build.

