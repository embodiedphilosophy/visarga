/**
 * Importer for the Visarga translation of the Gauḍapādīya Kārikā (Āgamaśāstra) with the Māṇḍūkya Upaniṣad,
 * saved as Markdown in content/source ("gaudapadiya-karika-visarga-edition.md").
 *
 * Layout: "## Note on the translation" (paragraphs and a bullet list); then seventeen instalments, each
 * "## Instalment N: title" with an introduction and one "### MU n" or "### Kārikā p.n" per unit, then
 * "## Apparatus and open questions: Instalment N" (a YAML block, then the open questions); and last
 * "## Decisions left for the whole text".
 *
 * A unit is Devanāgarī, italic IAST and English; some units open with a line of the same three (the formula
 * "atraite ślokā bhavanti", or the name of the prakaraṇa), some end with the prakaraṇa's colophon, and most
 * have a "**Note.**". The Upaniṣad sections and the kārikās are kept in the order the edition prints them,
 * interleaved.
 *
 * The English is never reworded: emphasis becomes runs and nothing else changes. The Sanskrit is checked:
 * every unit's number must match its heading, and every lemma must be found in its own unit. Anything
 * unexpected throws.
 */
import { parse as parseYaml } from "yaml";
import { plain, runs, type Para } from "./manuscript";
import { blocks, devanagariMatches, items, type Block, type NoteItem } from "./vatulanatha";

export interface GkLine { devanagari: string; iast: string; english: Para }
export interface GkReading { source: string; text: string }
export interface GkEntry {
  id: string;
  /** Where the editors put it: "1.6cd", "mu.1-6", "2.colophon". */
  locus: string;
  page: number;
  kind: string;
  lemma?: string;
  readings: GkReading[];
  adopted?: string;
  /** Alternative construals, where the editors list them rather than witnesses. */
  options?: string[];
  note?: string;
}
export interface GkUnit {
  /** "mu.1" … "mu.12", "1.1" … "4.100". */
  key: string;
  prakarana: 1 | 2 | 3 | 4;
  /** The formula or the prakaraṇa's name that stands before the first unit of a run. */
  lead: GkLine | null;
  devanagari: string;
  iast: string;
  iastRuns: Para;
  english: Para;
  notes: NoteItem[];
  /** The colophon of the prakaraṇa, after its last verse. */
  colophon: GkLine | null;
  apparatus: GkEntry[];
  instalment: number;
}
export interface GkInstalment { n: number; title: string; intro: Para[]; questions: NoteItem[] }
export type GkAbout = { kind: "p"; runs: Para } | { kind: "li"; runs: Para };
export interface ParsedGk {
  title: string;
  about: GkAbout[];
  units: GkUnit[];
  instalments: GkInstalment[];
  decisions: { intro: Para | null; items: Para[] };
  edition: string;
  report: { units: number; devanagariMismatch: string[]; lemmasNotFound: string[] };
}

const DEVA = /[ऀ-ॿ]/;
const squash = (s: string) => s.replace(/[\s\-‐–—'’‘"“”()\[\]|,.;:?!…*/]/g, "").replace(/r̥/g, "ṛ");
const italicOnly = (t: string) => /^\*[^*].*\*$/s.test(t);

/** "*a |* *b || 1 ||*" is one italic line whose halves the exporter set apart. */
function iastLine(t: string, where: string): { text: string; runs: Para } {
  const joined = t.replace(/\*\s+\*/g, " ");
  if (!italicOnly(joined) || DEVA.test(joined)) throw new Error(`Gauḍapādīya ${where}: expected italic IAST, got “${t.slice(0, 40)}”`);
  const r = runs(joined.slice(1, -1));
  return { text: plain(r), runs: r };
}

type Kind3 = "D" | "I" | "E";
function classify(b: Block): Kind3 | "N" {
  if (b.kind !== "p") throw new Error(`Gauḍapādīya: unexpected ${b.kind} “${b.text.slice(0, 40)}” in a unit`);
  if (/^\*\*Note\.\*\*/.test(b.text)) return "N";
  if (DEVA.test(b.text)) return "D";
  if (italicOnly(b.text.replace(/\*\s+\*/g, " "))) return "I";
  return "E";
}

/** Split the paragraphs of a unit into its Devanāgarī, IAST and English lines, in order (1, or 2 where a lead-in precedes). */
function triples(bs: Block[], where: string): GkLine[] {
  const ks = bs.map(classify);
  if (ks.includes("N")) throw new Error(`Gauḍapādīya ${where}: a note in the middle of a unit`);
  const n = ks.length / 3;
  if (!Number.isInteger(n) || n < 1 || n > 2) throw new Error(`Gauḍapādīya ${where}: expected 3 or 6 paragraphs, found ${ks.length}`);
  const want = [..."D".repeat(n), ..."I".repeat(n), ..."E".repeat(n)];
  if (ks.join("") !== want.join("")) throw new Error(`Gauḍapādīya ${where}: paragraphs out of order (${ks.join("")})`);
  return Array.from({ length: n }, (_, i) => ({ devanagari: bs[i].text, iast: iastLine(bs[n + i].text, where).text, english: runs(bs[2 * n + i].text) }));
}

/** The units a locus names: "2.6, 2.7" is two; "4.73-74" runs from 4.73 to 4.74; "mu.8-12" is MU 8 to 12. */
function unitsOf(locus: string, first: string, units: GkUnit[]): GkUnit[] {
  const keys = new Set<string>([first]);
  const mu = /^mu\.(\d+)-(\d+)/.exec(locus);
  if (mu) for (let n = Number(mu[1]); n <= Number(mu[2]); n++) keys.add(`mu.${n}`);
  const range = /^([1-4])\.(\d+)-(\d+)/.exec(locus);
  if (range) for (let n = Number(range[2]); n <= Number(range[3]); n++) keys.add(`${range[1]}.${n}`);
  for (const m of locus.matchAll(/\b([1-4]\.\d+)(?![-\d])/g)) keys.add(m[1]);
  return units.filter((u) => keys.has(u.key));
}

const PRAKARANA: Record<string, 1 | 2 | 3 | 4> = { "1": 1, "2": 2, "3": 3, "4": 4 };

export function parseGaudapadiya(md: string): ParsedGk {
  const all = blocks(md);
  const h1 = all.find((b) => b.kind === "h1");
  if (!h1) throw new Error("Gauḍapādīya: no title");
  let i = all.indexOf(h1) + 1;
  if (all[i]?.kind !== "h2" || all[i].text !== "Note on the translation") throw new Error("Gauḍapādīya: expected “## Note on the translation”");
  i++;
  const about: GkAbout[] = [];
  while (i < all.length && all[i].kind !== "h2") {
    const b = all[i++];
    if (b.kind !== "p" && b.kind !== "li") throw new Error(`Gauḍapādīya: unexpected ${b.kind} in the note on the translation`);
    about.push({ kind: b.kind, runs: runs(b.text) });
  }

  const units: GkUnit[] = [];
  const instalments: GkInstalment[] = [];
  const entries: { entry: GkEntry; instalment: number }[] = [];
  let edition = "";
  let decisions: ParsedGk["decisions"] | null = null;
  while (i < all.length) {
    const h = all[i];
    if (h.kind !== "h2") throw new Error(`Gauḍapādīya: expected a heading, got “${h.text.slice(0, 50)}”`);
    let j = i + 1;
    while (j < all.length && all[j].kind !== "h2") j++;
    const body = all.slice(i + 1, j);
    i = j;

    const inst = /^Instalment (\d+): (.+)$/.exec(h.text);
    if (inst) {
      const n = Number(inst[1]);
      if (n !== instalments.length + 1) throw new Error(`Gauḍapādīya: instalment ${n} out of order`);
      let k = 0;
      const intro: Para[] = [];
      while (k < body.length && body[k].kind === "p") intro.push(runs(body[k++].text));
      instalments.push({ n, title: inst[2], intro, questions: [] });
      while (k < body.length) {
        const uh = body[k];
        const m = /^(?:MU (\d+)|Kārikā ([1-4])\.(\d+))$/.exec(uh.kind === "h3" ? uh.text : "");
        if (!m) throw new Error(`Gauḍapādīya instalment ${n}: expected a unit heading, got “${uh.text.slice(0, 40)}”`);
        let e = k + 1;
        while (e < body.length && body[e].kind !== "h3") e++;
        const ub = body.slice(k + 1, e);
        k = e;
        const key = m[1] ? `mu.${m[1]}` : `${m[2]}.${m[3]}`;
        const noteAt = ub.findIndex((b) => b.kind === "p" && /^\*\*Note\.\*\*/.test(b.text));
        const main = triples(noteAt < 0 ? ub : ub.slice(0, noteAt), key);
        let colophon: GkLine | null = null;
        let notes: NoteItem[] = [];
        if (noteAt >= 0) {
          const nt = ub[noteAt].text.replace(/^\*\*Note\.\*\*\s*/, "");
          if (!nt) throw new Error(`Gauḍapādīya ${key}: an empty note`);
          notes = [{ list: false, runs: runs(nt) }];
          const rest = ub.slice(noteAt + 1);
          if (rest.length) {
            const c = triples(rest, `${key} colophon`);
            if (c.length !== 1) throw new Error(`Gauḍapādīya ${key}: more than one colophon`);
            colophon = c[0];
          }
        }
        const verse = main[main.length - 1];
        const num = /\|\|\s*(\d+)\s*\|\|\s*$/.exec(verse.iast);
        const want = m[1] ?? m[3];
        if (!num || num[1] !== want) throw new Error(`Gauḍapādīya ${key}: the verse is numbered ${num?.[1] ?? "?"} in the IAST`);
        const ir = iastLine(ub[main.length * 2 - 1].text, key);
        units.push({
          key, prakarana: m[1] ? 1 : PRAKARANA[m[2]], lead: main.length === 2 ? main[0] : null,
          devanagari: verse.devanagari, iast: ir.text, iastRuns: ir.runs, english: verse.english,
          notes, colophon, apparatus: [], instalment: n,
        });
      }
      continue;
    }

    const app = /^Apparatus and open questions: Instalment (\d+)$/.exec(h.text);
    if (app) {
      const n = Number(app[1]);
      const y = body.find((b) => b.kind === "yaml");
      if (!y) throw new Error(`Gauḍapādīya: no apparatus for instalment ${n}`);
      const o = parseYaml(y.text) as { visarga?: string; text?: string; edition?: string; entries?: Record<string, unknown>[] };
      if (o.visarga !== "apparatus/1" || o.text !== "gaudapada-karika") throw new Error(`Gauḍapādīya: instalment ${n}: the apparatus block is not apparatus/1 for gaudapada-karika`);
      edition = String(o.edition ?? edition);
      for (const e of o.entries ?? []) {
        entries.push({
          instalment: n,
          entry: {
            id: String(e.id), locus: String(e.locus), page: Number(e.page), kind: String(e.kind),
            lemma: e.lemma === undefined ? undefined : String(e.lemma),
            readings: ((e.readings as Record<string, unknown>[] | undefined) ?? []).map((r) => ({ source: String(r.source), text: String(r.text) })),
            adopted: e.adopted === undefined ? undefined : String(e.adopted),
            note: e.note === undefined ? undefined : String(e.note),
          },
        });
      }
      const qi = body.findIndex((b) => b.kind === "p" && /^\*\*Open questions/.test(b.text));
      if (qi < 0) throw new Error(`Gauḍapādīya: instalment ${n}: no open questions`);
      const rest = body.slice(qi + 1);
      if (rest.some((b) => b.kind !== "li")) throw new Error(`Gauḍapādīya: instalment ${n}: open questions should be a list`);
      instalments[n - 1].questions = items(rest);
      continue;
    }

    if (h.text === "Decisions left for the whole text") {
      const ps = body.filter((b) => b.kind === "p");
      const numbered = ps.filter((b) => /^\d+\.\s/.test(b.text));
      const intro = ps.filter((b) => !/^\d+\.\s/.test(b.text));
      if (intro.length > 1) throw new Error("Gauḍapādīya: more than one introduction to the decisions");
      decisions = { intro: intro[0] ? runs(intro[0].text) : null, items: numbered.map((b) => runs(b.text.replace(/^\d+\.\s+/, ""))) };
      continue;
    }
    throw new Error(`Gauḍapādīya: unrecognised section “${h.text.slice(0, 60)}”`);
  }
  if (!decisions) throw new Error("Gauḍapādīya: no decisions section");
  if (instalments.length !== 17) throw new Error(`Gauḍapādīya: expected 17 instalments, found ${instalments.length}`);

  // Order: the Upaniṣad 1–12 once each, and the kārikās 1.1–1.29, 2.1–2.38, 3.1–3.48, 4.1–4.100.
  const muN = units.filter((u) => u.key.startsWith("mu.")).map((u) => Number(u.key.slice(3)));
  if (muN.join() !== Array.from({ length: 12 }, (_, x) => x + 1).join()) throw new Error("Gauḍapādīya: the Māṇḍūkya sections are not 1–12 in order");
  const COUNTS = [29, 38, 48, 100];
  COUNTS.forEach((c, p) => {
    const got = units.filter((u) => !u.key.startsWith("mu.") && u.prakarana === p + 1).map((u) => Number(u.key.split(".")[1]));
    if (got.join() !== Array.from({ length: c }, (_, x) => x + 1).join()) throw new Error(`Gauḍapādīya: prakaraṇa ${p + 1} should have ${c} verses in order`);
  });
  if (units.filter((u) => u.colophon).length !== 4) throw new Error("Gauḍapādīya: expected four prakaraṇa colophons");

  const byKey = new Map(units.map((u) => [u.key, u]));
  const lastOf = (p: number) => units.filter((u) => u.prakarana === p && !u.key.startsWith("mu.")).at(-1)!;
  const lemmasNotFound: string[] = [];
  for (const { entry, instalment } of entries) {
    let key: string;
    const l = entry.locus;
    let m: RegExpExecArray | null;
    if ((m = /^mu\.(\d+)/.exec(l))) key = `mu.${m[1]}`;
    else if ((m = /^([1-4])\.colophon$/.exec(l))) key = lastOf(Number(m[1])).key;
    else if ((m = /^([1-4]\.\d+)/.exec(l))) key = m[1];
    else throw new Error(`Gauḍapādīya ${entry.id}: unrecognised locus “${l}”`);
    const u = byKey.get(key);
    if (!u) throw new Error(`Gauḍapādīya ${entry.id}: no unit ${key}`);
    if (u.instalment !== instalment) throw new Error(`Gauḍapādīya ${entry.id}: belongs to instalment ${u.instalment}, listed in ${instalment}`);
    u.apparatus.push(entry);
    if (entry.lemma) {
      // a lemma may be several fragments ("a … b") and a locus may span several verses ("2.6, 2.7", "4.73-74")
      const span = unitsOf(entry.locus, key, units);
      const hay = squash(span.flatMap((x) => [x.iast, x.lead?.iast ?? "", x.colophon?.iast ?? ""]).join(""));
      const frags = entry.lemma.replace(/[\[\]]/g, "").split("…").map(squash).filter((f) => f.length > 3);
      if (frags.some((f) => !hay.includes(f))) lemmasNotFound.push(entry.id);
    }
  }
  const lines = units.flatMap((u) => [[u.key, u.devanagari, u.iast], ...(u.lead ? [[u.key, u.lead.devanagari, u.lead.iast]] : []), ...(u.colophon ? [[u.key, u.colophon.devanagari, u.colophon.iast]] : [])]);
  const devanagariMismatch = lines.filter(([, d, r]) => !devanagariMatches(d.replace(/^\(|\)$/g, ""), r.replace(/^\(|\)$/g, "").replace(/\s*\|\|\s*\d+\s*\|\|\s*$/, ""))).map(([k]) => k);

  return { title: h1.text, about, units, instalments, decisions, edition, report: { units: units.length, devanagariMismatch, lemmasNotFound } };
}

/** Every English and Sanskrit paragraph the parse holds, as plain text, for fidelity checks. */
export function gkAllText(p: ParsedGk): string[] {
  const out: string[] = [];
  for (const a of p.about) out.push(plain(a.runs));
  for (const ins of p.instalments) { out.push(...ins.intro.map(plain), ...ins.questions.map((q) => plain(q.runs))); }
  for (const u of p.units) {
    if (u.lead) out.push(u.lead.devanagari, u.lead.iast, plain(u.lead.english));
    out.push(u.devanagari, u.iast, plain(u.english), ...u.notes.map((n) => plain(n.runs)));
    if (u.colophon) out.push(u.colophon.devanagari, u.colophon.iast, plain(u.colophon.english));
  }
  if (p.decisions.intro) out.push(plain(p.decisions.intro));
  out.push(...p.decisions.items.map(plain));
  return out;
}
