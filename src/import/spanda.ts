/**
 * Importer for the Muktabodha e-text M00163: the Spandakārikā with Kṣemarāja's Spanda-nirṇaya
 * (Kashmir Series of Texts and Studies no. 42, ed. M. K. Shastri, Srinagar, 1925).
 *
 * The text is three niḥṣyandas of 25, 7 and 19 kārikās, numbered afresh in each, each kārikā followed by
 * Kṣemarāja's commentary. A fourth, closing niḥṣyanda (two verses with commentary, then six verses of
 * conclusion) is kept as one block. Pages are `N)` lines. The same `##-` gaps and `[k: … pāṭhaḥ |]`
 * readings occur as in M00350, and are handled by the shared scanner.
 *
 * The text is split into blank-line blocks and the verses are found by their printed numbers, in order.
 * Anything that is guessed is listed in `report`.
 */
import { scan, type Block, type Segment } from "./sanskrit";

export interface ParsedSpanda {
  header: string;
  segments: Segment[];
  report: {
    /** Kārikās whose verse shares a block with commentary before it, so the verse start was inferred. */
    verseRunIn: string[];
    /** Kārikās whose verse is longer than 4 lines, which usually means something was swept in. */
    longVerses: string[];
    /** Kārikās whose commentary does not end with its own printed number. */
    noClosingNumber: string[];
    /** Verses printed together, with one commentary after the last (so the earlier ones have none). */
    groupedVerses: string[];
    gapCount: number;
  };
}

const SECTIONS = [25, 7, 19];
const PAGE = /^(\d+)\)\s*$/;
const COLOPHON = /ni[ḥṣ]ṣ?yandaḥ\s*\|\|\s*\d\s*\|\|\s*$/;
const numRe = (n: number) => new RegExp(`\\|\\|\\s*${n}\\s*\\|\\|`);

const empty: Block = { text: "", notes: [], gaps: [], pages: [] };

export function parseSpanda(source: string): ParsedSpanda {
  const text = source.normalize("NFC").replace(/\r|\f/g, "");
  const all = text.split("\n").map((l) => l.replace(/\s+$/, ""));
  let rules = 0;
  let start = 0;
  for (let i = 0; i < all.length; i++) {
    if (/^#{20,}$/.test(all[i]) && ++rules === 2) { start = i + 1; break; }
  }
  if (rules < 2) throw new Error("M00163: could not find the Muktabodha header");
  const header = all.slice(0, start).join("\n").trim();

  // Page markers become sentinels at the start of the next line of text.
  const lines: string[] = [];
  let pending = "";
  let joinNext = false; // a page break fell in the middle of a half-verse: do not start a new block
  const body0 = all.slice(start);
  for (let li = 0; li < body0.length; li++) {
    const l = body0[li];
    const m = PAGE.exec(l);
    if (m) {
      pending += `⟪p:${m[1]}⟫`;
      // blank, marker, blank, and the text before ends in a single bar: the verse continues on the next page.
      let prev = lines.length - 1;
      while (prev >= 0 && lines[prev] === "") prev--;
      if (prev >= 0 && /(?<!\|)\|\s*$/.test(lines[prev].replace(/⟪p:\d+⟫/g, ""))) {
        while (lines.length && lines[lines.length - 1] === "") lines.pop();
        joinNext = true;
      }
      continue;
    }
    if (l.trim() === "") { if (!joinNext) lines.push(""); continue; }
    joinNext = false;
    lines.push(pending + l);
    pending = "";
  }

  // Blocks of consecutive non-blank lines.
  const blocks: string[][] = [];
  let cur: string[] = [];
  for (const l of lines) {
    if (l === "") { if (cur.length) blocks.push(cur), (cur = []); } else cur.push(l);
  }
  if (cur.length) blocks.push(cur);
  const bt = (b: string[]) => b.join("\n");
  const body = (b: string[]) => scan(bt(b), { sutra: false });
  const blk = (bs: string[][]): Block => (bs.length ? body(bs.flat()) : empty);

  const report: ParsedSpanda["report"] = { verseRunIn: [], longVerses: [], noClosingNumber: [], groupedVerses: [], gapCount: 0 };
  const segments: Segment[] = [];

  // Front matter: find the title "spandanirṇayaḥ" block and the three opening verses.
  const titleIdx = blocks.findIndex((b) => /spandanirṇayaḥ/.test(bt(b)) && bt(b).length < 60);
  if (titleIdx < 0) throw new Error("M00163: title not found");
  const publishers = blocks.slice(0, titleIdx);
  segments.push({ key: "sp.front", kind: "opening", verse: blk(publishers) });
  const afterTitle = titleIdx + 1;

  let i = afterTitle;
  // Skip the byline block "śrīkṣemarājaviracitaḥ |".
  if (/viracitaḥ/.test(bt(blocks[i])) && bt(blocks[i]).length < 60) i++;

  // Opening verses of Kṣemarāja: numbered 1, 2, 3.
  for (let n = 1; n <= 3; n++) {
    const j = blocks.findIndex((b, k) => k >= i && numRe(n).test(bt(b)));
    if (j < 0) throw new Error(`M00163: opening verse ${n} not found`);
    segments.push({ key: `sp.mangala.${n}`, kind: "mangala", n, verse: blk(blocks.slice(i, j + 1)) });
    i = j + 1;
  }

  // Printed numbers that are known to be wrong in the source. In section 3 the commentary on kārikā 16
  // closes with "|| 17 ||" (the real 17 follows, with no commentary: "asya ślokasya ṭīkā na labdhā").
  const SKIP_FIRST: Record<string, number> = { "3.17": 1 };
  const CLOSER_AS: Record<string, number> = { "3.16": 17 };

  interface At { sec: number; n: number; block: number }
  const marks: At[] = [];
  let from = i;
  const epilogueAt = blocks.findIndex((b, k) => k >= i && /^(?:⟪p:\d+⟫)*atha caturtho ni[ḥṣ]ṣ?yandaḥ/.test(bt(b)));
  if (epilogueAt < 0) throw new Error("M00163: fourth niḥṣyanda not found");
  for (let sec = 1; sec <= 3; sec++) {
    for (let n = 1; n <= SECTIONS[sec - 1]; n++) {
      const key = `${sec}.${n}`;
      let skip = SKIP_FIRST[key] ?? 0;
      const j = blocks.findIndex((b, k) => {
        if (k < from || k >= epilogueAt || !numRe(n).test(bt(b)) || COLOPHON.test(bt(b))) return false;
        return skip-- <= 0;
      });
      if (j < 0) throw new Error(`M00163: kārikā ${key} not found`);
      marks.push({ sec, n, block: j });
      from = j + 1;
    }
  }

  // Split a verse block at its number. Blocks longer than four lines carry a run-in sentence before the
  // verse (the verse is then its last two lines).
  const splitVerse = (b: string[], n: number) => {
    const joined = bt(b);
    const m = numRe(n).exec(joined)!;
    // The printed number is not part of the verse; it is recorded as `n`.
    const upto = joined.slice(0, m.index).replace(/[ \t]+$/, "").split("\n");
    const rest = joined.slice(m.index + m[0].length).replace(/^[ \t]*\n?/, "");
    const runIn = upto.length > 4 ? upto.slice(0, upto.length - 2) : [];
    return { runIn, verse: upto.slice(runIn.length), rest };
  };

  const isColophon = (b: string[]) => COLOPHON.test(bt(b)) || /^(?:⟪p:\d+⟫)*iti śrīspandanirṇaye/.test(bt(b));
  const sectionColophon: Record<number, Block> = {};
  let carry = ""; // text that belongs to the next kārikā's introduction
  let regionStart = i; // first block not yet used, for section introductions

  for (let k = 0; k < marks.length; k++) {
    const m = marks[k];
    const key = `sp.${m.sec}.${m.n}`;
    const { runIn, verse, rest } = splitVerse(blocks[m.block], m.n);
    // The first kārikā of a section: everything since the last section end is the section's introduction.
    let intro = carry;
    if (m.n === 1) {
      const pre = blocks.slice(regionStart, m.block).map(bt).join("\n\n");
      segments.push({ key: `sp.${m.sec}.intro`, kind: "intro", section: m.sec, verse: scan([pre, runIn.join("\n")].filter(Boolean).join("\n\n"), { sutra: false }) });
      intro = "";
    } else if (runIn.length) {
      intro = [intro, runIn.join("\n")].filter(Boolean).join("\n\n");
      report.verseRunIn.push(key);
    }
    if (verse.length > 4) report.longVerses.push(key);

    // The region after the verse, up to the next verse block.
    const nextBlock = k + 1 < marks.length ? marks[k + 1].block : epilogueAt;
    const endOfSection = k + 1 === marks.length || marks[k + 1].sec !== m.sec;
    let regionBlocks = blocks.slice(m.block + 1, nextBlock);
    let after: string[][] = [];
    if (endOfSection) {
      const c = regionBlocks.findIndex(isColophon);
      if (c >= 0) {
        sectionColophon[m.sec] = scan(regionBlocks.slice(c).filter(isColophon).map(bt).join("\n"), { sutra: false });
        // Whatever follows the colophon (the next section's heading and overview) is that section's introduction.
        after = regionBlocks.slice(c).filter((b) => !isColophon(b));
        regionBlocks = regionBlocks.slice(0, c);
      }
    }
    const regionText = [rest, ...regionBlocks.map(bt)].filter((x) => x.trim()).join("\n\n");

    // The commentary ends at its own printed number; what follows introduces the next kārikā.
    const want = CLOSER_AS[`${m.sec}.${m.n}`] ?? m.n;
    const re = new RegExp(`\\|\\|\\s*${want}\\s*\\|\\|(?:\\s*iti\\s*\\|)?`, "g");
    let last: RegExpExecArray | null = null;
    for (let x = re.exec(regionText); x; x = re.exec(regionText)) last = x;
    let commentaryRaw = regionText;
    carry = "";
    if (last) {
      commentaryRaw = regionText.slice(0, last.index);
      carry = regionText.slice(last.index + last[0].length).trim();
    } else if (regionText.trim()) {
      report.noClosingNumber.push(key);
    }
    if (endOfSection) {
      regionStart = after.length ? m.block + 1 + (regionBlocks.length + 1) : nextBlock; // section intro is rebuilt below
      carry = "";
    }
    const seg: Segment = { key, kind: "root", n: m.n, section: m.sec, verse: scan(verse.join("\n"), { sutra: false }), commentary: commentaryRaw.trim() ? scan(commentaryRaw, { sutra: false }) : empty };
    if (intro.trim()) seg.introduction = scan(intro, { sutra: false });
    if (!commentaryRaw.trim()) report.groupedVerses.push(key);
    segments.push(seg);
    if (endOfSection) {
      // The next section's introduction starts at the block after this section's colophon.
      const c = blocks.findIndex((b, bi) => bi > m.block && isColophon(b));
      regionStart = c >= 0 ? c + 1 : nextBlock;
    }
  }

  // The closing niḥṣyanda and the colophon, kept whole.
  const tail = blocks.slice(epilogueAt);
  const colI = tail.findIndex((b) => /samāpto'yaṃ śrīspandanirṇayaḥ/.test(bt(b)));
  segments.push({ key: "sp.4", kind: "intro", section: 4, verse: blk(colI >= 0 ? tail.slice(0, colI) : tail) });
  if (colI >= 0) segments.push({ key: "sp.colophon", kind: "colophon", verse: blk(tail.slice(colI)) });
  for (const sec of [1, 2, 3]) {
    if (sectionColophon[sec]) segments.push({ key: `sp.${sec}.end`, kind: "colophon", section: sec, verse: sectionColophon[sec] });
  }
  report.gapCount = segments.reduce((a, s) => a + [s.verse, s.commentary, s.introduction].reduce((b, x) => b + (x?.gaps.length ?? 0), 0), 0);
  return { header, segments, report };
}
