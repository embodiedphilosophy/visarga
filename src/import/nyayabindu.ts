/**
 * Importer for the Visarga translation of Dharmakīrti's Nyāyabindu with Dharmottara's Ṭīkā: the editors'
 * document, saved as Markdown in content/source. It has "About this translation", sixteen instalments, and,
 * in them, one unit for each sūtra ("### Sūtra 1.1 · p. 1"): the sūtra as a quoted block (Devanāgarī, IAST, English),
 * a note and variant readings, then the label "Dharmottara" and his commentary in passages, each headed by a bold
 * label ("§1 · …", "Introducing sūtra 1.2", "Colophon to chapter I") with Devanāgarī, IAST, English, a note and variants.
 * Three more units hold Dharmottara's opening verse, his closing verse and a verse on the extent of the work.
 *
 * The English is never reworded: emphasis becomes runs and nothing else changes. Anything unexpected throws.
 */
import { plain, runs, type Para } from "./manuscript";
import { devanagariMatches } from "./vatulanatha";

export interface NbVerse { devanagari: string[]; iast: string[]; en: Para }

/** A passage of Dharmottara's commentary. */
export interface NbPassage {
  /** The bold label as written, without its pages: "§13 · Why inference's object is named here". */
  label: string;
  pages: string | null;
  devanagari: string;
  iast: string[];
  en: Para[];
  notes: Para[];
  /** Each "Variants:" line as written, after its label. */
  variants: string[];
}

export interface NbUnit {
  /** "1.1" to "3.163" for a sūtra; null for the three verse units. */
  key: string | null;
  label: string;
  pages: string | null;
  verses: NbVerse[];
  notes: Para[];
  variants: string[];
  passages: NbPassage[];
  /** The introduction of the instalment this unit begins, when it does. */
  lead: { title: string; paras: Para[] } | null;
}

export type AboutItem = { kind: "p" | "li"; runs: Para };

export interface ParsedNb {
  title: string;
  about: AboutItem[];
  opening: NbUnit;
  sutras: NbUnit[];
  closing: NbUnit[];
  report: { sutras: number; passages: number; devanagariMismatch: string[]; variantLines: number };
}

const DEVA = /[ऀ-ॿ]/;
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

const devaLines = (s: string) => s.split(/(?<=[।॥])(?=[^\s।॥])/).map((l) => l.trim()).filter(Boolean);
const iastLines = (s: string) => s.replace(/^\*|\*$/g, "").split("**").map((l) => l.trim()).filter(Boolean);
const pageOf = (s: string) => (/^pp?\. /.test(s) ? s : null);

function readUnit(head: string, body: Block[], lead: NbUnit["lead"]): NbUnit {
  const parts = head.split(" · ").map((x) => x.trim());
  const pages = pageOf(parts[parts.length - 1] ?? "");
  const label = pages ? parts.slice(0, -1).join(" · ") : head;
  const m = /^Sūtra (\d\.\d+)$/.exec(label);
  const unit: NbUnit = { key: m ? m[1] : null, label, pages, verses: [], notes: [], variants: [], passages: [], lead };
  const where = label;
  let cur: NbPassage | null = null;
  let i = 0;
  while (i < body.length) {
    const b = body[i];
    if (b.kind === "q") {
      const d = body[i], it = body[i + 1], e = body[i + 2];
      if (!DEVA.test(d.text) || it?.kind !== "q" || !it.text.startsWith("*") || e?.kind !== "q" || DEVA.test(e.text)) throw new Error(`Nyāyabindu ${where}: a quoted block is not Devanāgarī, IAST, English`);
      unit.verses.push({ devanagari: devaLines(d.text), iast: iastLines(it.text), en: runs(e.text) });
      i += 3;
      continue;
    }
    if (b.kind !== "p") throw new Error(`Nyāyabindu ${where}: unexpected ${b.kind} block “${b.text.slice(0, 40)}”`);
    const t = b.text;
    if (t === "**Dharmottara**") { i++; continue; }
    let lm: RegExpExecArray | null;
    if ((lm = /^\*\*(.+)\*\*$/.exec(t)) && !t.startsWith("**Note")) {
      const lp = lm[1].split(" · ").map((x) => x.trim());
      const pg = pageOf(lp[lp.length - 1] ?? "");
      cur = { label: (pg ? lp.slice(0, -1) : lp).join(" · ").replace(/\*+/g, ""), pages: pg, devanagari: "", iast: [], en: [], notes: [], variants: [] };
      unit.passages.push(cur);
      i++;
      continue;
    }
    if (t.startsWith("*Note:*")) { (cur?.notes ?? unit.notes).push(runs(t.replace(/^\*Note:\*\s*/, ""))); i++; continue; }
    if (t.startsWith("*Variants:*")) { (cur?.variants ?? unit.variants).push(t.replace(/^\*Variants:\*\s*/, "")); i++; continue; }
    if (DEVA.test(t)) {
      if (!cur) throw new Error(`Nyāyabindu ${where}: Devanāgarī before any passage label`);
      cur.devanagari = t;
      i++;
      while (i < body.length && body[i].kind === "p" && /^\*[^*].*\*$/s.test(body[i].text) && !body[i].text.startsWith("*Note:*") && !body[i].text.startsWith("*Variants:*") && !DEVA.test(body[i].text)) {
        cur.iast.push(body[i].text.replace(/\*/g, ""));
        i++;
      }
      if (!cur.iast.length) throw new Error(`Nyāyabindu ${where}: Devanāgarī passage not followed by IAST`);
      while (i < body.length && body[i].kind === "p" && !DEVA.test(body[i].text) && !body[i].text.startsWith("*Note:*") && !body[i].text.startsWith("*Variants:*") && !/^\*\*/.test(body[i].text)) {
        cur.en.push(runs(body[i].text));
        i++;
      }
      if (!cur.en.length) throw new Error(`Nyāyabindu ${where}: a passage with no English`);
      continue;
    }
    throw new Error(`Nyāyabindu ${where}: unexpected paragraph “${t.slice(0, 60)}”`);
  }
  for (const p of unit.passages) if (!p.devanagari) throw new Error(`Nyāyabindu ${where}: passage “${p.label}” has no text`);
  return unit;
}

export function parseNyayabindu(md: string): ParsedNb {
  const all = blocks(md);
  const h1 = all.find((b) => b.kind === "h1");
  if (!h1) throw new Error("Nyāyabindu: no title");
  const about: AboutItem[] = [];
  const units: NbUnit[] = [];
  let mode: "about" | "inst" | null = null;
  let leadHead = "";
  let leadParas: Para[] = [];
  let head: string | null = null;
  let body: Block[] = [];
  let lead: NbUnit["lead"] = null;

  const raw: { head: string; body: Block[]; lead: NbUnit["lead"] }[] = [];
  const flush = () => {
    if (head === null) return;
    raw.push({ head, body, lead });
    lead = null;
    head = null;
    body = [];
  };
  // After an instalment's heading and its introduction, the print goes on with the previous sūtra's commentary
  // ("Introducing sūtra 2.17"): those blocks belong to the last unit before the heading.
  let orphan = false;

  for (const b of all) {
    if (b.kind === "h1") continue;
    if (b.kind === "h2") {
      flush();
      orphan = false;
      if (/^About this translation/.test(b.text)) { mode = "about"; continue; }
      if (/^Instalment \d+ · /.test(b.text)) { mode = "inst"; leadHead = b.text.replace(/^Instalment \d+ · /, ""); leadParas = []; continue; }
      throw new Error(`Nyāyabindu: unrecognised section heading “${b.text}”`);
    }
    if (b.kind === "h3") {
      flush();
      orphan = false;
      if (leadParas.length) { lead = { title: leadHead, paras: leadParas }; leadParas = []; }
      head = b.text;
      continue;
    }
    if (head !== null) { body.push(b); continue; }
    if (mode === "about") { if (b.kind !== "row") about.push({ kind: b.kind === "li" ? "li" : "p", runs: runs(b.text) }); }
    else if (mode === "inst") {
      if (orphan || /^\*\*[^*].*\*\*$/s.test(b.text) || DEVA.test(b.text)) {
        orphan = true;
        const last = raw[raw.length - 1];
        if (!last) throw new Error("Nyāyabindu: commentary before the first unit");
        last.body.push(b);
      } else leadParas.push(runs(b.text));
    }
  }
  flush();
  for (const r of raw) units.push(readUnit(r.head, r.body, r.lead));

  const opening = units.find((u) => /^Dharmottara's opening verse/.test(u.label));
  if (!opening) throw new Error("Nyāyabindu: no opening verse");
  const sutras = units.filter((u) => u.key);
  const closing = units.filter((u) => /^(Dharmottara's closing verse|Verse on the extent)/.test(u.label));
  if (units.length !== 1 + sutras.length + closing.length) throw new Error("Nyāyabindu: a unit is neither an opening, a sūtra nor a closing verse");
  // sūtra numbers run 1.1 …, 2.1 …, 3.1 … without gaps
  let ch = 1, n = 0;
  for (const s of sutras) {
    const [c, k] = s.key!.split(".").map(Number);
    if (c === ch + 1 && k === 1) { ch = c; n = 1; }
    else if (c === ch && k === n + 1) n = k;
    else throw new Error(`Nyāyabindu: sūtra ${s.key} out of order after ${ch}.${n}`);
  }

  const mismatch: string[] = [];
  let passages = 0, variantLines = 0;
  for (const u of units) {
    for (const v of u.verses) if (!devanagariMatches(v.devanagari.join(" "), v.iast.join(" "))) mismatch.push(`${u.label} (verse)`);
    variantLines += u.variants.length;
    for (const p of u.passages) {
      passages++;
      variantLines += p.variants.length;
      if (!devanagariMatches(p.devanagari, p.iast.join(" "))) mismatch.push(`${u.label} ${p.label}`);
    }
  }
  return { title: h1.text, about, opening, sutras, closing, report: { sutras: sutras.length, passages, devanagariMismatch: mismatch, variantLines } };
}

/** Every English and Sanskrit paragraph the parse holds, as plain text, for fidelity checks. */
export function allText(p: ParsedNb): string[] {
  const out: string[] = [];
  p.about.forEach((a) => out.push(plain(a.runs)));
  const unit = (u: NbUnit) => {
    if (u.lead) u.lead.paras.forEach((x) => out.push(plain(x)));
    u.verses.forEach((v) => out.push(v.devanagari.join(""), v.iast.join("**"), plain(v.en)));
    u.notes.forEach((n) => out.push(plain(n)));
    u.variants.forEach((v) => out.push(v));
    for (const x of u.passages) {
      out.push(x.devanagari, ...x.iast, ...x.en.map(plain), ...x.notes.map(plain), ...x.variants);
    }
  };
  unit(p.opening);
  p.sutras.forEach(unit);
  p.closing.forEach(unit);
  return out;
}
