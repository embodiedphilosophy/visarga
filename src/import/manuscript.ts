/**
 * Importer for the Heart of Recognition manuscript (Edition 1.0, 27 Oct 2026), the general editor's
 * own file. Reads the Markdown headings the manuscript asks to be kept, and turns emphasis into rich
 * text runs. The English is never reworded: the only change is that *…* and **…** become runs.
 */

export interface Run {
  t: string;
  em?: true;
  strong?: true;
}
export type Para = Run[];
/** A quoted verse: its lines, each a list of runs. */
export interface Verse {
  verse: Para[];
}
export type Block = Para | Verse;
export const isVerse = (b: Block): b is Verse => !Array.isArray(b);

/** Markdown emphasis → runs. */
export function runs(md: string): Para {
  const out: Run[] = [];
  for (const part of md.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/)) {
    if (!part) continue;
    if (part.startsWith("**")) out.push({ t: part.slice(2, -2), strong: true });
    else if (part.startsWith("*")) out.push({ t: part.slice(1, -1), em: true });
    else out.push({ t: part });
  }
  return out;
}
export const plain = (p: Para) => p.map((r) => r.t).join("");

/** Split a list of runs at a separator, keeping emphasis that spans the break. */
function splitRuns(p: Para, sep: string): Para[] {
  const lines: Para[] = [[]];
  for (const r of p) {
    const parts = r.t.split(sep);
    parts.forEach((piece, i) => {
      if (i > 0) lines.push([]);
      if (piece) lines[lines.length - 1].push({ ...r, t: piece });
    });
  }
  return lines;
}

const block = (line: string): Block =>
  line.startsWith("[verse] ") ? { verse: splitRuns(runs(line.slice(8)), " / ") } : runs(line);

export interface Sutra {
  n: number;
  movement: number;
  /** IAST with compounds divided, exactly as in the manuscript. */
  transliteration: string;
  rendering: Para;
  /** The editor's reading (collapsed by default in the reader). */
  reading: Para[];
  /** Parallel passages, one line. */
  loci: Para;
  /** Kṣemarāja's vṛtti in English: paragraphs and quoted verses. */
  commentary: Block[];
}

export interface ParsedManuscript {
  title: Record<string, string>;
  copyright: Para[];
  invocation: { transliteration: string; translation: Para; attribution: Para };
  /** About this edition, Preface, On the text and the translations, How this edition is arranged, Abbreviations. */
  introduction: { heading: string; level: 2 | 3; blocks: Para[] }[];
  abbreviations: { abbr: string; meaning: Para }[];
  opening: { invocationLine: Para; lead: Para; verse2: { sanskrit: string[]; english: Para[] }; intro: Para };
  movements: { n: number; title: string; sutras: [number, number]; description: Para }[];
  sutras: Sutra[];
  closing: { verses: Para[][]; complete: Para; colophon: Para };
  glossary: { term: string; definition: Para }[];
  notesOnPrinting: { heading: string; blocks: Para[] }[];
  /** Material kept but not published in Phase 1. */
  unpublished: { heading: string; blocks: Block[] }[];
}

const lines = (md: string) => md.replace(/\r/g, "").split("\n");

/** Split into [heading level, title, body lines] chunks. */
function chunks(md: string) {
  const out: { level: number; title: string; body: string[] }[] = [];
  let cur: { level: number; title: string; body: string[] } | null = null;
  for (const l of lines(md)) {
    const m = /^(#{1,3}) (.*)$/.exec(l);
    if (m) {
      cur = { level: m[1].length, title: m[2].trim(), body: [] };
      out.push(cur);
    } else if (cur) cur.body.push(l);
  }
  return out;
}
const paras = (body: string[]) => body.map((l) => l.trim()).filter(Boolean);

export function parseManuscript(md: string): ParsedManuscript {
  const all = chunks(md);
  const by = (title: string) => {
    const c = all.find((x) => x.title === title);
    if (!c) throw new Error(`Manuscript: missing heading "${title}"`);
    return c;
  };

  // Title page: "Key: value" lines.
  const title: Record<string, string> = {};
  for (const l of paras(by("Title page").body)) {
    const m = /^([A-Za-z ]+): (.*)$/.exec(l);
    if (m) title[m[1].toLowerCase()] = m[2];
  }
  const copyright = paras(by("Copyright page").body).map(runs);

  const inv: Record<string, string> = {};
  for (const l of paras(by("Invocation").body)) {
    const m = /^(Transliteration|Translation|Attribution): (.*)$/.exec(l);
    if (m) inv[m[1].toLowerCase()] = m[2];
  }
  if (!inv.transliteration || !inv.translation) throw new Error("Manuscript: the invocation is incomplete");
  const invocation = { transliteration: inv.transliteration, translation: runs(inv.translation), attribution: runs(inv.attribution ?? "") };

  const introduction = ["About this edition", "Preface", "On the text and the translations", "How this edition is arranged", "Abbreviations"].map((h) => {
    const c = by(h);
    return { heading: h, level: c.level as 2 | 3, blocks: paras(c.body).map(runs) };
  });
  const abbreviations = paras(by("Abbreviations").body).map((l) => {
    const m = /^(.*?) — (.*)$/.exec(l);
    if (!m) throw new Error(`Manuscript: bad abbreviation line: ${l}`);
    return { abbr: m[1], meaning: runs(m[2]) };
  });

  // Kṣemarāja's opening: the line, a lead-in, verse 2 with its English, and the translated introduction.
  const o = paras(by("Kṣemarāja’s opening").body);
  const verseLine = o.find((l) => l.startsWith("[verse] "))!;
  const vparts = verseLine.slice(8).split(" / ");
  if (vparts.length !== 4) throw new Error("Manuscript: verse 2 should have 2 Sanskrit and 2 English lines");
  const opening = {
    invocationLine: runs(o[0]),
    lead: runs(o[1]),
    verse2: { sanskrit: vparts.slice(0, 2), english: vparts.slice(2).map(runs) },
    intro: runs(o[o.length - 1]),
  };

  // Movements and sūtras.
  const movements: ParsedManuscript["movements"] = [];
  const sutras: Sutra[] = [];
  let movement = 0;
  for (const c of all) {
    const mv = /^(First|Second|Third|Fourth|Fifth) Movement: (.*) \(Sūtras (\d+)–(\d+)\)$/.exec(c.title);
    if (mv) {
      movement++;
      movements.push({ n: movement, title: mv[2], sutras: [Number(mv[3]), Number(mv[4])], description: runs(paras(c.body).join(" ")) });
      continue;
    }
    const su = /^Sūtra (\d+)$/.exec(c.title);
    if (!su) continue;
    const fields: Record<string, string[]> = {};
    let field = "";
    for (const l of c.body) {
      const f = /^\*\*(Transliteration|Rendering|Reading|Loci|Commentary):\*\*\s*(.*)$/.exec(l.trim());
      if (f) {
        field = f[1];
        fields[field] = f[2] ? [f[2]] : [];
      } else if (field && l.trim()) fields[field].push(l.trim());
    }
    for (const k of ["Transliteration", "Rendering", "Reading", "Loci", "Commentary"]) {
      if (!fields[k]?.length) throw new Error(`Manuscript: Sūtra ${su[1]} has no ${k}`);
    }
    sutras.push({
      n: Number(su[1]),
      movement,
      transliteration: fields.Transliteration[0],
      rendering: runs(fields.Rendering[0]),
      reading: fields.Reading.map(runs),
      loci: runs(fields.Loci[0]),
      commentary: fields.Commentary.map(block),
    });
  }

  // Closing verses and colophon.
  const cl = paras(by("Kṣemarāja’s closing verses").body);
  const closing = {
    verses: cl.filter((l) => l.startsWith("[verse] ")).map((l) => splitRuns(runs(l.slice(8)), " / ")),
    complete: runs(cl.find((l) => l.includes("is complete"))!),
    colophon: runs(cl.find((l) => l.startsWith("Composed by"))!),
  };

  const glossary = paras(by("Glossary").body).map((l) => {
    const m = /^\*\*(.*?)\.\*\* (.*)$/.exec(l);
    if (!m) throw new Error(`Manuscript: bad glossary entry: ${l.slice(0, 40)}`);
    return { term: m[1], definition: runs(m[2]) };
  });

  const notesOnPrinting = ["Notes on this printing", "The Sanskrit", "The English"].map((h) => ({
    heading: h,
    blocks: paras(by(h).body).map(runs),
  }));

  // Kept in the file, not published in Phase 1.
  const unpublished = ["A Turning Inward", "Closing", "A Catena of Primary Loci", "A Practitioner’s Appendix", "A Map of the Twenty"].map((h) => ({
    heading: h,
    blocks: paras(by(h).body).map(block),
  }));

  if (sutras.length !== 20) throw new Error(`Manuscript: expected 20 sūtras, found ${sutras.length}`);
  if (movements.length !== 5) throw new Error(`Manuscript: expected 5 movements, found ${movements.length}`);
  return { title, copyright, invocation, introduction, abbreviations, opening, movements, sutras, closing, glossary, notesOnPrinting, unpublished };
}
