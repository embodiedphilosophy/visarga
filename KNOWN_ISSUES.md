# Known issues and questions for the general editor

Things the importer or build noticed and did **not** silently settle. Each needs a decision.

## Sanskrit e-text (M00350)

1. **Unclosed footnote, sūtra 7 (KSTS p. 15).** The e-text opens a KSTS footnote with
   "[vāmadevena ca malatrayasvarūpam…" and never closes it. The importer closes it after the third
   verse ("|| 3 ||"), where the printed note ends. Please check against the 1911 page.
2. **The e-text's own footer** reads: "E-texts may be viewed only online or downloaded for private
   study." This is stricter than the CC BY-NC 4.0 header suggests. It is kept verbatim on the source
   record. Before the Sanskrit is shown publicly, mirrored, exported or printed, confirm with
   Muktabodha what is allowed. The Sanskrit is flagged `commercial_cleared = false`.
3. **Seven runs of dots** in the e-text (sūtras 4, 12, 15 and 20) are left as they are. They look
   like elisions in quoted verses, not transcription gaps, and are not in the list of 20.
4. **Verse line breaks inside the commentary** are not preserved: quoted verses run on as prose with
   their dandas. Fixing this means marking verse lines by hand.
5. **Sūtra 11**: the e-text line is restored as you specified. The KSTS apparatus for it records a
   different reading (*bījāvasthānatadvilāpana*, MSS k, g, ṅ); it is kept in the apparatus.

## Edition and licensing

6. The manuscript's "About this edition" says "This is Edition 1.0 of the text"; Visarga imports it
   as **v0.1**. That sentence needs rewording.
7. The manuscript says "All rights reserved" for the English. The site-wide licence is undecided
   (BRIEF open decision 1); each source's licence is shown separately until you decide.

## Corpus sheet

8. The sheet has 177 texts; the brief and the home-page mockup say "about 160". The site shows the
   real count.
9. 166 of 177 texts have no tier and 176 have no door level. Their public status stays blank until
   you set them. The sheet's `suggestions` tab (waves 2 and 3) has not been applied.
10. 121 texts have source edition "[to be confirmed by Jake]". Shown as placeholders.
