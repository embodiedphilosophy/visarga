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
