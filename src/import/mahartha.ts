/**
 * Importer for the Visarga Edition of Maheśvarānanda's Mahārthamañjarī with his own Parimala: the editor's
 * own document, saved as Markdown in content/source. It has "About this translation", a concordance of
 * verse numbers (TSS to KSTS), the root text (71 verses, each with the KSTS Prakrit where there is one and
 * the TSS Sanskrit), then the Parimala in sections: the opening (thirteen opening verses and ¶1–3), one
 * section "on verse n" for each verse, and the closing "coming-down of the tantra" with the colophon.
 *
 * Every unit gives Devanāgarī, IAST in italics or plain, the translation, and a note beginning "Note.".
 * The English is never reworded: emphasis becomes runs and nothing else changes. Anything unexpected throws.
 */
import { plain, runs, type Para } from "./manuscript";
import { devanagariMatchesDivided } from "./nirnaya";
import { devanagariMatches } from "./vatulanatha";

/** Sanskrit or Prakrit text in two scripts: the Devanāgarī, and the IAST as plain text and as runs. */
export interface MmText { devanagari: string; iast: string; iastRuns: Para }

export interface MmVerse {
  /** TSS verse number, 1–71. */
  n: number;
  /** KSTS gāthā number, or null where KSTS lacks the verse. */
  gatha: number | null;
  /** KSTS pages as written: "p. 8", "pp. 5–6". */
  pages: string | null;
  /** The KSTS Prakrit, or null where KSTS has none. */
  prakrit: MmText | null;
  /** Why there is no Prakrit ("Prakrit: not in KSTS."), when there is none. */
  prakritNote: string | null;
  /** The TSS Sanskrit version. */
  sanskrit: MmText;
  translation: Para;
  notes: Para[];
}

/** A paragraph of the Parimala or one of the thirteen opening verses. */
export interface MmUnit {
  kind: "opening" | "para" | "restated";
  /** The ¶ number, or the opening verse number. */
  n: number;
  title: string | null;
  text: MmText;
  translation: Para;
  notes: Para[];
}

export type MmAboutItem = { kind: "p" | "li"; runs: Para } | { kind: "table"; rows: string[][] };

export interface ParsedMm {
  title: string;
  about: MmAboutItem[];
  concordance: { intro: Para[]; rows: string[][] };
  /** The paragraph that introduces the root text. */
  rootIntro: Para[];
  verses: MmVerse[];
  /** The first instalment of the Parimala: an introduction, the opening verses and ¶1–3. */
  opening: { intro: Para[]; units: MmUnit[] };
  /** The Parimala on each verse, keyed by verse number. */
  parimala: Record<string, { intro: Para[]; units: MmUnit[] }>;
  closing: { intro: Para[]; units: MmUnit[] };
  report: { verses: number; units: number; devanagariMismatch: string[]; prakritMismatch: string[] };
}

const DEVA = /[ऀ-ॿ]/;
type Kind = "h1" | "h2" | "h3" | "p" | "li" | "row";
interface Block { kind: Kind; text: string }

function blocks(md: string): Block[] {
  const out: Block[] = [];
  for (const raw of md.replace(/\r/g, "").split(/\n{2,}/)) {
    const t = raw.trim();
    if (!t) continue;
    if (t.startsWith("### ")) out.push({ kind: "h3", text: t.slice(4) });
    else if (t.startsWith("## ")) out.push({ kind: "h2", text: t.slice(3) });
    else if (t.startsWith("# ")) out.push({ kind: "h1", text: t.slice(2) });
    else if (t.startsWith("- ")) out.push({ kind: "li", text: t.slice(2) });
    else if (t.startsWith("|")) out.push({ kind: "row", text: t });
    else out.push({ kind: "p", text: t });
  }
  return out;
}

const cells = (row: string) => row.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
const isRule = (t: string) => /^\|[-\s|:]+\|$/.test(t);

/** IAST as plain text and as runs; stray bold markers are dropped. */
function iastOf(inner: string): { iast: string; iastRuns: Para } {
  const iastRuns = runs(inner).map((r) => ({ ...r, t: r.t.replace(/\*\*/g, "") })).filter((r) => r.t !== "");
  return { iast: plain(iastRuns), iastRuns };
}
/** The IAST line of a unit: italic, or plain. */
const iastLine = (t: string) => iastOf(/^\*[^*].*[^*]\*$/s.test(t) ? t.slice(1, -1) : t);
const stripNote = (s: string) => s.replace(/^\*\*Note\.\*\*\s*/, "");

function pair(d: Block | undefined, i: Block | undefined, where: string): MmText {
  if (!d || !i || d.kind !== "p" || i.kind !== "p") throw new Error(`Mahārthamañjarī ${where}: expected Devanāgarī and IAST`);
  if (!DEVA.test(d.text)) throw new Error(`Mahārthamañjarī ${where}: first paragraph is not Devanāgarī`);
  if (DEVA.test(i.text)) throw new Error(`Mahārthamañjarī ${where}: Devanāgarī found in the IAST`);
  return { devanagari: d.text, ...iastLine(i.text) };
}

function notesOf(bs: Block[], where: string): Para[] {
  if (bs.some((b) => b.kind !== "p")) throw new Error(`Mahārthamañjarī ${where}: unexpected block among the notes`);
  return bs.map((b) => runs(stripNote(b.text)));
}

function readVerse(head: string, body: Block[]): MmVerse {
  const parts = head.split(" · ").map((x) => x.trim());
  const m = /^Verse (\d+)$/.exec(parts[0]);
  if (!m) throw new Error(`Mahārthamañjarī: unrecognised verse heading “${head}”`);
  const n = Number(m[1]);
  const where = `verse ${n}`;
  let gatha: number | null = null;
  let pages: string | null = null;
  const g = /^KSTS gāthā (\d+)(?:, (pp?\. .+))?$/.exec(parts[1] ?? "");
  if (g) { gatha = Number(g[1]); pages = g[2] ?? null; }
  else if (parts[1] !== "not in KSTS") throw new Error(`Mahārthamañjarī ${where}: unrecognised heading “${head}”`);
  let i = 0;
  let prakrit: MmText | null = null;
  let prakritNote: string | null = null;
  if (/^\*Prakrit: [^*]+\*$/.test(body[0]?.text ?? "")) { prakritNote = body[0].text.slice(1, -1); i = 1; }
  else if (body[0] && DEVA.test(body[0].text) && body[2] && DEVA.test(body[2].text)) { prakrit = pair(body[0], body[1], `${where} Prakrit`); i = 2; }
  const sanskrit = pair(body[i], body[i + 1], `${where} Sanskrit`);
  const t = body[i + 2];
  if (!t || t.kind !== "p" || DEVA.test(t.text)) throw new Error(`Mahārthamañjarī ${where}: no translation`);
  return { n, gatha, pages, prakrit, prakritNote, sanskrit, translation: runs(t.text), notes: notesOf(body.slice(i + 3), where) };
}

function readUnit(head: string, body: Block[]): MmUnit {
  let m: RegExpExecArray | null;
  let kind: MmUnit["kind"];
  let n: number;
  let title: string | null = null;
  if ((m = /^Opening verse (\d+)$/.exec(head))) { kind = "opening"; n = Number(m[1]); }
  else if ((m = /^¶(\d+)(?:: (.+))?$/.exec(head))) { kind = "para"; n = Number(m[1]); title = m[2] ?? null; }
  else if ((m = /^Verse (\d+) restated$/.exec(head))) { kind = "restated"; n = Number(m[1]); }
  else throw new Error(`Mahārthamañjarī: unrecognised heading “${head}”`);
  const where = head;
  const text = pair(body[0], body[1], where);
  const t = body[2];
  if (!t || t.kind !== "p" || DEVA.test(t.text)) throw new Error(`Mahārthamañjarī ${where}: no translation`);
  return { kind, n, title, text, translation: runs(t.text), notes: notesOf(body.slice(3), where) };
}

export function parseMahartha(md: string): ParsedMm {
  const all = blocks(md);
  const h1 = all.find((b) => b.kind === "h1");
  if (!h1) throw new Error("Mahārthamañjarī: no title");

  const about: MmAboutItem[] = [];
  const conc: ParsedMm["concordance"] = { intro: [], rows: [] };
  const rootIntro: Para[] = [];
  const verses: MmVerse[] = [];
  const opening: ParsedMm["opening"] = { intro: [], units: [] };
  const parimala: ParsedMm["parimala"] = {};
  const closing: ParsedMm["closing"] = { intro: [], units: [] };

  let mode: "about" | "conc" | "root" | "opening" | "verse" | "closing" | null = null;
  let verseN = 0;
  let head: string | null = null;
  let body: Block[] = [];
  let tableRows: string[][] = [];

  const flushTable = () => { if (tableRows.length) { about.push({ kind: "table", rows: tableRows }); tableRows = []; } };
  const flushUnit = () => {
    if (head === null) return;
    if (mode === "root") verses.push(readVerse(head, body));
    else {
      const u = readUnit(head, body);
      if (mode === "opening") opening.units.push(u);
      else if (mode === "verse") parimala[verseN].units.push(u);
      else if (mode === "closing") closing.units.push(u);
      else throw new Error(`Mahārthamañjarī: unit “${head}” outside a section`);
    }
    head = null;
    body = [];
  };

  for (const b of all) {
    if (b.kind === "h1") continue;
    if (b.kind === "h2") {
      flushUnit();
      flushTable();
      let m: RegExpExecArray | null;
      if (/^About this translation/.test(b.text)) mode = "about";
      else if (/^Concordance of verse numbers/.test(b.text)) mode = "conc";
      else if (/^The root text/.test(b.text)) mode = "root";
      else if (/^Parimala, first instalment/.test(b.text)) mode = "opening";
      else if ((m = /^Parimala on verse (\d+)$/.exec(b.text))) { mode = "verse"; verseN = Number(m[1]); parimala[verseN] = { intro: [], units: [] }; }
      else if (/^The coming-down of the tantra/.test(b.text)) mode = "closing";
      else throw new Error(`Mahārthamañjarī: unrecognised section heading “${b.text}”`);
      continue;
    }
    if (b.kind === "h3") { flushUnit(); head = b.text; continue; }
    if (head !== null) { body.push(b); continue; }
    if (mode === "about") {
      if (b.kind === "row") { if (!isRule(b.text)) tableRows.push(cells(b.text)); continue; }
      flushTable();
      about.push({ kind: b.kind === "li" ? "li" : "p", runs: runs(b.text) });
    } else if (mode === "conc") {
      if (b.kind === "row") { if (!isRule(b.text)) conc.rows.push(cells(b.text)); }
      else conc.intro.push(runs(b.text));
    } else if (mode === "root") rootIntro.push(runs(b.text));
    else if (mode === "opening") opening.intro.push(runs(b.text));
    else if (mode === "verse") parimala[verseN].intro.push(runs(b.text));
    else if (mode === "closing") closing.intro.push(runs(b.text));
  }
  flushUnit();
  flushTable();

  if (verses.map((v) => v.n).join() !== Array.from({ length: 71 }, (_, i) => i + 1).join()) throw new Error("Mahārthamañjarī: the root text should have verses 1 to 71 in order");
  for (let n = 1; n <= 71; n++) if (!parimala[n]?.units.length) throw new Error(`Mahārthamañjarī: no Parimala on verse ${n}`);

  const allUnits = [...opening.units, ...Object.values(parimala).flatMap((p) => p.units), ...closing.units];
  const mismatch = allUnits.filter((u) => !devanagariMatches(u.text.devanagari, u.text.iast)).map((u) => (u.kind === "para" ? `¶${u.n}` : `${u.kind} ${u.n}`));
  for (const v of verses) if (!devanagariMatches(v.sanskrit.devanagari, v.sanskrit.iast)) mismatch.unshift(`verse ${v.n}`);
  const prakritMismatch = verses.filter((v) => v.prakrit && !devanagariMatchesDivided(v.prakrit.devanagari, v.prakrit.iast.replace(/r̥/g, "ṛ"))).map((v) => `verse ${v.n}`);

  return {
    title: h1.text, about, concordance: conc, rootIntro, verses, opening, parimala, closing,
    report: { verses: verses.length, units: allUnits.length, devanagariMismatch: mismatch, prakritMismatch },
  };
}

/** Every English and Sanskrit paragraph the parse holds, as plain text, for fidelity checks. */
export function allText(p: ParsedMm): string[] {
  const out: string[] = [];
  for (const a of p.about) if (a.kind !== "table") out.push(plain(a.runs));
  p.concordance.intro.forEach((i) => out.push(plain(i)));
  p.rootIntro.forEach((i) => out.push(plain(i)));
  for (const v of p.verses) {
    if (v.prakritNote) out.push(v.prakritNote);
    if (v.prakrit) out.push(v.prakrit.devanagari, v.prakrit.iast);
    out.push(v.sanskrit.devanagari, v.sanskrit.iast, plain(v.translation), ...v.notes.map(plain));
  }
  const unit = (u: MmUnit) => out.push(u.text.devanagari, u.text.iast, plain(u.translation), ...u.notes.map(plain));
  p.opening.intro.forEach((i) => out.push(plain(i)));
  p.opening.units.forEach(unit);
  for (const sec of Object.values(p.parimala)) { sec.intro.forEach((i) => out.push(plain(i))); sec.units.forEach(unit); }
  p.closing.intro.forEach((i) => out.push(plain(i)));
  p.closing.units.forEach(unit);
  return out;
}
