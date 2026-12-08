/**
 * Importer for the Visarga translation of the Nyāyasūtra with Vātsyāyana's Bhāṣya (Thakur's edition): the editors'
 * document, saved as Markdown in content/source. It has "About this translation", thirty instalments ("## Instalment N · …"),
 * and in them one unit for each sūtra ("### Sūtra 1.1.3 [Reply] · p. 8"): a line of later commentaries, the sūtra as a quoted block
 * (Devanāgarī, IAST, English), notes, "**Bhāṣya**", then Vātsyāyana's passages, each headed by a bold label ("**§4 · Title · p. 2**",
 * "**Lead-in to …**") and made of one or more chunks (Devanāgarī, IAST, English) with notes and variant readings.
 * Headings that are not sūtras ("### Vātsyāyana's introduction", "### How the treatise proceeds", "### Part 1 · …") hold material
 * that comes before the next sūtra; it is kept with that sūtra.
 *
 * The English is never reworded: emphasis becomes runs and nothing else changes. Anything unexpected throws.
 */
import { plain, runs, type Para } from "./manuscript";

export interface NsChunk { devanagari: string; iast: string[]; en: Para[] }

export interface NsPassage {
  /** The bold label as written, without its pages: "§4 · The grammar of the sūtra". */
  label: string;
  pages: string | null;
  chunks: NsChunk[];
  notes: Para[];
  /** Each "Variants:" line as written, after its label. */
  variants: string[];
  /** Italic closing lines ("|| … ||" and their English) that end the passage. */
  closing: Para[];
}

/** Material that comes before a sūtra: Vātsyāyana's introduction, a lead-in, the heading of a prakaraṇa. */
export interface NsGroup {
  title: string;
  pages: string | null;
  lines: Para[];
  later: string[];
  passages: NsPassage[];
}

export interface NsUnit {
  /** "1.1.1" … "5.2.24". */
  key: string;
  /** "Objection", "Reply" … as the document tags the sūtra, or null. */
  tag: string | null;
  pages: string | null;
  later: string[];
  verse: { devanagari: string; iast: string[]; en: Para };
  notes: Para[];
  variants: string[];
  passages: NsPassage[];
  /** Material before this sūtra. */
  before: NsGroup[];
  /** The introduction of the instalment this unit begins, when it does. */
  lead: { title: string; paras: Para[] } | null;
  /** The editors' record of changes from an earlier draft: kept in the data, not shown. */
  draft: Para[];
  instalment: number;
  /** The "### Part n" it falls in, when the instalment is divided into parts. */
  part: string | null;
}

export type AboutItem = { kind: "p" | "li"; runs: Para };

export interface NsInstalment { n: number; title: string; adhyaya: number; ahnika: number; covers: string; pages: string }

export interface ParsedNs {
  title: string;
  about: AboutItem[];
  /** The paragraph above the table of instalments. */
  plan: Para[];
  instalments: NsInstalment[];
  sutras: NsUnit[];
  report: { sutras: number; passages: number; chunks: number; variantLines: number; draftNotes: number };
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

const pageOf = (s: string) => (/^pp?\. /.test(s) ? s : null);
const splitLabel = (s: string) => {
  const parts = s.split(" · ").map((x) => x.trim());
  const pg = pageOf(parts[parts.length - 1] ?? "");
  return { label: (pg ? parts.slice(0, -1) : parts).join(" · "), pages: pg };
};
const iastLines = (s: string) => s.replace(/^\*|\*$/g, "").split("**").map((l) => l.trim()).filter(Boolean);
const isIast = (t: string) => t.startsWith("*") && t.endsWith("*") && !t.startsWith("**") && !DEVA.test(t) && !/^\*(Note|Variants|Later commentaries):/.test(t);
const labelOf = (t: string) => {
  const m = /^\*\*([^*].*?)\*\*$/s.exec(t);
  return m ? m[1] : null;
};

function newPassage(head: string): NsPassage {
  const { label, pages } = splitLabel(head);
  return { label: label.replace(/\*+/g, ""), pages, chunks: [], notes: [], variants: [], closing: [] };
}

/** Read the body of a sūtra unit or of a heading that comes before one. */
function readBody(where: string, body: Block[], into: { later: string[]; notes: Para[]; variants: string[]; passages: NsPassage[]; draft: Para[]; lines: Para[]; verse?: NsUnit["verse"] }) {
  let cur: NsPassage | null = null;
  let chunk: NsChunk | null = null;
  let last: "note" | "variants" | null = null;
  let i = 0;
  while (i < body.length) {
    const b = body[i];
    const t = b.text;
    const prev: "note" | "variants" | null = last;
    last = null;
    if (b.kind === "q") {
      const d = body[i], it = body[i + 1], e = body[i + 2];
      if (!into.verse || into.verse.devanagari) throw new Error(`Nyāyasūtra ${where}: an unexpected quoted block`);
      if (!DEVA.test(d.text) || it?.kind !== "q" || !it.text.startsWith("*") || e?.kind !== "q" || DEVA.test(e.text)) throw new Error(`Nyāyasūtra ${where}: a quoted block is not Devanāgarī, IAST, English`);
      into.verse = { devanagari: d.text, iast: iastLines(it.text), en: runs(e.text) };
      i += 3;
      continue;
    }
    if (b.kind === "li") {
      into.draft.push(runs(t));
      i++;
      continue;
    }
    if (b.kind !== "p") throw new Error(`Nyāyasūtra ${where}: unexpected ${b.kind} block “${t.slice(0, 40)}”`);
    if (/^\*Later commentaries:\*/.test(t)) { into.later.push(t.replace(/^\*Later commentaries:\*\s*/, "")); i++; continue; }
    if (t === "**Bhāṣya**") { cur = null; chunk = null; i++; continue; }
    if (t.startsWith("**Changes from")) { into.draft.push(runs(t)); i++; continue; }
    const lab = labelOf(t);
    if (lab) {
      cur = newPassage(lab);
      chunk = null;
      into.passages.push(cur);
      i++;
      continue;
    }
    if (t.startsWith("*Note:*")) { (cur?.notes ?? into.notes).push(runs(t.replace(/^\*Note:\*\s*/, ""))); last = "note"; i++; continue; }
    if (t.startsWith("*Variants:*")) { (cur?.variants ?? into.variants).push(t.replace(/^\*Variants:\*\s*/, "")); last = "variants"; i++; continue; }
    if (prev && !DEVA.test(t) && !/^\*\|\|/.test(t)) {
      // a further paragraph of the note or the variants
      if (prev === "note") (cur?.notes ?? into.notes).push(runs(t));
      else (cur?.variants ?? into.variants).push(t);
      last = prev;
      i++;
      continue;
    }
    if (DEVA.test(t)) {
      if (!cur) throw new Error(`Nyāyasūtra ${where}: Devanāgarī before any passage label “${t.slice(0, 30)}”`);
      chunk = { devanagari: t, iast: [], en: [] };
      cur.chunks.push(chunk);
      i++;
      continue;
    }
    if (chunk && chunk.en.length === 0 && isIast(t)) { chunk.iast.push(t.replace(/\*/g, "")); i++; continue; }
    if (chunk && chunk.iast.length === 0) throw new Error(`Nyāyasūtra ${where}: Devanāgarī not followed by IAST at “${t.slice(0, 40)}”`);
    if (/^\*[^*]/.test(t) && /\*\s*[—–-]\s/.test(t) && !chunk) { into.lines.push(runs(t)); i++; continue; }
    if (/^\*\|\|/.test(t) || (/^\*[^*].*\*\s+[—–]\s/s.test(t) && cur)) {
      // a closing line: the Sanskrit in italics, then its English
      (cur ?? { closing: into.lines }).closing.push(runs(t));
      i++;
      continue;
    }
    if (chunk) { chunk.en.push(runs(t)); i++; continue; }
    if (!cur) { into.lines.push(runs(t)); i++; continue; }
    throw new Error(`Nyāyasūtra ${where}: unexpected paragraph “${t.slice(0, 60)}”`);
  }
  for (const p of into.passages) {
    for (const c of p.chunks) if (!c.iast.length || !c.en.length) throw new Error(`Nyāyasūtra ${where}: passage “${p.label}” has a chunk with no IAST or English`);
  }
}

export function parseNyayasutra(md: string): ParsedNs {
  const all = blocks(md);
  const h1 = all.find((b) => b.kind === "h1");
  if (!h1) throw new Error("Nyāyasūtra: no title");
  const about: AboutItem[] = [];
  const plan: Para[] = [];
  const instalments: NsInstalment[] = [];
  const sutras: NsUnit[] = [];

  let mode: "about" | "table" | "inst" | null = null;
  let inst: NsInstalment | null = null;
  let instIntro: Para[] = [];
  let instDraft: Para[] = [];
  let part: string | null = null;
  // The current heading and its blocks
  let head: string | null = null;
  let body: Block[] = [];
  let before: NsGroup[] = [];
  let pendingLead: NsUnit["lead"] = null;
  let lead: NsUnit["lead"] = null;
  const covers = new Map<number, string>();
  // The table of instalments gives each one's coverage and pages
  const table: string[][] = [];

  // Each heading and its blocks are kept first and read afterwards, because after an instalment's heading and its introduction
  // the print goes on with the previous sūtra's commentary: those blocks belong to the last unit before the heading.
  const raw: { head: string; body: Block[]; inst: NsInstalment; part: string | null; lead: NsUnit["lead"]; draft: Para[] }[] = [];
  let orphan = false;
  const flush = () => {
    if (head === null) return;
    raw.push({ head, body, inst: inst!, part, lead, draft: instDraft });
    lead = null;
    instDraft = [];
    if (/^Part \d+ · /.test(head)) part = head.replace(/^Part \d+ · /, "").replace(/\s*\(NS [^)]*\)\s*$/, "");
    head = null;
    body = [];
  };
  const flushInstIntro = () => {
    if (instIntro.length) { lead = { title: inst!.title, paras: instIntro }; instIntro = []; }
  };

  for (const b of all) {
    if (b.kind === "h1") continue;
    if (b.kind === "h2") {
      flush();
      orphan = false;
      if (/^About this translation/.test(b.text)) { mode = "about"; continue; }
      if (b.text === "Instalments") { mode = "table"; continue; }
      const m = /^Instalment (\d+)(, continued)? · Adhyāya (\d+), Āhnika (\d+): (.+?) \(([^)]*)\)$/.exec(b.text);
      if (m) {
        mode = "inst";
        if (!m[2]) {
          inst = { n: Number(m[1]), title: m[5], adhyaya: Number(m[3]), ahnika: Number(m[4]), covers: m[6].replace(/, pp\. .*$/, ""), pages: (/pp\. ([^)]*)$/.exec(m[6]) ?? [])[1] ?? "" };
          instalments.push(inst);
          instIntro = [];
          part = null;
        }
        continue;
      }
      throw new Error(`Nyāyasūtra: unrecognised section heading “${b.text}”`);
    }
    if (b.kind === "h3") {
      flush();
      orphan = false;
      if (mode === "inst") flushInstIntro();
      head = b.text;
      continue;
    }
    if (head !== null) { body.push(b); continue; }
    if (mode === "about") about.push({ kind: b.kind === "li" ? "li" : "p", runs: runs(b.text) });
    else if (mode === "table") { if (b.kind === "row") table.push(b.text.split("|").slice(1, -1).map((x) => x.trim())); else plan.push(runs(b.text)); }
    else if (mode === "inst") {
      if (orphan || (b.kind === "p" && (/^\*\*[^*].*\*\*$/s.test(b.text) || DEVA.test(b.text)))) {
        orphan = true;
        const last = raw[raw.length - 1];
        if (!last) throw new Error("Nyāyasūtra: commentary before the first unit");
        last.body.push(b);
      } else if (/^\*\*Changes from/.test(b.text) || b.kind === "li") instDraft.push(runs(b.text));
      else instIntro.push(runs(b.text));
    }
  }
  flush();
  covers.clear();
  for (const r of raw) {
    const h = r.head;
    const sm = /^Sūtra (\d\.\d\.\d+)(?: \[([^\]]+)\])? · (.+)$/.exec(h);
    if (sm) {
      const unit: NsUnit = {
        key: sm[1], tag: sm[2] ?? null, pages: pageOf(sm[3]), later: [], verse: { devanagari: "", iast: [], en: [] },
        notes: [], variants: [], passages: [], before, lead: r.lead ?? pendingLead, draft: [...r.draft], instalment: r.inst.n, part: r.part,
      };
      before = [];
      pendingLead = null;
      const holder = { later: unit.later, notes: unit.notes, variants: unit.variants, passages: unit.passages, draft: unit.draft, lines: [] as Para[], verse: unit.verse };
      readBody(h, r.body, holder);
      unit.verse = holder.verse!;
      if (!unit.verse.devanagari) throw new Error(`Nyāyasūtra ${h}: no sūtra text`);
      sutras.push(unit);
    } else {
      const { label, pages } = splitLabel(h);
      const g: NsGroup = { title: /^Part \d+ · /.test(h) ? h : label, pages: /^Part /.test(h) ? null : pages, lines: [], later: [], passages: [] };
      const holder = { later: g.later, notes: [] as Para[], variants: [] as string[], passages: g.passages, draft: r.draft, lines: g.lines };
      readBody(h, r.body, holder);
      if (holder.notes.length || holder.variants.length) throw new Error(`Nyāyasūtra ${h}: notes outside a passage`);
      before.push(g);
      if (r.lead) pendingLead = r.lead;
    }
  }

  // sūtra keys are unique and each instalment's sūtras follow the previous one's
  const seen = new Set<string>();
  for (const s of sutras) {
    if (seen.has(s.key)) throw new Error(`Nyāyasūtra: sūtra ${s.key} appears twice`);
    seen.add(s.key);
  }
  if (before.length) throw new Error(`Nyāyasūtra: material after the last sūtra that no sūtra holds (“${before[0].title}”)`);
  if (instalments.length !== 30) throw new Error(`Nyāyasūtra: expected 30 instalments, found ${instalments.length}`);

  let passages = 0, chunks = 0, variantLines = 0, draftNotes = 0;
  for (const u of sutras) {
    variantLines += u.variants.length;
    draftNotes += u.draft.length;
    for (const g of u.before) for (const p of g.passages) { passages++; chunks += p.chunks.length; variantLines += p.variants.length; }
    for (const p of u.passages) { passages++; chunks += p.chunks.length; variantLines += p.variants.length; }
  }
  return { title: h1.text, about, plan, instalments, sutras, report: { sutras: sutras.length, passages, chunks, variantLines, draftNotes } };
}

/** Every English and Sanskrit paragraph the parse holds, as plain text, for fidelity checks. */
export function allText(p: ParsedNs): string[] {
  const out: string[] = [];
  p.about.forEach((a) => out.push(plain(a.runs)));
  p.plan.forEach((a) => out.push(plain(a)));
  const passage = (x: NsPassage) => {
    for (const c of x.chunks) out.push(c.devanagari, ...c.iast, ...c.en.map(plain));
    out.push(...x.notes.map(plain), ...x.variants, ...x.closing.map(plain));
  };
  for (const u of p.sutras) {
    if (u.lead) u.lead.paras.forEach((x) => out.push(plain(x)));
    for (const g of u.before) { g.lines.forEach((l) => out.push(plain(l))); out.push(...g.later); g.passages.forEach(passage); }
    out.push(...u.later, u.verse.devanagari, ...u.verse.iast, plain(u.verse.en), ...u.notes.map(plain), ...u.variants, ...u.draft.map(plain));
    u.passages.forEach(passage);
  }
  return out;
}
