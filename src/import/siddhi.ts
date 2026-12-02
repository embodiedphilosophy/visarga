/**
 * Importer for the Visarga translation of Utpaladeva's Siddhitrayī: the editors' document, saved as Markdown
 * in content/source. It holds three separate texts, each with its own page numbers: the Ajaḍapramātṛsiddhi
 * (with Harabhaṭṭa's vṛtti), the Īśvarasiddhi and the Sambandhasiddhi. The document is in six instalments,
 * and the vṛtti of Ajaḍapramātṛsiddhi kārikās 10 to 27 sits after the closing "Status" section; it is put back in order here.
 *
 * Units are headed "### Kārikā 2 · p. 1" and give a quoted verse (Devanāgarī, IAST, English), then a vṛtti, or, in the prose
 * sections ("**§1 · …**"), passages of Devanāgarī, IAST and English, and notes in italics. The English is never
 * reworded: emphasis becomes runs and nothing else changes. Anything unexpected throws.
 */
import { plain, runs, type Para } from "./manuscript";
import { devanagariMatches } from "./vatulanatha";

export const SIDDHI_SLUGS = ["ajadapramatrsiddhi", "isvarasiddhi", "sambandhasiddhi"] as const;
export type SiddhiSlug = (typeof SIDDHI_SLUGS)[number];

/** A verse: its lines in Devanāgarī and IAST, and its English. */
export interface SVerse { devanagari: string[]; iast: string[]; en: Para }
/** A passage of prose: Devanāgarī, IAST and one or more English paragraphs. */
export interface SPassage { devanagari: string; iast: string; en: Para[] }

/** One page of a text: a verse unit ("Kārikā 2") or a prose section ("§1"). */
export interface SItem {
  key: number;
  /** "Kārikā 2", "Kārikās 4–5", "Opening verses 1–2" or "§3". */
  label: string;
  /** The section's own title ("The inference stated"), for a § section. */
  title: string | null;
  pages: string | null;
  verses: SVerse[];
  /** Passages after the "Vṛtti" label. */
  vrtti: SPassage[];
  /** Passages of prose: a § section's text. */
  prose: SPassage[];
  notes: string[];
  /** The vṛtti label when it says more than "Vṛtti" ("Vṛtti on kārikās 22–23"). */
  vrttiLabel: string | null;
  /** The introduction of the instalment this page begins, when it does. */
  lead: { title: string; pages: string; paras: Para[] } | null;
}

/** A unit of the front or back matter (the title, the colophons, the editor's verse). */
export interface SMatter { label: string; pages: string | null; verses: SVerse[]; prose: SPassage[]; notes: string[] }

export interface SText {
  slug: SiddhiSlug;
  title: string;
  /** Who wrote the vṛtti, for the commentary label. */
  vrttiBy: string;
  front: SMatter | null;
  items: SItem[];
  back: SMatter[];
}

export type AboutItem = { kind: "p" | "li"; runs: Para };

export interface ParsedSiddhi {
  title: string;
  about: AboutItem[];
  texts: SText[];
  report: { items: Record<string, number>; devanagariMismatch: string[]; verseLineMismatch: string[] };
}

const DEVA = /[ऀ-ॿ]/;
/** A stretch that opens with a "§" section and has no "###" heading of its own. */
const SECTIONS_ONLY = "\u0000";
type Kind = "h1" | "h2" | "h3" | "p" | "li" | "q" | "row";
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
    else if (t.startsWith("> ")) out.push({ kind: "q", text: t.slice(2) });
    else if (t.startsWith("|")) out.push({ kind: "row", text: t });
    else out.push({ kind: "p", text: t });
  }
  return out;
}

/** The lines of a verse in Devanāgarī: the source runs them together after each danda. */
const devaLines = (s: string) => s.split(/(?<=[।॥])(?=[^\s।॥])/).map((l) => l.trim()).filter(Boolean);
/** The lines of a verse in IAST: the source marks each break with a bold marker. */
const iastLines = (s: string) => s.replace(/^\*|\*$/g, "").split("**").map((l) => l.trim()).filter(Boolean);

const noteText = (s: string) => s.replace(/\*+/g, "").replace(/^Note:\s*/, "").trim();
const isNote = (s: string) => /^\*Note/.test(s);

function emptyMatter(label: string, pages: string | null): SMatter { return { label, pages, verses: [], prose: [], notes: [] }; }

interface Cursor { verses: SVerse[]; vrtti: SPassage[]; prose: SPassage[]; notes: string[]; vrttiLabel: string | null; mode: "pre" | "vrtti" | "prose" }

/** Read the body blocks of a unit or section into verses, passages and notes. */
function readBody(bs: Block[], where: string): Cursor {
  const c: Cursor = { verses: [], vrtti: [], prose: [], notes: [], vrttiLabel: null, mode: "pre" };
  let i = 0;
  const passages = () => (c.mode === "vrtti" ? c.vrtti : c.prose);
  while (i < bs.length) {
    const b = bs[i];
    if (b.kind === "q") {
      const d = bs[i], it = bs[i + 1], e = bs[i + 2];
      if (!DEVA.test(d.text) || it?.kind !== "q" || !it.text.startsWith("*") || e?.kind !== "q" || DEVA.test(e.text)) throw new Error(`Siddhitrayī ${where}: a quoted verse is not Devanāgarī, IAST, English`);
      c.verses.push({ devanagari: devaLines(d.text), iast: iastLines(it.text), en: runs(e.text) });
      i += 3;
      continue;
    }
    if (b.kind !== "p") throw new Error(`Siddhitrayī ${where}: unexpected ${b.kind} block “${b.text.slice(0, 40)}”`);
    if (/^\*\*Vṛtti\*\*/.test(b.text)) { c.mode = "vrtti"; if (b.text !== "**Vṛtti**") c.vrttiLabel = b.text; i++; continue; }
    if (/^\*\*§/.test(b.text)) throw new Error(`Siddhitrayī ${where}: a section label inside a section`);
    if (isNote(b.text)) { c.notes.push(noteText(b.text)); i++; continue; }
    if (DEVA.test(b.text)) {
      const it = bs[i + 1];
      if (!it || it.kind !== "p" || !/^\*[^*]/.test(it.text) || DEVA.test(it.text)) throw new Error(`Siddhitrayī ${where}: Devanāgarī passage not followed by IAST`);
      const p: SPassage = { devanagari: b.text, iast: it.text.replace(/^\*|\*$/g, "").replace(/\*\*/g, ""), en: [] };
      i += 2;
      while (i < bs.length && bs[i].kind === "p" && !DEVA.test(bs[i].text) && !isNote(bs[i].text) && !/^\*\*/.test(bs[i].text)) { p.en.push(runs(bs[i].text)); i++; }
      if (!p.en.length) throw new Error(`Siddhitrayī ${where}: a passage with no English`);
      passages().push(p);
      continue;
    }
    throw new Error(`Siddhitrayī ${where}: unexpected paragraph “${b.text.slice(0, 60)}”`);
  }
  return c;
}

const TITLES: Record<SiddhiSlug, { title: string; vrttiBy: string }> = {
  ajadapramatrsiddhi: { title: "Ajaḍapramātṛsiddhi", vrttiBy: "Harabhaṭṭa’s vṛtti" },
  isvarasiddhi: { title: "Īśvarasiddhi", vrttiBy: "Utpaladeva’s vṛtti" },
  sambandhasiddhi: { title: "Sambandhasiddhi", vrttiBy: "Utpaladeva’s vṛtti" },
};

export function parseSiddhi(md: string): ParsedSiddhi {
  const all = blocks(md);
  const h1 = all.find((b) => b.kind === "h1");
  if (!h1) throw new Error("Siddhitrayī: no title");

  const texts: Record<SiddhiSlug, SText> = Object.fromEntries(SIDDHI_SLUGS.map((s) => [s, { slug: s, ...TITLES[s], front: null, items: [], back: [] }])) as never;
  const about: AboutItem[] = [];

  let mode: "about" | "instalment" | "status" | null = null;
  let slug: SiddhiSlug | null = null;
  let lead: SItem["lead"] = null;
  let leadParas: Para[] = [];
  let leadHead = { title: "", pages: "" };
  let head: string | null = null;
  let body: Block[] = [];

  const textOf = (): SText => { if (!slug) throw new Error("Siddhitrayī: a unit outside a text"); return texts[slug]; };
  const addItem = (label: string, title: string | null, pages: string | null, c: Cursor) => {
    const t = textOf();
    t.items.push({ key: t.items.length + 1, label, title, pages, verses: c.verses, vrtti: c.vrtti, prose: c.prose, notes: c.notes, vrttiLabel: c.vrttiLabel, lead });
    lead = null;
  };
  const flushUnit = () => {
    if (head === null) return;
    const parts = head === SECTIONS_ONLY ? ["", ""] : head.split(" · ");
    const name = parts[0].trim();
    const pages = parts[1]?.trim() ?? null;
    // split the body at its "§" labels
    const sections: { label: string; title: string; pages: string | null; bs: Block[] }[] = [];
    let first: Block[] = [];
    let curSec: (typeof sections)[number] | null = null;
    for (const b of body) {
      const m = /^\*\*(§\d+) · (.+?)(?: \(((?:pp?\. )[^)]+)\))?\*\*$/.exec(b.text);
      if (b.kind === "p" && m) { curSec = { label: m[1], title: m[2], pages: m[3] ?? null, bs: [] }; sections.push(curSec); continue; }
      (curSec ? curSec.bs : first).push(b);
    }
    const synthetic = head === SECTIONS_ONLY;
    const front = /^Title$/.test(name);
    const back = /^(Colophons?|Editor's verse)$/.test(name);
    const c = readBody(first, name);
    if (front || back) {
      const m = emptyMatter(name, pages);
      m.verses = c.verses; m.prose = [...c.prose, ...c.vrtti]; m.notes = c.notes;
      if (front) textOf().front = m; else textOf().back.push(m);
      if (sections.length) throw new Error(`Siddhitrayī ${name}: sections in matter`);
    } else {
      if (!synthetic) addItem(name, null, pages, c);
      else if (first.length) throw new Error("Siddhitrayī: text before the first section of an instalment");
      for (const s of sections) addItem(s.label, s.title, s.pages, readBody(s.bs, `${name} ${s.label}`));
    }
    head = null;
    body = [];
  };

  const instalmentSlug = (n: number): SiddhiSlug => (n === 1 ? "ajadapramatrsiddhi" : n <= 4 ? "isvarasiddhi" : "sambandhasiddhi");

  for (const b of all) {
    if (b.kind === "h1") continue;
    if (b.kind === "h2") {
      flushUnit();
      let m: RegExpExecArray | null;
      if (/^About this translation/.test(b.text)) { mode = "about"; continue; }
      if ((m = /^Instalment (\d) · (.+?) \((KSTS pp\. [^)]+)\)$/.exec(b.text))) {
        mode = "instalment";
        slug = instalmentSlug(Number(m[1]));
        leadHead = { title: m[2], pages: m[3] };
        leadParas = [];
        lead = null;
        continue;
      }
      if (/^Status$/.test(b.text)) { mode = "status"; slug = "ajadapramatrsiddhi"; leadParas = []; lead = null; continue; }
      throw new Error(`Siddhitrayī: unrecognised section heading “${b.text}”`);
    }
    if (b.kind === "h3") {
      flushUnit();
      // the instalment's introduction belongs to the first page after it
      if (leadParas.length) { lead = { ...leadHead, paras: leadParas }; leadParas = []; }
      head = b.text;
      continue;
    }
    if (head !== null) { body.push(b); continue; }
    if (mode === "instalment" && (/^\*\*§/.test(b.text) || DEVA.test(b.text))) {
      if (leadParas.length) { lead = { ...leadHead, paras: leadParas }; leadParas = []; }
      head = SECTIONS_ONLY;
      body.push(b);
      continue;
    }
    if (mode === "about") { if (b.kind === "row") continue; about.push({ kind: b.kind === "li" ? "li" : "p", runs: runs(b.text) }); }
    else if (mode === "instalment") leadParas.push(runs(b.text));
    else if (mode === "status") continue; // "All six instalments are done": a note on the document, not part of the text
  }
  flushUnit();

  const list = SIDDHI_SLUGS.map((s) => texts[s]);
  const mismatch: string[] = [];
  const verseLine: string[] = [];
  for (const t of list) {
    const all2: { where: string; p: SPassage }[] = [];
    for (const it of t.items) for (const p of [...it.vrtti, ...it.prose]) all2.push({ where: `${t.slug} ${it.label}`, p });
    for (const m of [t.front, ...t.back]) if (m) for (const p of m.prose) all2.push({ where: `${t.slug} ${m.label}`, p });
    for (const { where, p } of all2) if (!devanagariMatches(p.devanagari, p.iast)) mismatch.push(where);
    const vs: { where: string; v: SVerse }[] = [];
    for (const it of t.items) for (const v of it.verses) vs.push({ where: `${t.slug} ${it.label}`, v });
    for (const m of [t.front, ...t.back]) if (m) for (const v of m.verses) vs.push({ where: `${t.slug} ${m.label}`, v });
    for (const { where, v } of vs) if (!devanagariMatches(v.devanagari.join(" "), v.iast.join(" "))) verseLine.push(where);
  }
  return {
    title: h1.text, about, texts: list,
    report: { items: Object.fromEntries(list.map((t) => [t.slug, t.items.length])), devanagariMismatch: mismatch, verseLineMismatch: verseLine },
  };
}

/** Every English and Sanskrit paragraph the parse holds, as plain text, for fidelity checks. */
export function allText(p: ParsedSiddhi): string[] {
  const out: string[] = [];
  p.about.forEach((a) => out.push(plain(a.runs)));
  const verse = (v: SVerse) => out.push(v.devanagari.join(""), v.iast.join("**"), plain(v.en));
  const passage = (x: SPassage) => out.push(x.devanagari, x.iast, ...x.en.map(plain));
  for (const t of p.texts) {
    for (const m of [t.front, ...t.back]) if (m) { m.verses.forEach(verse); m.prose.forEach(passage); m.notes.forEach((n) => out.push(n)); }
    for (const it of t.items) {
      if (it.lead) it.lead.paras.forEach((x) => out.push(plain(x)));
      if (it.vrttiLabel) out.push(it.vrttiLabel);
      it.verses.forEach(verse); it.vrtti.forEach(passage); it.prose.forEach(passage); it.notes.forEach((n) => out.push(n));
    }
  }
  return out;
}
