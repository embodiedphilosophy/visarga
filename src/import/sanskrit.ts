/**
 * Importer for the Muktabodha e-text M00350 (KSTS III, ed. J. C. Chatterji, 1911).
 *
 * Turns the plain text into structured segments: for each sūtra, its introductory sentence,
 * the sūtra line, and Kṣemarāja's Sanskrit commentary. Bracketed manuscript readings become an
 * apparatus; "##-" transcription gaps become […]; 1911 page numbers become anchors.
 * Nothing is invented: the only edits are the corrections listed in CORRECTIONS.
 */

export const SIGLA = ["k", "kh", "g", "ṅ"] as const;

export type NoteKind = "variant" | "ksts" | "gap-tail";

export interface NoteGroup {
  /** Manuscript sigla (k, kh, g, ṅ); null for the swallowed opening of a gap-tail. */
  sigla: string[] | null;
  text: string;
}

export interface Note {
  id: number;
  /** Character offset in the block text after which the note applies. */
  anchor: number;
  kind: NoteKind;
  groups: NoteGroup[];
  /** True when a transcription gap swallowed the end of the note: only its beginning survives. */
  truncated?: boolean;
  /** The bracket exactly as it stood in the e-text (whitespace normalised). */
  raw: string;
}

export interface Block {
  text: string;
  notes: Note[];
  /** Offsets in `text` where a […] gap marker was printed. */
  gaps: number[];
  /** 1911 page breaks: the page that begins at `offset`. */
  pages: { n: number; offset: number }[];
}

export interface Segment {
  key: string;
  kind: "opening" | "mangala" | "intro" | "root" | "colophon";
  n?: number;
  /** For texts divided into sections (the Nirṇaya's niḥṣyandas): the section, 1-based. */
  section?: number;
  /** Sentence introducing the sūtra (avataraṇikā), where there is one. */
  introduction?: Block;
  /** The sūtra or verse itself, without its printed number (see `n`). */
  verse?: Block;
  /** Kṣemarāja's Sanskrit commentary on the sūtra, as one block. */
  commentary?: Block;
}

export interface Correction {
  segment: string;
  kind: "emendation" | "restoration" | "page-number";
  from: string;
  to: string;
  note: string;
}

export interface ParsedEtext {
  /** The Muktabodha catalogue header that precedes page 1, kept verbatim. */
  header: string | null;
  /** A closing notice, if the copy carries one (some downloads do), kept verbatim and not printed. */
  footer: string | null;
  segments: Segment[];
  corrections: Correction[];
  /** The 20 transcription gaps, by segment key. The sūtra 11 damage is a restoration, not a gap. */
  gapCount: number;
}

const SIG = "(?:k|kh|g|ṅ)";
const SIGHEAD = new RegExp(`^(${SIG}(?:\\s*,\\s*${SIG})*)\\s*:\\s*`);
const GROUP_SPLIT = new RegExp(`\\s*;\\s*(?=${SIG}(?:\\s*,\\s*${SIG})*\\s*:)`);

const squash = (s: string) => s.replace(/\s+/g, " ").trim();

function parseGroups(content: string, orphan: boolean): NoteGroup[] {
  const parts = content.split(GROUP_SPLIT);
  return parts.map((part, idx) => {
    const m = SIGHEAD.exec(part);
    if (m) {
      return { sigla: m[1].split(",").map((s) => s.trim()), text: part.slice(m[0].length).trim() };
    }
    return { sigla: null, text: part.trim() };
  }).map((g, idx) => (orphan || idx >= 0 ? g : g));
}

/** The sūtra-11 line is damaged in the e-text; this is the general editor's restoration. */
const S11_RAW_DAMAGED =
  "ābhāsana [k: ābhāsamāna iti]-rakti-vimarśana##-\npana-vilāpanatastāni [k, g, ṅ: bījāvasthānatadvilāpaneti\npāṭhaḥ] || 11 ||";
const S11_RAW_RESTORED =
  "ābhāsana[k: ābhāsamāna iti]raktivimarśanabījāvasthāpanavilāpanatastāni[k, g, ṅ: bījāvasthānatadvilāpaneti pāṭhaḥ] || 11 ||";

export const CORRECTIONS: Correction[] = [
  {
    segment: "ph.mangala.1",
    kind: "emendation",
    from: "paramarthāvabhāsine",
    to: "paramārthāvabhāsine",
    note: "Emended by the general editor; the e-text omits the long ā.",
  },
  {
    segment: "ph.8",
    kind: "emendation",
    from: "sarvadarśanastitayaḥ",
    to: "sarvadarśanasthitayaḥ",
    note: "Emended by the general editor, as the commentary reads it.",
  },
  {
    segment: "ph.11",
    kind: "restoration",
    from: "ābhāsana…rakti-vimarśana##- pana-vilāpanatastāni",
    to: "ābhāsanaraktivimarśanabījāvasthāpanavilāpanatastāni",
    note: "The e-text line is damaged; restored by the general editor from the commentary and the readings recorded with it.",
  },
];

export interface ScanOptions {
  sutra: boolean;
}

export function scan(rawIn: string, opts: ScanOptions): Block {
  // Line-break hyphens: a hyphen that touches a word and ends the line (optionally with a
  // bracketed reading before the line break) joins the two halves of the word.
  let raw = rawIn.replace(/(?<=[^\s#])-[ \t]*(\[[^\]]*\])?[ \t]*\n/g, (_m, br: string | undefined) => br ?? "");
  const out: string[] = [];
  let text = "";
  const notes: Note[] = [];
  const gaps: number[] = [];
  const pages: { n: number; offset: number }[] = [];
  let id = 0;
  let i = 0;
  const trimmedLen = () => text.trimEnd().length;
  const pushSpace = () => {
    if (text.length > 0 && !text.endsWith(" ")) text += " ";
  };
  while (i < raw.length) {
    const c = raw[i];
    if (raw.startsWith("⟪p:", i)) {
      const j = raw.indexOf("⟫", i);
      pages.push({ n: Number(raw.slice(i + 3, j)), offset: text.length });
      i = j + 1;
      continue;
    }
    if (raw.startsWith("##-", i)) {
      gaps.push(text.length);
      text += "[…]";
      i += 3;
      const rest = raw.slice(i);
      const lb = rest.indexOf("[");
      const rb = rest.indexOf("]");
      if (rb !== -1 && (lb === -1 || rb < lb)) {
        const tailRaw = squash(rest.slice(0, rb).replace(/⟪p:\d+⟫/g, ""));
        notes.push({
          id: ++id,
          anchor: text.length,
          kind: "gap-tail",
          groups: parseGroups(tailRaw, true),
          raw: tailRaw,
        });
        i += rb + 1;
      }
      continue;
    }
    if (c === "[") {
      const close = raw.indexOf("]", i);
      const nested = raw.indexOf("[", i + 1);
      if (close === -1 || (nested !== -1 && nested < close)) {
        // A transcription gap can swallow the closing bracket (sūtra 7, KSTS p. 15). The note then
        // runs up to the gap and is marked truncated.
        const gapAt = raw.indexOf("##-", i + 1);
        const limit = Math.min(...[close, nested].filter((x) => x !== -1), Infinity);
        if (gapAt !== -1 && gapAt < limit) {
          const content = squash(raw.slice(i + 1, gapAt).replace(/⟪p:\d+⟫/g, ""));
          notes.push({
            id: ++id,
            anchor: trimmedLen(),
            kind: "ksts",
            groups: [{ sigla: null, text: `${content} […]` }],
            truncated: true,
            raw: content,
          });
          i = gapAt;
          continue;
        }
        throw new Error(`Unbalanced bracket near: ${raw.slice(i, i + 80)}`);
      }
      const content = squash(raw.slice(i + 1, close).replace(/⟪p:\d+⟫/g, ""));
      const isVariant = SIGHEAD.test(content);
      notes.push({
        id: ++id,
        anchor: trimmedLen(),
        kind: isVariant ? "variant" : "ksts",
        groups: isVariant ? parseGroups(content, false) : [{ sigla: null, text: content }],
        raw: content,
      });
      i = close + 1;
      continue;
    }
    if (c === "]") throw new Error(`Stray "]" near: ${raw.slice(Math.max(0, i - 60), i + 20)}`);
    if (/\s/.test(c)) {
      pushSpace();
      i++;
      continue;
    }
    if (opts.sutra && c === "-") {
      i++;
      continue;
    }
    text += c;
    i++;
  }
  void out;
  // Trim, keeping anchors and offsets in range.
  const lead = text.length - text.trimStart().length;
  const trimmed = text.trim();
  const shift = (n: number) => Math.min(Math.max(n - lead, 0), trimmed.length);
  return {
    text: trimmed,
    notes: notes.map((n) => ({ ...n, anchor: shift(n.anchor) })),
    gaps: gaps.map(shift),
    pages: pages.map((p) => ({ n: p.n, offset: shift(p.offset) })),
  };
}

/**
 * How each sūtra begins, with hyphens and spaces removed. Some copies of the e-text run the
 * introductory sentence into the sūtra without a blank line, so the sūtra is located by its words.
 */
const SUTRA_STARTS: Record<number, string> = {
  1: "citiḥsvatantrā", 2: "svecchayāsvabhittau", 3: "tannānāanurūpa", 4: "citisaṃkocātmā",
  5: "citirevacetanapadād", 6: "tanmayomāyāpramātā", 7: "sacaikodvirūpas", 8: "tadbhūmikāḥ",
  9: "cidvattacchaktisaṃkocāt", 10: "tathāpitadvatpañcakṛtyāni", 11: "ābhāsana",
  12: "tadaparijñāne", 13: "tatparijñāne", 14: "citivahniravarohapade", 15: "balalābhe",
  16: "cidānandalābhe", 17: "madhyavikāsāccidānanda", 18: "vikalpakṣayaśaktisaṃkoca",
  19: "samādhisaṃskāravati", 20: "tadāprakāśānandasāra",
};
const squashKey = (lines: string[]) => lines.map(stripSentinel).join("").replace(/[-\s]/g, "");

/** Sūtra 2 breaks mid-word across two lines in the e-text, without a hyphen. */
function fixSutraMidWordBreak(raw: string): string {
  return raw.replace("viśvamunmī\nlayati", "viśvamunmīlayati");
}

interface Prepared {
  blocks: string[][];
  corrections: Correction[];
  header: string | null;
  footer: string | null;
}

const PAGE_LINE = /^p\.\s*(\d+)\)\s*$/;
const FOOTER = /\n*E-texts may be viewed only online or downloaded for private\s+study\.\s*$/;

function prepare(source: string): Prepared {
  let text = source.normalize("NFC").replace(/\r|\f/g, "");
  let header: string | null = null;
  const first = /^p\.\s*1\)\s*$/m.exec(text);
  if (first && first.index > 0 && /MUKTABODHA/.test(text.slice(0, first.index))) {
    header = text
      .slice(0, first.index)
      .split("\n")
      .filter((l) => !/^#+\s*$/.test(l.trim()))
      .map((l) => l.trim())
      .filter(Boolean)
      .join("\n");
    text = text.slice(first.index);
  }
  const fm = FOOTER.exec(text);
  const footer = fm ? squash(fm[0]) : null;
  if (fm) text = text.slice(0, fm.index);
  // A closing "||" can wrap onto a line of its own (verse 2 of the opening); rejoin it.
  const lines = text
    .replace(/\n[ \t]*\|\|[ \t]*(?=\n)/g, " ||")
    .split("\n")
    .map((l) => l.replace(/\s+$/, ""));
  // Page numbers, with the one corrupted heading (8 for 26) repaired.
  const markers = lines.map((l, idx) => ({ idx, m: PAGE_LINE.exec(l) })).filter((x) => x.m);
  const nums = markers.map((x) => Number(x.m![1]));
  const corrections: Correction[] = [];
  for (let k = 1; k < nums.length - 1; k++) {
    if (nums[k] !== nums[k - 1] + 1 && nums[k + 1] === nums[k - 1] + 2) {
      corrections.push({
        segment: "pages",
        kind: "page-number",
        from: `p. ${nums[k]})`,
        to: `p. ${nums[k - 1] + 1})`,
        note: "The e-text page heading is corrupted; repaired from the sequence of page numbers.",
      });
      nums[k] = nums[k - 1] + 1;
    }
  }
  const fixed = new Map<number, number>();
  markers.forEach((x, k) => fixed.set(x.idx, nums[k]));

  const blocks: string[][] = [];
  let cur: string[] = [];
  let pending: number | null = 1;
  const flush = () => {
    if (cur.length) blocks.push(cur);
    cur = [];
  };
  for (let idx = 0; idx < lines.length; idx++) {
    const l = lines[idx];
    if (fixed.has(idx)) {
      flush();
      pending = fixed.get(idx)!;
      continue;
    }
    if (l.trim() === "") {
      flush();
      continue;
    }
    if (cur.length === 0 && pending !== null) {
      cur.push(`⟪p:${pending}⟫${l}`);
      pending = null;
    } else {
      cur.push(l);
    }
    // A printed verse number closes the block even if the copy has no blank line after it.
    if (/\|\|\s*\d+\s*\|\|\s*$/.test(l) || /iti śivam \|\|\s*$/.test(l)) flush();
  }
  flush();
  return { blocks, corrections, footer, header };
}

const stripSentinel = (s: string) => s.replace(/⟪p:\d+⟫/g, "");
const lastLine = (b: string[]) => stripSentinel(b[b.length - 1]);
const endsWithNumber = (b: string[], n: number) => new RegExp(`\\|\\|\\s*${n}\\s*\\|\\|\\s*$`).test(lastLine(b));
const joinBlocks = (bs: string[][]) => bs.map((b) => b.join("\n")).join("\n");

/** Remove a printed "|| N ||" verse number from the end of a block; keeps anchors in range. */
function stripNumber(b: Block): Block {
  const m = /\s*\|\|\s*\d+\s*\|\|$/.exec(b.text);
  if (!m) return b;
  const text = b.text.slice(0, m.index).trimEnd();
  const clamp = (n: number) => Math.min(n, text.length);
  return {
    text,
    notes: b.notes.map((x) => ({ ...x, anchor: clamp(x.anchor) })),
    gaps: b.gaps.map(clamp),
    pages: b.pages.map((x) => ({ ...x, offset: clamp(x.offset) })),
  };
}

function scanAt(key: string, raw: string, opts: ScanOptions): Block {
  try {
    return scan(raw, opts);
  } catch (e) {
    throw new Error(`${key}: ${(e as Error).message}`);
  }
}

export function parseEtext(source: string): ParsedEtext {
  const { blocks, corrections: pageCorrections, footer, header } = prepare(source);
  const segments: Segment[] = [];
  let p = 0;

  // Opening: "oṃ namo maṅgalamūrtaye | atha pratyabhijñāhṛdayam |"
  const openingBlocks: string[][] = [];
  while (!endsWithNumber(blocks[p], 1)) openingBlocks.push(blocks[p++]);
  segments.push({ key: "ph.opening", kind: "opening", verse: scan(joinBlocks(openingBlocks), { sutra: false }) });

  // Verse 1 (opening verse), verse 2.
  const v1raw = blocks[p++].join("\n").replace("paramarthāvabhāsine", "paramārthāvabhāsine");
  segments.push({ key: "ph.mangala.1", kind: "mangala", n: 1, verse: scan(v1raw, { sutra: false }) });
  if (!endsWithNumber(blocks[p], 2)) throw new Error("Expected the second maṅgala verse");
  segments.push({ key: "ph.mangala.2", kind: "mangala", n: 2, verse: scan(blocks[p++].join("\n"), { sutra: false }) });

  // Introductory paragraph, up to the sentence that introduces sūtra 1.
  const introBlocks: string[][] = [];
  while (!stripSentinel(blocks[p][0]).startsWith("tatra svātmadevatāyā")) introBlocks.push(blocks[p++]);
  segments.push({ key: "ph.intro", kind: "intro", verse: scan(joinBlocks(introBlocks), { sutra: false }) });

  for (let n = 1; n <= 20; n++) {
    const chunk: string[][] = [];
    do {
      chunk.push(blocks[p]);
    } while (!endsWithNumber(blocks[p++], n));
    const chunkLines = chunk.flat();
    let k = 0;
    while (k < chunkLines.length && !squashKey(chunkLines.slice(k)).startsWith(SUTRA_STARTS[n])) k++;
    if (k === chunkLines.length) throw new Error(`ph.${n}: could not find where the sūtra begins`);
    const introduction: string[][] = k > 0 ? [chunkLines.slice(0, k)] : [];
    let sutraRaw = chunkLines.slice(k).join("\n");
    if (n === 2) sutraRaw = fixSutraMidWordBreak(sutraRaw);
    if (n === 8) sutraRaw = sutraRaw.replace("sarvadarśanastitayaḥ", "sarvadarśanasthitayaḥ");
    if (n === 11) {
      const plain = stripSentinel(sutraRaw);
      if (plain !== S11_RAW_DAMAGED) throw new Error("Sūtra 11 e-text line is not the damaged form we expected");
      sutraRaw = sutraRaw.replace(plain, S11_RAW_RESTORED);
      // keep the page sentinel, if any, at the front
    }
    const commentary: string[][] = [];
    const isEnd = (b: string[]) => (n === 20 ? /iti śivam \|\|\s*$/.test(lastLine(b)) : endsWithNumber(b, n));
    while (true) {
      const b = blocks[p++];
      commentary.push(b);
      if (isEnd(b)) break;
    }
    const commentaryRaw = joinBlocks(commentary);
    const seg: Segment = {
      key: `ph.${n}`,
      kind: "root",
      n,
      verse: scanAt(`ph.${n} verse`, sutraRaw, { sutra: true }),
      commentary: scanAt(`ph.${n} commentary`, commentaryRaw, { sutra: false }),
    };
    if (introduction.length) seg.introduction = scanAt(`ph.${n} introduction`, joinBlocks(introduction), { sutra: false });
    segments.push(seg);
  }

  // Closing verses and colophon.
  // The closing verses, the closing line and the scribe's line each end in "||".
  const tailLines = blocks.slice(p).flat();
  const pieces: string[][] = [];
  let curPiece: string[] = [];
  for (const l of tailLines) {
    curPiece.push(l);
    if (/\|\|\s*$/.test(l)) {
      pieces.push(curPiece);
      curPiece = [];
    }
  }
  if (curPiece.length || pieces.length !== 4) {
    throw new Error(`Expected 4 closing pieces (2 verses, closing line, scribe's line); found ${pieces.length}`);
  }
  const piece = (i: number) => pieces[i].join("\n");
  segments.push({ key: "ph.colophon.1", kind: "colophon", n: 1, verse: scan(piece(0), { sutra: false }) });
  segments.push({ key: "ph.colophon.2", kind: "colophon", n: 2, verse: scan(piece(1), { sutra: false }) });
  segments.push({ key: "ph.colophon", kind: "colophon", verse: scan(`${piece(2)}\n${piece(3)}`, { sutra: false }) });

  for (const sg of segments) {
    if (sg.verse) sg.verse = stripNumber(sg.verse);
    if (sg.commentary) sg.commentary = stripNumber(sg.commentary);
  }

  let gapCount = 0;
  for (const s of segments) for (const b of [s.introduction, s.verse, s.commentary]) if (b) gapCount += b.gaps.length;

  return { header, footer, segments, corrections: [...CORRECTIONS, ...pageCorrections], gapCount };
}

/** Gaps per segment key, for reporting and tests. */
export function gapsBySegment(parsed: ParsedEtext): Record<string, number> {
  const res: Record<string, number> = {};
  for (const s of parsed.segments) {
    const n = [s.introduction, s.verse, s.commentary].reduce((a, b) => a + (b ? b.gaps.length : 0), 0);
    if (n) res[s.key] = n;
  }
  return res;
}
