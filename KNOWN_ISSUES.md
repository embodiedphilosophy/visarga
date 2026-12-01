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
