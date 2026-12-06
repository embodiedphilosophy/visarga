/**
 * Importer for the Visarga translation of Abhinavagupta's Mālinīvijayavārttika, Kāṇḍa I (verses 1.1–1.1135),
 * saved as Markdown in content/source ("malinivijayavarttika-1-visarga-edition.md").
 *
 * Layout: "## Edition, sigla and format" (paragraphs and the sigla table); then divisions "## Kāṇḍa I, 1.1–1.14: title",
 * each holding sections "### Title (1.1–1.13)", each holding verses "**1.1**": Devanāgarī, italic IAST, English, then
 * "**Notes.**" (a paragraph, or a list) and any number of "**Apparatus** · id · kind, status" lines, each followed by a
 * YAML block (the same schema as the Vātūlanātha edition). "## Corrections register" holds one YAML block, and
 * "## Open questions for checking" a list.
 *
 * The English is never reworded: emphasis becomes runs and nothing else changes. The Sanskrit is checked: every
 * lemma must be found in its own verse, every correction in its verse, and the Devanāgarī must match the IAST.
 * Anything unexpected throws.
 */
import { parse as parseYaml } from "yaml";
import { plain, runs, type Para } from "./manuscript";
import { blocks, cells, devanagariMatches, items, readApparatus, type Block, type NoteItem, type VnApparatus, type VnCorrection } from "./vatulanatha";

export interface MvvVerse {
  n: number;
  devanagari: string;
  iast: string;
  iastRuns: Para;
  english: Para;
  notes: NoteItem[];
  apparatus: VnApparatus[];
}
export interface MvvSection {
  /** "Maṅgala and the teachers (1.1–1.13)": the heading as written. */
  title: string;
  verses: MvvVerse[];
}
export interface MvvDivision {
  /** "Kāṇḍa I, 1.1–1.14: maṅgala, the teachers and the root verse". */
  title: string;
  sections: MvvSection[];
}
export interface MvvUnit { devanagari: string; iast: string; iastRuns: Para; english: Para }
export type AboutItem = { kind: "p"; runs: Para } | { kind: "table"; rows: string[][] };
export interface ParsedMvv {
  title: string;
  about: AboutItem[];
  divisions: MvvDivision[];
  sigla: [string, string][];
  /** The colophon that closes the kāṇḍa. */
  colophon: MvvUnit;
  corrections: { intro: Para | null; source: string; items: VnCorrection[] };
  questions: NoteItem[];
  report: { verses: number; devanagariMismatch: string[]; lemmasNotFound: string[]; correctionsNotFound: string[] };
}

const DEVA = /[ऀ-ॿ]/;
/** Compare Sanskrit without spaces, hyphens, avagraha, danda, quotes or punctuation. */
const squash = (s: string) => s.replace(/[\s\-‐–—'’‘"“”()\[\]|,.;:?!…*/]/g, "").replace(/r̥/g, "ṛ");

function readUnit(bs: Block[], where: string): MvvUnit {
  if (bs.length !== 3) throw new Error(`Mālinīvijayavārttika ${where}: expected Devanāgarī, IAST and English`);
  const [d, i, e] = bs;
  if (d.kind !== "p" || !DEVA.test(d.text) || i.kind !== "p" || !/^\*[^*].*\*$/s.test(i.text) || e.kind !== "p" || DEVA.test(e.text)) throw new Error(`Mālinīvijayavārttika ${where}: expected Devanāgarī, IAST and English`);
  const iastRuns = runs(i.text.slice(1, -1));
  return { devanagari: d.text, iast: plain(iastRuns), iastRuns, english: runs(e.text) };
}

function readVerse(n: number, bs: Block[], where: string): MvvVerse {
  const [d, i, e] = [bs[0], bs[1], bs[2]];
  if (d?.kind !== "p" || !DEVA.test(d.text)) throw new Error(`Mālinīvijayavārttika ${where}: expected the Devanāgarī first`);
  if (i?.kind !== "p" || !/^\*[^*].*\*$/s.test(i.text) || DEVA.test(i.text)) throw new Error(`Mālinīvijayavārttika ${where}: expected the IAST second`);
  if (e?.kind !== "p" || DEVA.test(e.text) || /^\*\*(Notes|Apparatus)/.test(e.text)) throw new Error(`Mālinīvijayavārttika ${where}: expected the English third`);
  const iastRuns = runs(i.text.slice(1, -1));
  let k = 3;
  let notes: NoteItem[] = [];
  if (bs[k]?.kind === "p" && bs[k].text.startsWith("**Notes.**")) {
    const t = bs[k].text;
    if (t === "**Notes.**") {
      k++;
      const nb: Block[] = [];
      while (bs[k]?.kind === "li") nb.push(bs[k++]);
      if (!nb.length) throw new Error(`Mālinīvijayavārttika ${where}: “Notes.” with nothing under it`);
      notes = items(nb);
    } else {
      // the notes run on after the label, as one paragraph
      notes = [{ list: false, runs: runs(t.replace(/^\*\*Notes\.\*\*\s*/, "")) }];
      k++;
    }
  }
  const apparatus: VnApparatus[] = [];
  while (k < bs.length) {
    if (bs[k].kind !== "p" || !bs[k].text.startsWith("**Apparatus**") || bs[k + 1]?.kind !== "yaml") throw new Error(`Mālinīvijayavārttika ${where}: unexpected block “${bs[k].text.slice(0, 40)}”`);
    const a = readApparatus(bs[k].text, bs[k + 1].text);
    if (a.segment !== `mvv.1.${n}`) throw new Error(`Mālinīvijayavārttika ${where}: apparatus ${a.id} belongs to ${a.segment}`);
    apparatus.push(a);
    k += 2;
  }
  return { n, devanagari: d.text, iast: plain(iastRuns), iastRuns, english: runs(e.text), notes, apparatus };
}

export function parseMalinivijayavarttika(md: string): ParsedMvv {
  const all = blocks(md);
  const h1 = all.find((b) => b.kind === "h1");
  if (!h1) throw new Error("Mālinīvijayavārttika: no title");
  let i = all.indexOf(h1) + 1;
  while (all[i]?.kind === "p" && /^Visarga translation ·/.test(all[i].text)) i++; // the one-line status under the title

  if (all[i]?.kind !== "h2" || all[i].text !== "Edition, sigla and format") throw new Error("Mālinīvijayavārttika: expected “## Edition, sigla and format”");
  i++;
  const about: AboutItem[] = [];
  const sigla: [string, string][] = [];
  let rows: string[][] = [];
  while (i < all.length && all[i].kind !== "h2") {
    const b = all[i++];
    if (b.kind === "row") {
      if (!/^\|[-\s|]+\|$/.test(b.text)) rows.push(cells(b.text));
      continue;
    }
    if (rows.length) { about.push({ kind: "table", rows }); rows = []; }
    if (b.kind !== "p") throw new Error(`Mālinīvijayavārttika: unexpected ${b.kind} in the edition note`);
    about.push({ kind: "p", runs: runs(b.text) });
  }
  if (rows.length) about.push({ kind: "table", rows });
  const table = about.find((a): a is { kind: "table"; rows: string[][] } => a.kind === "table");
  if (!table) throw new Error("Mālinīvijayavārttika: no sigla table");
  for (const r of table.rows) if (r[0] !== "Siglum") sigla.push([r[0], r[1]]);

  const divisions: MvvDivision[] = [];
  let corrections: ParsedMvv["corrections"] | null = null;
  let colophon: MvvUnit | null = null;
  let questions: NoteItem[] = [];
  while (i < all.length) {
    const h = all[i];
    if (h.kind !== "h2") throw new Error(`Mālinīvijayavārttika: expected a division heading, got “${h.text.slice(0, 50)}”`);
    let j = i + 1;
    while (j < all.length && all[j].kind !== "h2") j++;
    const body = all.slice(i + 1, j);
    if (h.text === "Corrections register") {
      const y = body.find((b) => b.kind === "yaml");
      if (!y) throw new Error("Mālinīvijayavārttika: no corrections register");
      const co = parseYaml(y.text) as { visarga?: string; source: string; corrections: VnCorrection[] };
      if (co.visarga !== "corrections/1") throw new Error("Mālinīvijayavārttika: the register is not corrections/1");
      const intro = body.find((b) => b.kind === "p");
      corrections = { intro: intro ? runs(intro.text) : null, source: String(co.source), items: co.corrections.map((c) => ({ segment: c.segment, kind: c.kind, from: String(c.from), to: String(c.to), note: String(c.note ?? "") })) };
      i = j;
      continue;
    }
    if (h.text === "Open questions for checking") {
      if (body.some((b) => b.kind !== "li")) throw new Error("Mālinīvijayavārttika: the open questions should be a list");
      questions = items(body);
      i = j;
      continue;
    }
    if (!/^Kāṇḍa I, 1\.\d+–1\.\d+: /.test(h.text)) throw new Error(`Mālinīvijayavārttika: unrecognised division “${h.text.slice(0, 60)}”`);
    const div: MvvDivision = { title: h.text, sections: [] };
    divisions.push(div);
    // sections: an h3, then verses
    let k = 0;
    while (k < body.length) {
      if (body[k].kind !== "h3") throw new Error(`Mālinīvijayavārttika ${h.text.slice(0, 20)}: expected a section heading, got “${body[k].text.slice(0, 40)}”`);
      if (body[k].text === "Colophon") {
        if (colophon) throw new Error("Mālinīvijayavārttika: two colophons");
        let m = k + 1;
        while (m < body.length && body[m].kind !== "h3") m++;
        colophon = readUnit(body.slice(k + 1, m), "colophon");
        k = m;
        continue;
      }
      const sec: MvvSection = { title: body[k].text, verses: [] };
      div.sections.push(sec);
      k++;
      while (k < body.length && body[k].kind !== "h3") {
        const vh = /^\*\*1\.(\d+)\*\*$/.exec(body[k].text);
        if (body[k].kind !== "p" || !vh) throw new Error(`Mālinīvijayavārttika ${sec.title}: expected a verse number, got “${body[k].text.slice(0, 40)}”`);
        let m = k + 1;
        while (m < body.length && body[m].kind !== "h3" && !(body[m].kind === "p" && /^\*\*1\.\d+\*\*$/.test(body[m].text))) m++;
        sec.verses.push(readVerse(Number(vh[1]), body.slice(k + 1, m), `1.${vh[1]}`));
        k = m;
      }
      if (!sec.verses.length) throw new Error(`Mālinīvijayavārttika: the section “${sec.title}” has no verses`);
    }
    i = j;
  }
  if (!corrections) throw new Error("Mālinīvijayavārttika: no corrections register");
  if (!colophon) throw new Error("Mālinīvijayavārttika: no colophon");

  const verses = divisions.flatMap((d) => d.sections.flatMap((s) => s.verses));
  // The numbering runs 1.1 to 1.1135; the printed text jumps from 593 to 597 (a gap in the KSTS edition itself).
  const GAP = new Set([594, 595, 596]);
  let expect = 1;
  for (const v of verses) {
    while (GAP.has(expect)) expect++;
    if (v.n !== expect) throw new Error(`Mālinīvijayavārttika: verse 1.${expect} is missing or out of order (found 1.${v.n})`);
    expect++;
  }
  if (expect - 1 !== 1135) throw new Error(`Mālinīvijayavārttika: expected verses up to 1.1135, found up to 1.${expect - 1}`);

  const byN = new Map(verses.map((v) => [v.n, v]));
  const lemmasNotFound: string[] = [];
  for (const v of verses) for (const a of v.apparatus) if (!squash(v.iast).includes(squash(a.lemma))) lemmasNotFound.push(a.id);
  const correctionsNotFound: string[] = [];
  for (const c of corrections.items) {
    const m = /^mvv\.1\.(\d+)$/.exec(c.segment);
    if (!m) continue; // a range or a gap: noted, not checked against one verse
    const v = byN.get(Number(m[1]));
    if (!v) { correctionsNotFound.push(`${c.segment}: no such verse`); continue; }
    const to = squash(c.to).replace(/a$/, "");
    if (to && !squash(v.iast).includes(to) && !squash(v.devanagari).includes(to)) correctionsNotFound.push(`${c.segment}: ${c.to}`);
  }
  const devanagariMismatch = verses.filter((v) => !devanagariMatches(v.devanagari, v.iast.replace(/\s*\|\|\s*\d+\s*\|\|\s*$/, ""))).map((v) => `1.${v.n}`);

  return { title: h1.text, about, divisions, sigla, colophon, corrections, questions, report: { verses: verses.length, devanagariMismatch, lemmasNotFound, correctionsNotFound } };
}

/** Every English and Sanskrit paragraph the parse holds, as plain text, for fidelity checks. */
export function mvvAllText(p: ParsedMvv): string[] {
  const out: string[] = [];
  for (const a of p.about) if (a.kind === "p") out.push(plain(a.runs));
  for (const d of p.divisions) for (const s of d.sections) for (const v of s.verses) {
    out.push(v.devanagari, v.iast, plain(v.english), ...v.notes.map((n) => plain(n.runs)));
  }
  out.push(p.colophon.devanagari, p.colophon.iast, plain(p.colophon.english));
  if (p.corrections.intro) out.push(plain(p.corrections.intro));
  out.push(...p.questions.map((q) => plain(q.runs)));
  return out;
}
