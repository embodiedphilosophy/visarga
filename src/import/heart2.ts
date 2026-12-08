/**
 * Importer for the Second Edition of The Heart of Recognition (Pratyabhijñāhṛdaya): the editors' typeset
 * book, read from its PDF by scripts/heart-pdf-to-md.py into a tagged Markdown file (one paragraph per
 * line, "TAG: text"; "@@ LABEL" for a heading; "@HDR" for a running header).
 *
 * The Second Edition gives Kṣemarāja's whole vṛtti, passage by passage in Sanskrit and English, with boxes
 * ("In plainer terms"), notes, an unfolding and, for some sūtras, a pointing for contemplation.
 * The English is never reworded: *emphasis* becomes runs and nothing else changes. Anything unexpected throws.
 */
import { plain, runs, type Para } from "./manuscript";

/** One item of Kṣemarāja's vṛtti, in the order the book prints it. */
export type VrttiItem =
  | { kind: "heading"; text: string }
  | { kind: "sa"; text: string }
  | { kind: "en"; runs: Para }
  /** A quoted verse in Sanskrit, as its lines. */
  | { kind: "verse"; lines: string[] }
  | { kind: "verseEn"; runs: Para }
  | { kind: "source"; text: string }
  | { kind: "plain"; paras: Para[] }
  | { kind: "table"; head: string[]; rows: string[][] };

export interface HNote { term: Para; text: Para }

export interface HSutra {
  n: number;
  title: string;
  /** The commentator's lead-in before the sūtra, when there is one (Sanskrit and English). */
  lead: { sa: string; en: Para } | null;
  /** The sūtra in IAST, its English, and the word glosses. */
  mula: { iast: string; en: Para; gloss: Para };
  vrtti: VrttiItem[];
  /** The boxed notes on what this edition changed from the first printing. */
  revision: Para[];
  notes: HNote[];
  unfolding: Para[];
  contemplation: Para[];
}

export interface HPart { n: number; title: string; first: number; last: number }

export interface HMatter {
  /** Paragraphs and items of a front or back section. */
  items: VrttiItem[];
  revision: Para[];
}

export interface ParsedHeart2 {
  /** Editor's Note, A Brief Word on the Text, How to Use This Edition: [heading, paragraphs]. */
  about: { heading: string; paras: Para[] }[];
  /** Mangala and the author's preface, with its boxes. */
  preface: { mangala: VrttiItem[]; mangalaRevision: Para[]; preface: HMatter };
  parts: HPart[];
  sutras: HSutra[];
  closing: HMatter;
  colophon: HMatter;
  afterword: Para[];
  /** The list of revisions: [heading, items]. */
  revisions: { intro: Para[]; sections: { heading: string; items: Para[] }[] };
  report: { paragraphs: number; sutras: number; boxes: number; notes: number; unfoldings: number; contemplations: number; revisionNotes: number; tables: number };
}

interface Line { tag: string; text: string }

const lines = (md: string): Line[] =>
  md.replace(/\r/g, "").split("\n").filter((l) => l.trim()).map((l) => {
    if (l.startsWith("@@ ")) return { tag: "@@", text: l.slice(3).trim() };
    if (l.startsWith("@HDR ")) return { tag: "@HDR", text: l.slice(5).trim() };
    const m = /^([A-Z0-9]+): (.*)$/.exec(l);
    if (!m) throw new Error(`Heart, second edition: unreadable line “${l.slice(0, 60)}”`);
    return { tag: m[1], text: m[2] };
  });

const cells = (s: string) => s.split(" | ").map((c) => c.trim());

/** The label compared without spaces, as the converter writes it. */
const SECTION = {
  editor: /^EDITOR['’]SNOTE$/,
  brief: /^ABRIEFWORDONTHETEXT$/,
  howto: /^HOWTOUSETHISEDITION$/,
  mangala: /^MAṄGALA&AUTHOR’SPREFACE$/,
  preface: /^AUTHOR’SPREFACE$/,
  closing: /^CLOSINGVERSES$/,
  colophon: /^AUTHOR’SCOLOPHON$/,
  afterword: /^EDITOR’SAFTERWORD$/,
  revisions: /^REVISIONSINTHISEDITION$/,
  part: /^PART(ONE|TWO|THREE|FOUR)$/,
  range: /^SŪTRAS(\d+)–(\d+)$/,
  sutra: /^SŪTRA(\d+)$/,
  mula: /^SŪTRA(\d+)·MŪLA$/,
  vrtti: /^VṚTTI—KṢEMARĀJA$/,
  plainer: /^INPLAINERTERMS$/,
  revision: /^REVISIONNOTE$/,
  notes: /^NOTES$/,
  unfolding: /^UNFOLDING(\(\d+\))?$/,
  contemplation: /^FORCONTEMPLATION$/,
} as const;

/** The converter writes headings without their letter-spacing; these four are restored to words. */
const REVISION_HEADINGS: Record<string, string> = {
  TEXTRESTORED: "Text restored",
  SANSKRITCORRECTEDTOTHEPRINTEDEDITION: "Sanskrit corrected to the printed edition",
  TRANSLATIONSCORRECTED: "Translations corrected",
  NOTESANDFRONTMATTER: "Notes and front matter",
};

const PART_NAME = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4 } as const;

type Mode = "front" | "lead" | "mula" | "vrtti" | "plainer" | "revision" | "notes" | "unfolding" | "contemplation";

const emptyMatter = (): HMatter => ({ items: [], revision: [] });

export function parseHeart2(md: string): ParsedHeart2 {
  const all = lines(md);
  const about: ParsedHeart2["about"] = [];
  const preface: ParsedHeart2["preface"] = { mangala: [], mangalaRevision: [], preface: emptyMatter() };
  const parts: HPart[] = [];
  const sutras: HSutra[] = [];
  const closing = emptyMatter();
  const colophon = emptyMatter();
  const afterword: Para[] = [];
  const revisions: ParsedHeart2["revisions"] = { intro: [], sections: [] };
  let boxes = 0, tables = 0, paragraphs = 0;

  type Where = "about" | "mangala" | "preface" | "part" | "sutra" | "closing" | "colophon" | "afterword" | "revisions";
  let where: Where | null = null;
  let mode: Mode = "front";
  let sut: HSutra | null = null;
  let titles = new Map<number, string>();
  let pendingTitle = false;
  let aboutCur: { heading: string; paras: Para[] } | null = null;
  let part: HPart | null = null;
  let revSec: { heading: string; items: Para[] } | null = null;
  let matter: HMatter | null = null;
  let lastPlain: { kind: "plain"; paras: Para[] } | null = null;
  let table: { kind: "table"; head: string[]; rows: string[][] } | null = null;

  // running headers give each sūtra's title
  for (const l of all) {
    const m = /^Sūtra (\d+) · (.+)$/.exec(l.text);
    if (l.tag === "@HDR" && m && !titles.has(Number(m[1]))) titles.set(Number(m[1]), m[2]);
  }

  const push = (items: VrttiItem[], it: VrttiItem) => { items.push(it); };
  const itemsNow = (): VrttiItem[] => {
    if (where === "sutra" && sut) return sut.vrtti;
    if (where === "mangala") return preface.mangala;
    if (where === "preface") return preface.preface.items;
    if (where === "closing") return closing.items;
    if (where === "colophon") return colophon.items;
    throw new Error("Heart, second edition: a passage outside a section");
  };
  const revisionNow = (): Para[] => {
    if (where === "sutra" && sut) return sut.revision;
    if (where === "mangala") return preface.mangalaRevision;
    if (where === "preface") return preface.preface.revision;
    if (where === "closing") return closing.revision;
    if (where === "colophon") return colophon.revision;
    throw new Error("Heart, second edition: a revision note outside a section");
  };

  for (const l of all) {
    paragraphs++;
    if (l.tag === "@HDR") continue;
    if (l.tag === "OTHER") continue; // the back cover
    if (l.tag === "@@") {
      const c = l.text;
      let m: RegExpExecArray | null;
      table = null;
      lastPlain = null;
      if (SECTION.editor.test(c)) { where = "about"; mode = "front"; aboutCur = { heading: "Editor’s Note", paras: [] }; about.push(aboutCur); continue; }
      if (SECTION.brief.test(c)) { where = "about"; aboutCur = { heading: "A Brief Word on the Text", paras: [] }; about.push(aboutCur); continue; }
      if (SECTION.howto.test(c)) { where = "about"; aboutCur = { heading: "How to Use This Edition", paras: [] }; about.push(aboutCur); continue; }
      if (SECTION.mangala.test(c)) { where = "mangala"; mode = "vrtti"; continue; }
      if (SECTION.preface.test(c)) { where = "preface"; mode = "vrtti"; continue; }
      if ((m = SECTION.part.exec(c))) { where = "part"; part = { n: PART_NAME[m[1] as keyof typeof PART_NAME], title: "", first: 0, last: 0 }; parts.push(part); continue; }
      if ((m = SECTION.range.exec(c))) { if (!part) throw new Error("Heart, second edition: a range before a part"); part.first = Number(m[1]); part.last = Number(m[2]); continue; }
      if ((m = SECTION.mula.exec(c))) {
        if (!sut || sut.n !== Number(m[1])) throw new Error(`Heart, second edition: the mūla of sūtra ${m[1]} came out of order`);
        mode = "mula";
        continue;
      }
      if ((m = SECTION.sutra.exec(c))) {
        const n = Number(m[1]);
        if (n !== sutras.length + 1) throw new Error(`Heart, second edition: sūtra ${n} after sūtra ${sutras.length}`);
        sut = { n, title: titles.get(n) ?? "", lead: null, mula: { iast: "", en: [], gloss: [] }, vrtti: [], revision: [], notes: [], unfolding: [], contemplation: [] };
        sutras.push(sut);
        where = "sutra";
        mode = "lead";
        pendingTitle = true; // the next heading is the sūtra's title in capitals
        continue;
      }
      if (where === "sutra" && pendingTitle && mode === "lead" && !SECTION.vrtti.test(c)) { pendingTitle = false; continue; }
      if (SECTION.vrtti.test(c)) { mode = "vrtti"; continue; }
      if (SECTION.plainer.test(c)) { mode = "plainer"; boxes++; lastPlain = { kind: "plain", paras: [] }; push(itemsNow(), lastPlain); continue; }
      if (SECTION.revision.test(c)) { mode = "revision"; continue; }
      if (SECTION.notes.test(c)) { mode = "notes"; continue; }
      if (SECTION.unfolding.test(c)) { mode = "unfolding"; continue; }
      if (SECTION.contemplation.test(c)) { mode = "contemplation"; continue; }
      if (SECTION.closing.test(c)) { where = "closing"; mode = "vrtti"; continue; }
      if (SECTION.colophon.test(c)) { where = "colophon"; mode = "vrtti"; continue; }
      if (SECTION.afterword.test(c)) { where = "afterword"; mode = "front"; continue; }
      if (SECTION.revisions.test(c)) { where = "revisions"; mode = "front"; continue; }
      if (/^SECONDEDITION$|^SCHOLAR/.test(c)) { where = null; continue; }
      if (where === "revisions") { revSec = { heading: REVISION_HEADINGS[c] ?? c, items: [] }; revisions.sections.push(revSec); continue; }
      throw new Error(`Heart, second edition: unrecognised heading “${c}”`);
    }
    // content
    if (l.tag === "DISP") {
      if (where === "part" && part && !part.title && !/^[IVX]+$/.test(l.text)) part.title = l.text;
      continue;
    }
    if (l.tag === "TABLE") { table = { kind: "table", head: cells(l.text), rows: [] }; push(itemsNow(), table); tables++; continue; }
    if (l.tag === "ROW") { if (!table) throw new Error("Heart, second edition: a table row with no table"); table.rows.push(cells(l.text)); continue; }

    if (where === "about" && aboutCur) { aboutCur.paras.push(runs(l.text)); continue; }
    if (where === "afterword") { afterword.push(runs(l.text)); continue; }
    if (where === "revisions") {
      if (revSec) revSec.items.push(runs(l.text));
      else revisions.intro.push(runs(l.text));
      continue;
    }
    if (where === "part") continue; // the opener's English of the first sūtra, repeated

    if (where === "sutra" && sut) {
      if (mode === "lead") {
        if (l.tag === "S16" || l.tag === "S16E") continue; // the opener page shows the sūtra
        if (l.tag === "SA") { sut.lead = { sa: l.text, en: [] }; continue; }
        if (l.tag === "EN" && sut.lead) { sut.lead.en = runs(l.text); continue; }
        throw new Error(`Heart, second edition: unexpected ${l.tag} before the mūla of sūtra ${sut.n}`);
      }
      if (mode === "mula") {
        if (l.tag === "S16") { sut.mula.iast = l.text; continue; }
        if (l.tag === "S16E") { sut.mula.en = runs(l.text); continue; }
        if (l.tag === "GL") { sut.mula.gloss = runs(l.text); continue; }
        throw new Error(`Heart, second edition: unexpected ${l.tag} in the mūla of sūtra ${sut.n}`);
      }
      if (mode === "revision") { if (l.tag === "RV") { sut.revision.push(runs(l.text)); continue; } }
      if (mode === "notes") {
        if (l.tag !== "NT") throw new Error(`Heart, second edition: sūtra ${sut.n}: a ${l.tag} paragraph among the notes`);
        const m = /^\*([^*]+)\* — (.*)$/s.exec(l.text);
        if (!m) throw new Error(`Heart, second edition: sūtra ${sut.n}: a note without its term: “${l.text.slice(0, 50)}”`);
        sut.notes.push({ term: runs(`*${m[1]}*`), text: runs(m[2]) });
        continue;
      }
      if (mode === "unfolding") { if (l.tag === "EN") { sut.unfolding.push(runs(l.text)); continue; } }
      if (mode === "contemplation") { if (l.tag === "EN") { sut.contemplation.push(runs(l.text)); continue; } }
    }

    if (mode === "revision" && l.tag === "RV") { revisionNow().push(runs(l.text)); continue; }

    // passages of the vṛtti, the mangala, the preface, the closing verses and the colophon
    const items = itemsNow();
    switch (l.tag) {
      case "S16": push(items, { kind: "heading", text: l.text }); mode = "vrtti"; break;
      case "SA": push(items, { kind: "sa", text: l.text }); mode = "vrtti"; break;
      case "EN": push(items, { kind: "en", runs: runs(l.text) }); mode = "vrtti"; break;
      case "VS": push(items, { kind: "verse", lines: l.text.split(" / ") }); mode = "vrtti"; break;
      case "VT": push(items, { kind: "verseEn", runs: runs(l.text) }); mode = "vrtti"; break;
      case "VA": push(items, { kind: "source", text: l.text }); break;
      case "PT": {
        if (mode !== "plainer" || !lastPlain) throw new Error(`Heart, second edition: a box paragraph outside a box: “${l.text.slice(0, 50)}”`);
        lastPlain.paras.push(runs(l.text));
        break;
      }
      default: throw new Error(`Heart, second edition: unexpected ${l.tag} paragraph “${l.text.slice(0, 50)}”`);
    }
  }

  const notesN = sutras.reduce((a, s) => a + s.notes.length, 0);
  return {
    about, preface, parts, sutras, closing, colophon, afterword, revisions,
    report: {
      paragraphs, sutras: sutras.length, boxes, notes: notesN,
      unfoldings: sutras.filter((s) => s.unfolding.length).length, contemplations: sutras.filter((s) => s.contemplation.length).length,
      revisionNotes: sutras.filter((s) => s.revision.length).length, tables,
    },
  };
}

/** Every paragraph the parse holds, as plain text, for fidelity checks. */
export function allText(p: ParsedHeart2): string[] {
  const out: string[] = [];
  const item = (i: VrttiItem) => {
    if (i.kind === "heading" || i.kind === "sa" || i.kind === "source") out.push(i.text);
    else if (i.kind === "en" || i.kind === "verseEn") out.push(plain(i.runs));
    else if (i.kind === "verse") out.push(i.lines.join(" / "));
    else if (i.kind === "plain") i.paras.forEach((x) => out.push(plain(x)));
  };
  const para = (x: Para) => out.push(plain(x));
  p.about.forEach((a) => a.paras.forEach(para));
  p.preface.mangala.forEach(item); p.preface.mangalaRevision.forEach(para);
  p.preface.preface.items.forEach(item); p.preface.preface.revision.forEach(para);
  for (const s of p.sutras) {
    if (s.lead) out.push(s.lead.sa, plain(s.lead.en));
    out.push(s.mula.iast, plain(s.mula.en), plain(s.mula.gloss));
    s.vrtti.forEach(item); s.revision.forEach(para);
    s.notes.forEach((n) => out.push(`${plain(n.term)} — ${plain(n.text)}`));
    s.unfolding.forEach(para); s.contemplation.forEach(para);
  }
  p.closing.items.forEach(item); p.closing.revision.forEach(para);
  p.colophon.items.forEach(item); p.colophon.revision.forEach(para);
  p.afterword.forEach(para);
  p.revisions.intro.forEach(para);
  p.revisions.sections.forEach((s) => s.items.forEach(para));
  return out;
}
