/**
 * Importer for the Muktabodha e-text M00035: Maheśvarānanda's Mahārthamañjarī with his own
 * Parimala commentary (Trivandrum Sanskrit Series no. 66, ed. Gaṇapati Śāstrī, 1919).
 *
 * The e-text has no page markers, no apparatus and no transcription gaps. It gives each of the 70
 * gāthās (and the 71st, the author's closing verse) in Sanskrit, introduced by a sentence ending in
 * a dash, followed by the verse and its commentary. Each gāthā carries its number twice: after the
 * verse and after the commentary. The Prakrit originals are not in this e-text.
 *
 * Blank lines in the e-text are unreliable (page breaks leave gaps mid-sentence, and some verses run
 * straight into the commentary), so the text is segmented line by line, using the numbers as the
 * skeleton. Anything the importer has to guess is listed in `report.guesses`.
 */
import type { Block, Segment } from "./sanskrit";

export interface ParsedMahartha {
  /** The Muktabodha catalogue header, kept verbatim. */
  header: string;
  segments: Segment[];
  report: {
    /** Gāthās whose closing number is missing, so the end of the commentary was inferred. */
    commentaryEndInferred: number[];
    /** Gāthās whose verse carries no number, so the verse was found from its introduction. */
    verseUnnumbered: number[];
  };
}

const block = (text: string): Block => ({ text, notes: [], gaps: [], pages: [] });

/** Join e-text lines into one paragraph; a hyphen that ends a line joins the word. */
function flat(lines: string[]): string {
  return lines
    .join("\n")
    .replace(/(?<=\S)-\n/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// The e-text once prints "| 32 ||" with a single opening bar.
const NUM = (n: number) => new RegExp(`\\|{1,2}\\s*${n}\\s*\\|\\|`);
/** Remove a printed "|| N ||" at the end of a text (keeping a trailing "iti |"). */
const stripNumber = (s: string) => s.replace(/\s*\|{1,2}\s*\d+\s*\|\|\s*(iti\s*\|)?\s*$/, (_m, iti) => (iti ? " iti |" : ""));

const GATHAS = 71;

export function parseMahartha(source: string): ParsedMahartha {
  const text = source.normalize("NFC").replace(/\r|\f/g, "");
  const allLines = text.split("\n").map((l) => l.replace(/\s+$/, ""));

  // Header: everything up to and including the second rule of #'s.
  let rules = 0;
  let start = 0;
  for (let i = 0; i < allLines.length; i++) {
    if (/^#{20,}$/.test(allLines[i]) && ++rules === 2) {
      start = i + 1;
      break;
    }
  }
  if (rules < 2) throw new Error("M00035: could not find the Muktabodha header");
  const header = allLines
    .slice(0, start)
    .filter((l) => !/^#{20,}$/.test(l) && l.trim())
    .join("\n");

  // A closing "||" or number can wrap onto the next line ("|| 36" / "||"); rejoin.
  const L = allLines
    .slice(start)
    .join("\n")
    .replace(/\|\|[ \t]*(\d+)[ \t]*\n[ \t]*\|\|/g, "|| $1 ||")
    .replace(/\|\|[ \t]*\n[ \t]*(\d+)[ \t]*\|\|/g, "|| $1 ||")
    .split("\n");
  const blank = (i: number) => (L[i] ?? "").trim() === "";
  const nonblank = (a: number, b: number) => {
    const out: string[] = [];
    for (let i = a; i <= b; i++) if (!blank(i)) out.push(L[i]);
    return out;
  };
  const markerAt = (i: number, n: number) => NUM(n).test(L[i] ?? "");
  /** A line that closes an introductory sentence: a spaced dash, or a dash followed by a blank line. */
  const isDash = (i: number) => /\s-$/.test(L[i]) || (/-$/.test(L[i]) && blank(i + 1));

  const segments: Segment[] = [];

  // Title, then the author's thirteen opening verses.
  let i = 0;
  const titleLines: string[] = [];
  while (!markerAt(i, 1)) titleLines.push(L[i++]);
  // Verse 1 may begin earlier than the marker line: title ends where the first verse begins.
  const verse1Start = (() => {
    let j = i;
    while (j > 0 && !blank(j - 1)) j--;
    return j;
  })();
  segments.push({ key: "mm.title", kind: "opening", verse: block(nonblank(0, verse1Start - 1).map((l) => l.trim()).join(" / ")) });
  let vs = verse1Start;
  for (let k = 1; k <= 13; k++) {
    let ve = vs;
    while (!markerAt(ve, k)) {
      ve++;
      if (ve - vs > 6) throw new Error(`mm.opening.${k}: could not find the verse's number`);
    }
    segments.push({ key: `mm.opening.${k}`, kind: "mangala", n: k, verse: block(stripNumber(flat(nonblank(vs, ve)))) });
    vs = ve + 1;
    while (k < 13 && blank(vs)) vs++;
  }

  // The author's summary of the seventy gāthās.
  const mainStart = L.findIndex((l) => l.startsWith("atha grantho vyākhyāyate"));
  if (mainStart < 0) throw new Error("M00035: could not find 'atha grantho vyākhyāyate'");
  segments.push({ key: "mm.overview", kind: "intro", verse: block(flat(nonblank(vs, mainStart - 1))) });

  // Find each gāthā's verse and introduction.
  const dashLine: number[] = []; // last line of the introduction
  const verseStart: number[] = [];
  const verseEnd: number[] = [];
  const closeMarker: (number | null)[] = [];
  const unnumbered: number[] = [];
  let lastEnd = mainStart - 1;
  const markersOf = (n: number) => {
    const m: number[] = [];
    for (let x = mainStart; x < L.length; x++) if (markerAt(x, n)) m.push(x);
    return m;
  };
  for (let n = 1; n <= GATHAS; n++) {
    const ms = markersOf(n).filter((x) => x > lastEnd);
    let first = ms[0] ?? -1;
    let j = -1;
    if (first >= 0) {
      for (let x = first - 1; x > lastEnd && first - x <= 7; x--) {
        if (!(isDash(x) && nonblank(x + 1, first).length <= 5)) continue;
        // When the previous commentary's closing number is known, the introduction begins right
        // after it; a dash far from it belongs to a verse quoted inside the commentary.
        const prevClose = n > 1 ? closeMarker[n - 2] : null;
        if (prevClose !== null && prevClose !== undefined && nonblank(prevClose + 1, x).length > 10) continue;
        j = x;
        break;
      }
    }
    let vsN: number;
    let veN: number;
    if (j >= 0) {
      vsN = j + 1;
      veN = first;
      closeMarker.push(ms.length > 1 ? ms[ms.length - 1] : null);
    } else {
      // The verse carries no number; the first number found is the end of the commentary.
      unnumbered.push(n);
      const prevClose = n > 1 ? Math.max(closeMarker[n - 2] ?? 0, verseEnd[n - 2]) : mainStart - 1;
      let x = n === 1 ? mainStart : prevClose + 1;
      while (x < L.length && !isDash(x)) x++;
      j = x;
      vsN = j + 1;
      veN = vsN;
      while (blank(veN)) veN++;
      vsN = veN;
      // The verse ends at a line closing with "||", or with "|" when a blank line follows.
      const verseEndsAt = (y: number) => /\|\|\s*$/.test(L[y]) || (/\|\s*$/.test(L[y]) && blank(y + 1));
      while (!verseEndsAt(veN) && veN - vsN < 5) veN++;
      if (!verseEndsAt(veN)) throw new Error(`mm.${n}: could not find the end of the verse`);
      if (first < 0 || first <= veN) throw new Error(`mm.${n}: no closing number after the verse`);
      closeMarker.push(first);
    }
    if (n > 1 && j <= verseEnd[n - 2]) throw new Error(`mm.${n}: introduction does not follow the previous verse`);
    dashLine.push(j);
    verseStart.push(vsN);
    verseEnd.push(veN);
    lastEnd = closeMarker[n - 1] ?? veN;
  }

  // Where each introduction begins. After a numbered commentary it is exactly the lines after the
  // closing number; otherwise the end of the commentary has to be inferred.
  const introStart: number[] = [mainStart];
  const inferred: number[] = [];
  for (let n = 2; n <= GATHAS; n++) {
    const prevClose = closeMarker[n - 2];
    if (prevClose !== null) {
      let x = prevClose + 1;
      while (blank(x)) x++;
      introStart.push(x);
    } else {
      // No closing number: the introduction is taken to be the paragraph (up to the previous blank
      // line) that ends at the dash.
      inferred.push(n - 1);
      let x = dashLine[n - 1];
      while (x > verseEnd[n - 2] + 1 && !blank(x - 1)) x--;
      introStart.push(x);
    }
  }

  const lastClose = closeMarker[GATHAS - 1] ?? verseEnd[GATHAS - 1];
  for (let n = 1; n <= GATHAS; n++) {
    const commentaryEnd = n < GATHAS ? (closeMarker[n - 1] ?? introStart[n] - 1) : lastClose;
    const intro = nonblank(introStart[n - 1], dashLine[n - 1]);
    const commentary = nonblank(verseEnd[n - 1] + 1, commentaryEnd);
    segments.push({
      key: `mm.${n}`,
      kind: "root",
      n,
      introduction: block(flat(intro)),
      verse: block(stripNumber(flat(nonblank(verseStart[n - 1], verseEnd[n - 1])))),
      commentary: block(stripNumber(flat(commentary))),
    });
  }

  // Closing verses, colophon, and the verses appended after the rule.
  const tail = nonblank(lastClose + 1, L.length - 1);
  const colophonAt = tail.findIndex((l) => l.startsWith("iti śrīmahāprakāśaśiṣyasya"));
  if (colophonAt < 0) throw new Error("M00035: could not find the colophon");
  const ruleAt = tail.findIndex((l) => /^_{3,}$/.test(l.trim()));
  segments.push({ key: "mm.closing", kind: "colophon", n: 1, verse: block(flat(tail.slice(0, colophonAt))) });
  segments.push({
    key: "mm.colophon",
    kind: "colophon",
    verse: block(flat(tail.slice(colophonAt, ruleAt >= 0 ? ruleAt : undefined))),
  });
  if (ruleAt >= 0) segments.push({ key: "mm.appended", kind: "colophon", n: 2, verse: block(flat(tail.slice(ruleAt + 1))) });

  return { header, segments, report: { commentaryEndInferred: inferred, verseUnnumbered: unnumbered } };
}
