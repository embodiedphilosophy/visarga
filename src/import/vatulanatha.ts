/**
 * Importer for the Visarga Edition of the Vātūlanātha-sūtras with Anantaśakti's Vṛtti: the editor's own
 * document, saved as Markdown in content/source. It has an editorial note, the opening verses and
 * introduction, thirteen sūtras (each with an optional lead-in, the sūtra, the vṛtti, notes and zero or
 * more apparatus blocks), the conclusion, and a glossary section that holds the sigla and the
 * corrections register.
 *
 * The English is never reworded: emphasis becomes runs and nothing else changes. The Sanskrit is
 * checked: every apparatus lemma must be found in its own segment, every correction must be present
 * in its segment, and the Devanāgarī must match the IAST. Anything unexpected throws.
 */
import { parse as parseYaml } from "yaml";
import { plain, runs, type Para } from "./manuscript";
import { devanagariMatchesDivided } from "./nirnaya";

export interface NoteItem { list: boolean; runs: Para }

/** One unit of the text: the Devanāgarī, the IAST (plain and with its emphasis) and the English. */
export interface VnUnit {
  devanagari: string;
  iast: string;
  iastRuns: Para;
  english: Para;
}

export interface VnReading { text: string; sigla: string[]; adopted?: boolean; note?: string }
export interface VnRendering { status: "in_text" | "on_record" | "declined" | "alternative"; en: string; construal?: string; credit?: string; note?: string; /** The witnesses an alternative rendering rests on. */ basis?: string }
export type VnKind = "variant" | "emendation" | "division" | "construal" | "crux" | "kfn-adopted" | "correction";
export interface VnApparatus {
  id: string;
  segment: string;
  part: "verse" | "introduction" | "commentary";
  lemma: string;
  kind: VnKind;
  status: "open" | "settled";
  readings: VnReading[];
  renderings: VnRendering[];
  note?: string;
}

export interface VnCorrection { segment: string; kind: string; from: string; to: string; note: string }

export interface VnSutra {
  n: number;
  title: string;
  /** The commentator's lead-in, when the sūtra has one. */
  lead: VnUnit | null;
  /** The sūtra itself: its Devanāgarī and IAST, and the English in bold. */
  sutra: VnUnit;
  vrtti: VnUnit[];
  notes: NoteItem[];
  apparatus: VnApparatus[];
}

export interface VnGroup { title: string; first: number; last: number; intro: Para }

export type AboutItem = { kind: "p"; runs: Para } | { kind: "table"; rows: string[][] };

export interface ParsedVn {
  title: string;
  about: AboutItem[];
  opening: {
    intro: Para;
    /** The invocation, the title line and the six verses. */
    units: VnUnit[];
    introduction: VnUnit;
    notes: NoteItem[];
    apparatus: VnApparatus[];
  };
  groups: VnGroup[];
  sutras: VnSutra[];
  conclusion: { intro: Para; units: VnUnit[]; notes: NoteItem[] };
  /** The sigla table of the apparatus: [siglum, witness]. */
  sigla: [string, string][];
  corrections: { source: string; items: VnCorrection[] };
  report: { units: number; devanagariMismatch: string[]; lemmasNotFound: string[]; correctionsNotFound: string[] };
}

const DEVA = /[ऀ-ॿ]/;
const norm = (s: string) => s.replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();

/** True when the Devanāgarī is the IAST letter for letter, whatever the word division and sandhi spelling (a divided "ṃ a" is joined as "ma"). */
export function devanagariMatches(deva: string, iast: string): boolean {
  const i = iast.replace(/r̥/g, "ṛ").replace(/\//g, " ");
  if (devanagariMatchesDivided(deva, i.replace(/ṃ (?=[aāiīuūeoṛ])/g, "m "))) return true;
  // last resort: a final anusvāra and "m" are the same letter where words are joined
  return devanagariMatchesDivided(deva.replace(/ं/g, "म्"), i.replace(/ṃ/g, "m"));
}

export type Kind = "h1" | "h2" | "h3" | "p" | "li" | "yaml" | "row";
export interface Block { kind: Kind; text: string }

export function blocks(md: string): Block[] {
  const yamls: string[] = [];
  const stripped = md.replace(/\r/g, "").replace(/```yaml\n([\s\S]*?)```/g, (_, y: string) => `@@YAML${yamls.push(y) - 1}@@`);
  const out: Block[] = [];
  for (const raw of stripped.split(/\n{2,}/)) {
    const t = raw.trim();
    if (!t) continue;
    const y = /^@@YAML(\d+)@@$/.exec(t);
    if (y) out.push({ kind: "yaml", text: yamls[Number(y[1])] });
    else if (t.startsWith("### ")) out.push({ kind: "h3", text: t.slice(4) });
    else if (t.startsWith("## ")) out.push({ kind: "h2", text: t.slice(3) });
    else if (t.startsWith("# ")) out.push({ kind: "h1", text: t.slice(2) });
    else if (t.startsWith("- ")) out.push({ kind: "li", text: t.slice(2) });
    else if (t.startsWith("|")) out.push({ kind: "row", text: t });
    else out.push({ kind: "p", text: t });
  }
  return out;
}

export const cells = (row: string) => row.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
const isBold = (t: string) => /^\*\*[^*].*\*\*$/s.test(t);
const isItalicOnly = (t: string) => /^\*[^*].*\*$/s.test(t);

/** Devanāgarī, italic IAST, English: three paragraphs, with the bold of the sūtra lines removed when `bold` is set. */
function triplet(bs: Block[], at: number, where: string, bold = false): VnUnit {
  const [d, i, e] = [bs[at], bs[at + 1], bs[at + 2]];
  if (!d || !i || !e || d.kind !== "p" || i.kind !== "p" || e.kind !== "p") throw new Error(`Vātūlanātha ${where}: expected Devanāgarī, IAST and English`);
  const dt = bold ? d.text.replace(/^\*\*|\*\*$/g, "") : d.text;
  if (!DEVA.test(dt)) throw new Error(`Vātūlanātha ${where}: first paragraph is not Devanāgarī`);
  if (!isItalicOnly(i.text)) throw new Error(`Vātūlanātha ${where}: second paragraph is not italic IAST`);
  if (DEVA.test(e.text)) throw new Error(`Vātūlanātha ${where}: Devanāgarī found in the English`);
  const iastRuns = runs(i.text.slice(1, -1));
  return { devanagari: dt, iast: plain(iastRuns), iastRuns, english: runs(bold ? e.text.replace(/^\*\*|\*\*$/g, "") : e.text) };
}

export function readApparatus(label: string, y: string): VnApparatus {
  const o = parseYaml(y) as Record<string, unknown>;
  if (o.visarga !== "apparatus/1") throw new Error(`Vātūlanātha: apparatus block is not apparatus/1 (${label})`);
  const m = /^\*\*Apparatus\*\* · (\S+) · ([\w-]+), (\w+)$/.exec(label);
  if (!m) throw new Error(`Vātūlanātha: unrecognised apparatus label “${label}”`);
  if (m[1] !== o.id || m[2] !== o.kind || m[3] !== o.status) throw new Error(`Vātūlanātha: apparatus label and block disagree (${label})`);
  const kinds = ["variant", "emendation", "division", "construal", "crux", "kfn-adopted", "correction"];
  if (!kinds.includes(String(o.kind))) throw new Error(`Vātūlanātha ${o.id}: unknown kind ${o.kind}`);
  if (o.status !== "open" && o.status !== "settled") throw new Error(`Vātūlanātha ${o.id}: unknown status ${o.status}`);
  const readings = ((o.readings as Record<string, unknown>[] | undefined) ?? []).map((r) => ({
    text: String(r.text),
    sigla: ((r.sigla as unknown[] | undefined) ?? []).map(String),
    ...(r.adopted ? { adopted: true } : {}),
    ...(r.note ? { note: String(r.note) } : {}),
  }));
  const renderings = ((o.renderings as Record<string, unknown>[] | undefined) ?? []).map((r) => {
    if (!["in_text", "on_record", "declined", "alternative"].includes(String(r.status))) throw new Error(`Vātūlanātha ${o.id}: unknown rendering status ${r.status}`);
    return {
      status: r.status as VnRendering["status"], en: String(r.en),
      ...(r.construal ? { construal: String(r.construal) } : {}),
      ...(r.credit ? { credit: String(r.credit) } : {}),
      ...(r.note ? { note: String(r.note) } : {}),
      ...(r.basis ? { basis: String(r.basis) } : {}),
    };
  });
  return {
    id: String(o.id), segment: String(o.segment), part: o.part as VnApparatus["part"], lemma: String(o.lemma),
    kind: o.kind as VnKind, status: o.status as VnApparatus["status"], readings, renderings,
    ...(o.note ? { note: String(o.note) } : {}),
  };
}

export const items = (bs: Block[]): NoteItem[] => bs.map((b) => ({ list: b.kind === "li", runs: runs(b.text) }));

/** Parse a run of blocks that follows an h3 sūtra heading. */
function readSutra(n: number, title: string, bs: Block[]): VnSutra {
  const where = `sūtra ${n}`;
  let i = 0;
  let lead: VnUnit | null = null;
  if (bs[i]?.text === "**Lead-in**") { lead = triplet(bs, i + 1, `${where} lead-in`); i += 4; }
  if (bs[i]?.text !== `**Sūtra ${n}**`) throw new Error(`Vātūlanātha ${where}: expected the sūtra after the lead-in`);
  const sutra = triplet(bs, i + 1, `${where} sūtra`, true);
  i += 4;
  if (bs[i]?.text !== "**Vṛtti**") throw new Error(`Vātūlanātha ${where}: expected the Vṛtti`);
  i++;
  const vrtti: VnUnit[] = [];
  while (i < bs.length && bs[i].text !== "**Notes**" && !bs[i].text.startsWith("**Apparatus**")) { vrtti.push(triplet(bs, i, `${where} vṛtti ${vrtti.length + 1}`)); i += 3; }
  if (!vrtti.length) throw new Error(`Vātūlanātha ${where}: no vṛtti`);
  let notes: NoteItem[] = [];
  if (bs[i]?.text === "**Notes**") {
    i++;
    const nb: Block[] = [];
    while (i < bs.length && bs[i].kind === "li") nb.push(bs[i++]);
    notes = items(nb);
  }
  const apparatus: VnApparatus[] = [];
  while (i < bs.length) {
    if (!bs[i].text.startsWith("**Apparatus**") || bs[i + 1]?.kind !== "yaml") throw new Error(`Vātūlanātha ${where}: unexpected block “${bs[i].text.slice(0, 40)}”`);
    apparatus.push(readApparatus(bs[i].text, bs[i + 1].text));
    i += 2;
  }
  return { n, title, lead, sutra, vrtti, notes, apparatus };
}

export function parseVatulanatha(md: string): ParsedVn {
  const all = blocks(md);
  const h1 = all.find((b) => b.kind === "h1");
  if (!h1) throw new Error("Vātūlanātha: no title");

  // Split into sections at each h2, dropping the embedded request to the code assistant.
  const sections: { title: string; blocks: Block[] }[] = [];
  for (const b of all) {
    if (b.kind === "h1") continue;
    if (b.kind === "h2") sections.push({ title: b.text, blocks: [] });
    else sections.at(-1)?.blocks.push(b);
  }
  const sec = (re: RegExp) => {
    const s = sections.filter((x) => re.test(x.title));
    if (!s.length) throw new Error(`Vātūlanātha: no section matching ${re}`);
    return s;
  };

  // Editorial note: paragraphs, with the witnesses table as rows.
  const about: AboutItem[] = [];
  let rows: string[][] = [];
  for (const b of sec(/^Editorial note/)[0].blocks) {
    if (b.kind === "row") { if (!/^\|[-\s|]+\|$/.test(b.text)) rows.push(cells(b.text)); continue; }
    if (rows.length) { about.push({ kind: "table", rows }); rows = []; }
    about.push({ kind: "p", runs: runs(b.text) });
  }
  if (rows.length) about.push({ kind: "table", rows });

  // Opening verses and introduction.
  const ob = sec(/^Maṅgala and introduction/)[0].blocks;
  const openIntro = runs(ob[0].text);
  let i = 1;
  const openUnits: VnUnit[] = [];
  while (i < ob.length && ob[i].text !== "**Introduction to the sūtras**") { openUnits.push(triplet(ob, i, `opening unit ${openUnits.length + 1}`)); i += 3; }
  if (openUnits.length !== 8) throw new Error(`Vātūlanātha: expected the invocation, the title line and six verses, found ${openUnits.length} units`);
  i++;
  const introduction = triplet(ob, i, "introduction");
  i += 3;
  if (ob[i]?.text !== "**Notes**") throw new Error("Vātūlanātha: expected the notes after the introduction");
  i++;
  const openNotes: Block[] = [];
  while (i < ob.length && ob[i].kind === "li") openNotes.push(ob[i++]);
  const openApp: VnApparatus[] = [];
  while (i < ob.length) { openApp.push(readApparatus(ob[i].text, ob[i + 1].text)); i += 2; }

  // The sūtras, by group.
  const groups: VnGroup[] = [];
  const sutras: VnSutra[] = [];
  for (const s of sections.filter((x) => /^Sūtras \d+–\d+$/.test(x.title))) {
    const [a, z] = s.title.replace("Sūtras ", "").split("–").map(Number);
    groups.push({ title: s.title, first: a, last: z, intro: runs(s.blocks[0].text) });
    let cur: { n: number; title: string; bs: Block[] } | null = null;
    const flush = () => { if (cur) sutras.push(readSutra(cur.n, cur.title, cur.bs)); cur = null; };
    for (const b of s.blocks.slice(1)) {
      if (b.kind === "h3") {
        flush();
        const m = /^Sūtra (\d+) — (.+)$/.exec(b.text);
        if (!m) throw new Error(`Vātūlanātha: unrecognised sūtra heading “${b.text}”`);
        cur = { n: Number(m[1]), title: m[2], bs: [] };
      } else if (cur) cur.bs.push(b);
      else throw new Error(`Vātūlanātha: block before the first sūtra of ${s.title}`);
    }
    flush();
  }

  // Conclusion and colophons.
  const cb = sec(/^Conclusion and colophons/)[0].blocks;
  const concUnits: VnUnit[] = [];
  let j = 1;
  while (j < cb.length && cb[j].text !== "**Notes**") { concUnits.push(triplet(cb, j, `conclusion unit ${concUnits.length + 1}`)); j += 3; }
  const concNotes: Block[] = [];
  if (cb[j]?.text === "**Notes**") { j++; while (j < cb.length && cb[j].kind === "li") concNotes.push(cb[j++]); }
  if (j < cb.length) throw new Error(`Vātūlanātha: unexpected block at the end of the conclusion: “${cb[j].text.slice(0, 40)}”`);

  // Sigla and corrections, from the glossary section.
  const gb = sec(/^Glossary and textual notes/)[0].blocks;
  const sigla: [string, string][] = [];
  let afterSigla = false;
  for (const b of gb) {
    if (b.kind === "p" && b.text === "**Sigla**") { afterSigla = true; continue; }
    if (afterSigla && b.kind === "row") { if (!/^\|[-\s|]+\|$/.test(b.text)) { const c = cells(b.text); if (c[0] !== "Siglum") sigla.push([c[0], c[1]]); } continue; }
    if (afterSigla && b.kind !== "row") afterSigla = false;
  }
  const cy = gb.find((b) => b.kind === "yaml" && /visarga: corrections\/1/.test(b.text));
  if (!cy) throw new Error("Vātūlanātha: no corrections register");
  const co = parseYaml(cy.text) as { source: string; corrections: VnCorrection[] };
  const corrections = { source: String(co.source), items: co.corrections.map((c) => ({ segment: c.segment, kind: c.kind, from: String(c.from), to: String(c.to), note: String(c.note ?? "") })) };

  // Checks: the Sanskrit of each segment.
  const segText = new Map<string, string>();
  const put = (seg: string, ...u: (VnUnit | null)[]) => segText.set(seg, norm(u.filter(Boolean).map((x) => x!.iast).join(" ")));
  openUnits.slice(2).forEach((u, k) => put(`vns.mangala.${k + 1}`, u));
  put("vns.opening", openUnits[0], openUnits[1]);
  put("vns.intro", introduction);
  for (const s of sutras) put(`vns.${s.n}`, s.lead, s.sutra, ...s.vrtti);
  put("vns.colophon", ...concUnits);

  const lemmasNotFound: string[] = [];
  for (const a of [...openApp, ...sutras.flatMap((s) => s.apparatus)]) {
    const t = segText.get(a.segment);
    if (!t) throw new Error(`Vātūlanātha ${a.id}: unknown segment ${a.segment}`);
    if (!t.includes(norm(a.lemma))) lemmasNotFound.push(a.id);
  }
  const correctionsNotFound: string[] = [];
  for (const c of corrections.items) {
    const t = segText.get(c.segment);
    if (!t) throw new Error(`Vātūlanātha: correction in unknown segment ${c.segment}`);
    // a stem ending in -a may run on into a following vowel ("śṛṅgāṭaka" in "śṛṅgāṭakākāro")
    if (!t.includes(norm(c.to).replace(/a$/, ""))) correctionsNotFound.push(`${c.segment}: ${c.to}`);
  }

  const units = [...openUnits, introduction, ...sutras.flatMap((s) => [...(s.lead ? [s.lead] : []), s.sutra, ...s.vrtti]), ...concUnits];
  const mismatch = units.filter((u) => !devanagariMatches(u.devanagari, u.iast)).map((u) => u.iast.slice(0, 40));

  return {
    title: h1.text,
    about,
    opening: { intro: openIntro, units: openUnits, introduction, notes: items(openNotes), apparatus: openApp },
    groups,
    sutras,
    conclusion: { intro: runs(cb[0].text), units: concUnits, notes: items(concNotes) },
    sigla,
    corrections,
    report: { units: units.length, devanagariMismatch: mismatch, lemmasNotFound, correctionsNotFound },
  };
}

/** Every English and Sanskrit paragraph the parse holds, as plain text, for fidelity checks. */
export function allText(p: ParsedVn): string[] {
  const out: string[] = [];
  for (const a of p.about) {
    if (a.kind === "p") out.push(plain(a.runs));
  }
  const unit = (u: VnUnit) => out.push(u.devanagari, u.iast, plain(u.english));
  out.push(plain(p.opening.intro));
  p.opening.units.forEach(unit);
  unit(p.opening.introduction);
  p.opening.notes.forEach((n) => out.push(plain(n.runs)));
  for (const g of p.groups) out.push(plain(g.intro));
  for (const s of p.sutras) {
    if (s.lead) unit(s.lead);
    unit(s.sutra);
    s.vrtti.forEach(unit);
    s.notes.forEach((n) => out.push(plain(n.runs)));
  }
  out.push(plain(p.conclusion.intro));
  p.conclusion.units.forEach(unit);
  p.conclusion.notes.forEach((n) => out.push(plain(n.runs)));
  return out;
}
