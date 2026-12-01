/**
 * Importer for the Visarga Edition of Kṣemarāja's Spandasaṃdoha: the editor's own document, saved as
 * Markdown in content/source. It has front matter ("About this translation"), the root verse, eight
 * sections (§1–§8) of numbered units, and closing verses with a colophon. Each unit gives the
 * Devanāgarī, then the IAST in italics, then the translation, then notes that begin "Note.".
 *
 * The English is never reworded: emphasis becomes runs and nothing else changes. Anything unexpected
 * throws, or is listed in `report`.
 */
import Sanscript from "@indic-transliteration/sanscript";
import { plain, runs, type Para } from "./manuscript";

/** A paragraph or a bullet inside a note (bullets quote verses from elsewhere). */
export interface NoteItem { list: boolean; runs: Para }

export interface SdUnit {
  key: string;
  kind: "invocation" | "verse" | "para" | "closing" | "colophon";
  /** The number printed in the heading (¶n, Verse n, Closing verse n). */
  n?: number;
  /** The heading as the editor wrote it, without its pages and title: "¶6", "Verse 1", "Invocation". */
  label: string;
  /** Printed pages of the KSTS volume, as written: "p. 5", "pp. 9–10". */
  pages: string | null;
  title: string | null;
  devanagari: string;
  /** The IAST as plain text. */
  iast: string;
  /** The same IAST as runs, keeping any emphasis the editor put in it. */
  iastRuns: Para;
  /** One or more paragraphs. */
  translation: Para[];
  /** Each note is one or more paragraphs; the first begins with the editor's "Note." label, removed here. */
  notes: NoteItem[][];
}

export interface SdSection {
  n: number;
  title: string;
  pages: string;
  intro: Para[];
  units: SdUnit[];
}

export interface SdAboutItem { kind: "p" | "li"; runs: Para }

export interface ParsedSd {
  title: string;
  about: SdAboutItem[];
  root: { devanagari: string; iast: string; iastRuns: Para; translation: Para; notes: NoteItem[][] };
  sections: SdSection[];
  closing: { intro: Para[]; units: SdUnit[] };
  report: {
    units: number;
    /** Units whose Devanāgarī does not match their IAST letter for letter (after spacing and punctuation). */
    devanagariMismatch: string[];
    /** Units with more than one note. */
    multipleNotes: string[];
  };
}

const DEVA = /[ऀ-ॿ]/;
const stripNoteLabel = (s: string) => s.replace(/^\*\*Note\.\*\*\s*/, "");

/** Letters only: no spaces, dandas, digits, hyphens or apostrophes. */
const letters = (s: string) => s.replace(/ओं/g, "ॐ").replace(/[\s।॥|\-–—'’‘"“”.,;:?!()\[\]\d०-९ऽ]/g, "");

/** True when the Devanāgarī is the IAST letter for letter, whatever the spacing and punctuation. */
export function devanagariMatches(deva: string, iast: string): boolean {
  const generated = Sanscript.t(iast.replace(/'/g, "ऽ"), "iast", "devanagari");
  return letters(generated) === letters(deva);
}

interface Block { kind: "h1" | "h2" | "h3" | "p" | "li" | "q"; text: string }

function blocks(md: string): Block[] {
  const out: Block[] = [];
  for (const raw of md.replace(/\r/g, "").split(/\n{2,}/)) {
    const t = raw.trim();
    if (!t) continue;
    if (t.startsWith("### ")) out.push({ kind: "h3", text: t.slice(4) });
    else if (t.startsWith("## ")) out.push({ kind: "h2", text: t.slice(3) });
    else if (t.startsWith("# ")) out.push({ kind: "h1", text: t.slice(2) });
    else if (t.startsWith("- ")) out.push({ kind: "li", text: t.slice(2) });
    else if (t.startsWith("> ")) out.push({ kind: "q", text: t.slice(2) });
    else out.push({ kind: "p", text: t });
  }
  return out;
}

function parseHeading(h: string, section: number | null): Omit<SdUnit, "devanagari" | "iast" | "iastRuns" | "translation" | "notes" | "key"> & { key: string } {
  const parts = h.split(" · ").map((x) => x.trim());
  const head = parts[0];
  const pagesPart = parts.find((p) => /^pp?\. /.test(p)) ?? null;
  const title = parts.slice(1).find((p) => !/^pp?\. /.test(p)) ?? null;
  let m: RegExpExecArray | null;
  if (head === "Invocation") return { key: "invocation", kind: "invocation", label: head, pages: pagesPart, title };
  if ((m = /^Verse (\d+)$/.exec(head))) return { key: `verse-${m[1]}`, kind: "verse", n: Number(m[1]), label: head, pages: pagesPart, title };
  if ((m = /^¶(\d+)$/.exec(head))) return { key: m[1], kind: "para", n: Number(m[1]), label: head, pages: pagesPart, title };
  if ((m = /^Closing verse (\d+)$/.exec(head))) return { key: `closing-${m[1]}`, kind: "closing", n: Number(m[1]), label: head, pages: pagesPart, title };
  if (head === "Colophon") return { key: "colophon", kind: "colophon", label: head, pages: pagesPart, title };
  throw new Error(`Spandasaṃdoha: unrecognised unit heading “${h}” in section ${section}`);
}

/** IAST as plain text and as runs. Stray bold markers (an empty or unpaired "**") are dropped. */
function iastOf(inner: string): { iast: string; iastRuns: Para } {
  const iastRuns = runs(inner).map((r) => ({ ...r, t: r.t.replace(/\*\*/g, "") })).filter((r) => r.t !== "");
  return { iast: plain(iastRuns), iastRuns };
}

/** Blocks after the translation: each "Note." starts a note; paragraphs and bullets without the label continue it. */
function groupNotes(items: Block[]): NoteItem[][] {
  const out: NoteItem[][] = [];
  for (const b of items) {
    const item: NoteItem = { list: b.kind === "li", runs: runs(stripNoteLabel(b.text)) };
    if (/^\*\*Note\.\*\*/.test(b.text) || out.length === 0) out.push([item]);
    else out[out.length - 1].push(item);
  }
  return out;
}

/** Read the three-paragraph body of a unit: Devanāgarī, italic IAST, translation, then notes. */
function readUnit(head: ReturnType<typeof parseHeading>, body: Block[]): SdUnit {
  const ps = body.filter((b) => b.kind === "p" || b.kind === "li");
  if (ps.length < 3) throw new Error(`Spandasaṃdoha ${head.label}: expected Devanāgarī, IAST and translation, found ${ps.length} paragraphs`);
  const [d, i, ...after] = ps;
  const firstNote = after.findIndex((x) => /^\*\*Note\.\*\*/.test(x.text));
  if (after.slice(0, firstNote < 0 ? after.length : firstNote).some((x) => x.kind === "li")) throw new Error(`Spandasaṃdoha ${head.label}: a bullet before the first note`);
  const t = after.slice(0, firstNote < 0 ? after.length : firstNote);
  const rest = firstNote < 0 ? [] : after.slice(firstNote);
  if (!DEVA.test(d.text)) throw new Error(`Spandasaṃdoha ${head.label}: first paragraph is not Devanāgarī`);
  if (!/^\*[^*].*\*$/s.test(i.text)) throw new Error(`Spandasaṃdoha ${head.label}: second paragraph is not italic IAST`);
  if (t.length === 0) throw new Error(`Spandasaṃdoha ${head.label}: no translation before the notes`);
  if (t.some((x) => DEVA.test(x.text))) throw new Error(`Spandasaṃdoha ${head.label}: Devanāgarī found in the translation`);
  return {
    ...head,
    devanagari: d.text,
    ...iastOf(i.text.slice(1, -1)),
    translation: t.map((x) => runs(x.text)),
    notes: groupNotes(rest),
  };
}

export function parseSamdoha(md: string): ParsedSd {
  const all = blocks(md);
  const h1 = all.find((b) => b.kind === "h1");
  if (!h1) throw new Error("Spandasaṃdoha: no title");

  const sections: SdSection[] = [];
  const about: SdAboutItem[] = [];
  let root: ParsedSd["root"] | null = null;
  const closing: ParsedSd["closing"] = { intro: [], units: [] };

  let mode: "about" | "root" | "section" | "closing" | null = null;
  let section: SdSection | null = null;
  let unitHead: ReturnType<typeof parseHeading> | null = null;
  let unitBody: Block[] = [];
  let rootBody: Block[] = [];

  const flushUnit = () => {
    if (!unitHead) return;
    const u = readUnit(unitHead, unitBody);
    (mode === "closing" ? closing.units : section!.units).push(u);
    unitHead = null;
    unitBody = [];
  };

  for (const b of all) {
    if (b.kind === "h1") continue;
    if (b.kind === "h2") {
      flushUnit();
      if (/^About this translation/.test(b.text)) { mode = "about"; continue; }
      if (/^The root text/.test(b.text)) { mode = "root"; continue; }
      if (/^Closing verses and colophon/.test(b.text)) { mode = "closing"; continue; }
      const m = /^§(\d+) (.+) \(((?:KSTS )?pp?\. ?[^)]+)\)$/.exec(b.text);
      if (!m) throw new Error(`Spandasaṃdoha: unrecognised section heading “${b.text}”`);
      section = { n: Number(m[1]), title: m[2], pages: m[3], intro: [], units: [] };
      sections.push(section);
      mode = "section";
      continue;
    }
    if (b.kind === "h3") {
      flushUnit();
      unitHead = parseHeading(b.text, section?.n ?? null);
      continue;
    }
    if (unitHead) { unitBody.push(b); continue; }
    if (mode === "about") about.push({ kind: b.kind === "li" ? "li" : "p", runs: runs(b.text) });
    else if (mode === "root") rootBody.push(b);
    else if (mode === "section") section!.intro.push(runs(b.text));
    else if (mode === "closing") closing.intro.push(runs(b.text));
  }
  flushUnit();

  // The root verse: three quoted paragraphs, then notes.
  const q = rootBody.filter((b) => b.kind === "q").map((b) => b.text);
  const rn = rootBody.filter((b) => b.kind === "p" || b.kind === "li");
  if (q.length !== 3) throw new Error(`Spandasaṃdoha: the root text should have three quoted paragraphs, found ${q.length}`);
  root = { devanagari: q[0], ...iastOf(q[1].replace(/^\*|\*$/g, "")), translation: runs(q[2]), notes: groupNotes(rn) };

  const units = [...sections.flatMap((s) => s.units), ...closing.units];
  const mismatch = units.filter((u) => !devanagariMatches(u.devanagari, u.iast)).map((u) => u.label);
  if (!devanagariMatches(root.devanagari, root.iast)) mismatch.unshift("root text");

  return {
    title: h1.text,
    about,
    root,
    sections,
    closing,
    report: { units: units.length, devanagariMismatch: mismatch, multipleNotes: units.filter((u) => u.notes.length > 1).map((u) => u.label) },
  };
}

/** Every English and Sanskrit paragraph the parse holds, as plain text, for fidelity checks. */
export function allText(p: ParsedSd): string[] {
  const out: string[] = [];
  for (const a of p.about) out.push(plain(a.runs));
  out.push(p.root.devanagari, p.root.iast, plain(p.root.translation), ...p.root.notes.flat().map((n) => plain(n.runs)));
  const unit = (u: SdUnit) => out.push(u.devanagari, u.iast, ...u.translation.map(plain), ...u.notes.flat().map((n) => plain(n.runs)));
  for (const s of p.sections) { s.intro.forEach((i) => out.push(plain(i))); s.units.forEach(unit); }
  p.closing.intro.forEach((i) => out.push(plain(i)));
  p.closing.units.forEach(unit);
  return out;
}
