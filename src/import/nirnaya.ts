/**
 * Importer for the Visarga translation of the Spandakārikā with Kṣemarāja's Spandanirṇaya: the editor's
 * own document, saved as Markdown in content/source. It is in eleven instalments. Each instalment names
 * the kārikās it covers; a kārikā (or a group printed together) appears in a quoted block with its
 * Devanāgarī, IAST and translation, and is followed by Kṣemarāja's commentary in numbered paragraphs
 * (§1, §2 …) that run through the whole work, each with Devanāgarī, IAST, translation and notes.
 *
 * The importer keeps every block, in order, and never rewords the English. Anything unexpected throws,
 * or is listed in `report`.
 */
import Sanscript from "@indic-transliteration/sanscript";
import { plain, runs, type Para } from "./manuscript";

export interface NnVerse { devanagari: string; iast: string; iastRuns: Para; n: number | null }
export interface NnQuote { verses: NnVerse[]; translation: Para[] }

/** What follows a paragraph's first translation, in order: a note, a verse quoted from elsewhere, a bullet, or more translation. */
export type NnExtra = { kind: "note"; runs: Para } | { kind: "quote"; quote: NnQuote } | { kind: "item"; runs: Para } | { kind: "text"; runs: Para };

export interface NnUnit {
  /** "§6", or null for a named unit such as a colophon. */
  label: string | null;
  n: number | null;
  title: string;
  pages: string | null;
  devanagari: string;
  iast: string;
  iastRuns: Para;
  translation: Para[];
  extras: NnExtra[];
}

export type NnKind = "instalment-intro" | "closing-intro" | "opening" | "introduction" | "karika" | "commentary" | "closing-verse" | "concluding";
export interface NnSection {
  instalment: number;
  heading: string;
  kind: NnKind;
  /** Printed pages as written, e.g. "pp. 3–8". */
  pages: string | null;
  /** For kārikā and commentary sections: the verses covered, as "1.1" (niḥṣyanda.verse). */
  refs: string[];
  /** What comes before the first paragraph: the verses of the section (with their translation) and any notes, in order. */
  preface: NnExtra[];
  units: NnUnit[];
}
export interface NnInstalment { n: number; title: string; pages: string; description: Para[] }
export interface NnAboutItem { kind: "p" | "li"; runs: Para }

export interface ParsedNn {
  title: string;
  about: NnAboutItem[];
  instalments: NnInstalment[];
  sections: NnSection[];
  report: { units: number; verses: number; devanagariMismatch: string[]; unitsWithoutTranslation: string[] };
}

const DEVA = /[ऀ-ॿ]/;

/** Letters only, in IAST: no spaces, hyphens, punctuation, digits or avagraha marks. */
const iastLetters = (s: string) =>
  s.normalize("NFC").replace(/~/g, "ṃ").replace(/m̐/g, "ṃ").replace(/ṁ/g, "ṃ").replace(/[\s\-–—'’‘"“”.,;:?!()\[\]|।॥\d०-९]/g, "");

/**
 * True when the Devanāgarī is the IAST letter for letter. The IAST here is divided into words with
 * sandhi shown ("śam upa-"), while the Devanāgarī writes the junction as one ("शमुप-"), so both are
 * compared as IAST with the divisions removed.
 */
export function devanagariMatchesDivided(deva: string, iast: string): boolean {
  const back = Sanscript.t(deva.replace(/ऽ/g, ""), "devanagari", "iast");
  return iastLetters(back) === iastLetters(iast);
}
const ROMAN: Record<string, number> = { I: 1, II: 2, III: 3 };

interface Blk { kind: "h1" | "h2" | "h3" | "p" | "li" | "q"; text: string }
function blocks(md: string): Blk[] {
  const out: Blk[] = [];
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

/** The IAST of a verse as plain text and as runs; a line break inside a block (written "|**") is a space. */
function iastOf(inner: string): { iast: string; iastRuns: Para } {
  const fixed = inner.replace(/\*\*\s*(?=[^\s*])/g, " ").replace(/\s{2,}/g, " ");
  const iastRuns = runs(fixed).map((r) => ({ ...r, t: r.t.replace(/\*\*/g, "") })).filter((r) => r.t !== "");
  return { iast: plain(iastRuns), iastRuns };
}

const italicOnly = (t: string) => /^\*[^*].*[^*]\*$/s.test(t) && !t.startsWith("**");
const boldOnly = (t: string) => /^\*\*[^*].*\*\*$/s.test(t);
const stripItalic = (t: string) => t.replace(/^\*|\*$/g, "");

/** Quoted verses: pairs of Devanāgarī and italic IAST, then one translation for the group (or one for each verse). */
function readQuote(qs: string[]): NnQuote {
  const verses: NnVerse[] = [];
  const translation: Para[] = [];
  for (let i = 0; i < qs.length; i++) {
    const q = qs[i];
    if (DEVA.test(q)) {
      const next = qs[i + 1];
      if (!next || !italicOnly(next)) throw new Error(`Spandanirṇaya: a quoted verse has no IAST: ${q.slice(0, 40)}`);
      const { iast, iastRuns } = iastOf(stripItalic(next));
      const num = /\|\|\s*(\d+)\s*\|\|\s*$/.exec(iast);
      verses.push({ devanagari: q.replace(/([।॥])(?=[^\s।॥])/g, "$1 ").replace(/\s+/g, " ").trim(), iast, iastRuns, n: num ? Number(num[1]) : null });
      i++;
    } else if (italicOnly(q) && /\|/.test(q)) {
      throw new Error(`Spandanirṇaya: IAST without Devanāgarī in a quoted verse: ${q.slice(0, 40)}`);
    } else {
      translation.push(runs(q));
    }
  }
  return { verses, translation };
}

function refsOf(heading: string): string[] {
  const m = /([IVX]+)\.(\d+)(?:–(\d+))?/.exec(heading);
  if (!m || !ROMAN[m[1]]) return [];
  const a = Number(m[2]);
  const b = m[3] ? Number(m[3]) : a;
  return Array.from({ length: b - a + 1 }, (_, i) => `${ROMAN[m[1]]}.${a + i}`).map((x) => x.replace(/^(\d)\./, "$1."));
}

const pagesOf = (s: string): string | null => /(pp?\. ?[\d–, ]+)/.exec(s)?.[1].trim() ?? null;

export function parseNirnaya(md: string): ParsedNn {
  const all = blocks(md);
  const h1 = all.find((b) => b.kind === "h1");
  if (!h1) throw new Error("Spandanirṇaya: no title");

  const about: NnAboutItem[] = [];
  const instalments: NnInstalment[] = [];
  const sections: NnSection[] = [];
  let mode: "about" | "instalment" | "closing" | null = null;
  let inst: NnInstalment | null = null;
  let sec: NnSection | null = null;
  let pending: Blk[] = [];

  const flush = () => {
    if (!sec) { pending = []; return; }
    const s = sec;
    const body = pending;
    pending = [];
    // Before the first bold paragraph heading: quoted verses and notes, in order.
    let i = 0;
    while (i < body.length && !(body[i].kind === "p" && boldOnly(body[i].text))) {
      if (body[i].kind === "q") {
        const qs: string[] = [];
        while (i < body.length && body[i].kind === "q") qs.push(body[i++].text);
        s.preface.push({ kind: "quote", quote: readQuote(qs) });
      } else if (body[i].kind === "p" && italicOnly(body[i].text)) {
        s.preface.push({ kind: "note", runs: runs(stripItalic(body[i++].text)) });
      } else if (body[i].kind === "p" && (s.kind === "instalment-intro" || s.kind === "closing-intro")) {
        s.preface.push({ kind: "text", runs: runs(body[i++].text) });
      } else {
        throw new Error(`Spandanirṇaya ${s.heading}: unexpected block before the first paragraph: ${body[i].text.slice(0, 50)}`);
      }
    }
    let unit: NnUnit | null = null;
    let state: "need-deva" | "need-iast" | "trans" = "need-deva";
    let qbuf: string[] = [];
    const flushQuote = () => {
      if (qbuf.length) { unit!.extras.push({ kind: "quote", quote: readQuote(qbuf) }); qbuf = []; }
    };
    for (; i < body.length; i++) {
      const b = body[i];
      if (b.kind === "q") {
        if (!unit) throw new Error(`Spandanirṇaya ${s.heading}: a quoted verse before any paragraph`);
        qbuf.push(b.text);
        continue;
      }
      if (unit) flushQuote();
      if (boldOnly(b.text)) {
        const t = b.text.slice(2, -2);
        const m = /^§(\d+)\s*·\s*(.+?)(?:\s*\(([^)]*pp?\.[^)]*)\))?$/.exec(t);
        const named = !m ? /^(.+?)(?:\s*\(([^)]*pp?\.[^)]*)\))?$/.exec(t) : null;
        unit = {
          label: m ? `§${m[1]}` : null, n: m ? Number(m[1]) : null, title: m ? m[2].trim() : (named?.[1] ?? t).trim(), pages: m ? (m[3] ?? null) : (named?.[2] ?? null),
          devanagari: "", iast: "", iastRuns: [], translation: [], extras: [],
        };
        s.units.push(unit);
        state = "need-deva";
        continue;
      }
      if (!unit) throw new Error(`Spandanirṇaya ${s.heading}: text before the first paragraph heading: ${b.text.slice(0, 50)}`);
      if (b.kind === "li" && state === "trans") { unit.extras.push({ kind: "item", runs: runs(b.text) }); continue; }
      if (state === "need-deva") {
        if (!DEVA.test(b.text)) throw new Error(`Spandanirṇaya ${s.heading} ${unit.label ?? unit.title}: expected Devanāgarī, found ${b.text.slice(0, 40)}`);
        unit.devanagari = b.text.replace(/([।॥])(?=[^\s।॥])/g, "$1 ").replace(/\s+/g, " ").trim();
        state = "need-iast";
      } else if (state === "need-iast") {
        if (!italicOnly(b.text)) throw new Error(`Spandanirṇaya ${s.heading} ${unit.label ?? unit.title}: expected italic IAST`);
        Object.assign(unit, iastOf(stripItalic(b.text)));
        state = "trans";
      } else if (italicOnly(b.text) && unit.translation.length > 0) {
        unit.extras.push({ kind: "note", runs: runs(stripItalic(b.text)) });
      } else if (unit.extras.length) {
        unit.extras.push({ kind: "text", runs: runs(b.text) });
      } else {
        unit.translation.push(runs(b.text));
      }
    }
    if (unit) flushQuote();
    sec = null;
  };

  for (const b of all) {
    if (b.kind === "h1") continue;
    if (b.kind === "h2") {
      flush();
      if (/^About this translation/.test(b.text)) { mode = "about"; continue; }
      if (/^The closing verses/.test(b.text)) {
        mode = "closing"; inst = null;
        sec = { instalment: 0, heading: b.text, kind: "closing-intro", pages: pagesOf(b.text), refs: [], preface: [], units: [] };
        sections.push(sec);
        continue;
      }
      const m = /^Instalment (\d+) · (.+?) \((KSTS pp?\. [^)]+)\)$/.exec(b.text);
      if (!m) throw new Error(`Spandanirṇaya: unrecognised heading “${b.text}”`);
      inst = { n: Number(m[1]), title: m[2], pages: m[3], description: [] };
      instalments.push(inst);
      mode = "instalment";
      sec = { instalment: inst.n, heading: b.text, kind: "instalment-intro", pages: m[3], refs: [], preface: [], units: [] };
      sections.push(sec);
      continue;
    }
    if (b.kind === "h3") {
      flush();
      const h = b.text;
      const kind: NnKind =
        /^Kṣemarāja's opening verses/.test(h) ? "opening"
        : /^Spandanirṇaya · Introduction/.test(h) ? "introduction"
        : /^Kārikās? /.test(h) ? "karika"
        : /^Spandanirṇaya on /.test(h) ? "commentary"
        : /^Closing verse/.test(h) ? "closing-verse"
        : /^Kṣemarāja's concluding verses/.test(h) ? "concluding"
        : (() => { throw new Error(`Spandanirṇaya: unrecognised section “${h}”`); })();
      sec = { instalment: inst?.n ?? 0, heading: h, kind, pages: pagesOf(h), refs: refsOf(h), preface: [], units: [] };
      sections.push(sec);
      continue;
    }
    if (mode === "about") { about.push({ kind: b.kind === "li" ? "li" : "p", runs: runs(b.text) }); continue; }
    if (!sec) throw new Error(`Spandanirṇaya: a block outside any section: ${b.text.slice(0, 60)}`);
    pending.push(b);
  }
  flush();

  for (const s of sections) {
    const i = instalments.find((x) => x.n === s.instalment);
    if (s.kind === "instalment-intro" && i) i.description = s.preface.filter((e): e is { kind: "text"; runs: Para } => e.kind === "text").map((e) => e.runs);
  }
  const units = sections.flatMap((s) => s.units);
  const quotesOf = (xs: NnExtra[]) => xs.flatMap((e) => (e.kind === "quote" ? e.quote.verses : []));
  const verses = sections.flatMap((s) => [...quotesOf(s.preface), ...s.units.flatMap((u) => quotesOf(u.extras))]);
  const mismatch: string[] = [];
  for (const u of units) if (u.devanagari && !devanagariMatchesDivided(u.devanagari, u.iast)) mismatch.push(u.label ?? u.title);
  for (const s of sections) for (const v of quotesOf(s.preface)) if (!devanagariMatchesDivided(v.devanagari, v.iast)) mismatch.push(`${s.heading}: ${v.iast.slice(0, 24)}`);

  return {
    title: h1.text,
    about,
    instalments,
    sections,
    report: {
      units: units.length,
      verses: verses.length,
      devanagariMismatch: mismatch,
      unitsWithoutTranslation: units.filter((u) => u.translation.length === 0).map((u) => u.label ?? u.title),
    },
  };
}

/** Every Sanskrit and English paragraph the parse holds, as plain text, for fidelity checks. */
export function allNnText(p: ParsedNn): string[] {
  const out: string[] = [];
  for (const a of p.about) out.push(plain(a.runs));
  const quote = (q: NnQuote) => { for (const v of q.verses) out.push(v.devanagari, v.iast); q.translation.forEach((t) => out.push(plain(t))); };
  for (const s of p.sections) {
    for (const e of s.preface) { if (e.kind === "quote") quote(e.quote); else out.push(plain((e as { runs: Para }).runs)); }
    for (const u of s.units) {
      out.push(`${u.label ? `${u.label} · ` : ""}${u.title}${u.pages ? ` (${u.pages})` : ""}`, u.devanagari, u.iast, ...u.translation.map(plain));
      for (const e of u.extras) { if (e.kind === "quote") quote(e.quote); else out.push(plain(e.runs)); }
    }
  }
  return out;
}
