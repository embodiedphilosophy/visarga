/**
 * Importer for the Visarga working translation of Abhinavagupta's Parātriṃśikāvivaraṇa (the Vivaraṇa on the
 * Parātriṃśikā), saved as Markdown in content/source ("paratrimsikavivarana-visarga-edition.md").
 *
 * Layout: "## Edition note" (paragraphs and a bullet list); then instalments, each "## Instalment 1a — title (KSTS pp. 1–3)"
 * with an introduction and one "###" for each unit: "### Maṅgala 1 (KSTS p. 1)", "### PT 1 — the Goddess's question (KSTS p. 3)"
 * and "### §1 Title (KSTS pp. 3–4)". A unit is "**देवनागरी**", "**IAST**", "**Translation**" and, when it has them,
 * "**Ṭippaṇī**" (the KSTS footnote glosses, set apart) and "**Notes**" (bullets). Each instalment but the last ends with
 * "### Apparatus — instalment N": a paragraph and a YAML block (visarga: apparatus/1). The document is unfinished:
 * the last instalment has no apparatus yet.
 *
 * Unit keys: "m.1"–"m.5" (the maṅgala verses), "pt.N" for a stretch of the Parātriṃśikā itself ("pt.1b" for the
 * second stretch headed PT 1), "s.N" for the numbered sections of the commentary ("s.12a" …). Reading order is the document's.
 *
 * The English is never reworded: emphasis becomes runs and nothing else changes. The Sanskrit is checked (Devanāgarī against
 * IAST); each apparatus entry is attached to the unit that holds its lemma. Anything unexpected throws.
 */
import { parse as parseYaml } from "yaml";
import { plain, runs, type Para } from "./manuscript";
import { blocks, devanagariMatches, type Block } from "./vatulanatha";
import type { GkEntry } from "./gaudapadiya";

export interface PtUnit {
  key: string;
  /** "Maṅgala 1", "PT 1", "§12a". */
  label: string;
  title: Para | null;
  /** "3–4" as the heading gives it. */
  pages: string;
  instalment: string;
  kind: "mangala" | "pt" | "section";
  devanagari: string[];
  iast: string[];
  /** Paragraphs, with the bulleted lines some translations contain. */
  english: PtAbout[];
  tippani: Para[];
  notes: Para[];
  apparatus: GkEntry[];
}
export interface PtInstalment { id: string; n: number; title: string; pages: string; intro: PtAbout[]; apparatusNote: Para[]; keys: string[] }
export type PtAbout = { kind: "p" | "li"; runs: Para };
export interface ParsedPt {
  title: string;
  subtitle: string;
  about: PtAbout[];
  instalments: PtInstalment[];
  units: PtUnit[];
  sigla: Record<string, string>;
  /** Every apparatus entry, in order, with the key of the unit it was attached to (or null). */
  entries: { entry: GkEntry; unit: string | null; instalment: number }[];
  report: { units: number; devanagariMismatch: string[]; entriesUnattached: string[]; instalmentsWithoutApparatus: string[] };
}

const DEVA = /[ऀ-ॿ]/;
const fold = (s: string) => s.replace(/[\s\-‐–—'’‘"“”()\[\]|,.;:?!…*/​]/g, "").replace(/r̥/g, "ṛ").replace(/[ṃṁ]/g, "m").replace(/[’']/g, "").toLowerCase();
const PAGES = String.raw`\(KSTS pp?\. ([\d–]+)\)`;

function iastLines(b: Block, where: string): string[] {
  if (b.kind !== "p" || DEVA.test(b.text)) throw new Error(`Parātriṃśikāvivaraṇa ${where}: expected IAST`);
  return b.text.split("\n").map((l) => {
    const t = l.trim().replace(/^\*/, "").replace(/\*$/, "");
    if (t.includes("*")) throw new Error(`Parātriṃśikāvivaraṇa ${where}: emphasis inside the IAST`);
    return t;
  });
}

function unitHead(h: string): { key: string; label: string; title: Para | null; pages: string; kind: PtUnit["kind"] } {
  let m = new RegExp(String.raw`^Maṅgala (\d+) ${PAGES}$`).exec(h);
  if (m) return { key: `m.${m[1]}`, label: `Maṅgala ${m[1]}`, title: null, pages: m[2], kind: "mangala" };
  m = new RegExp(String.raw`^§(\d+[a-z]?) (.+?) ${PAGES}$`).exec(h);
  if (m) return { key: `s.${m[1]}`, label: `§${m[1]}`, title: runs(m[2]), pages: m[3], kind: "section" };
  m = new RegExp(String.raw`^PT ([\d–]+[a-z]?)( \(cont\.\))?\s*(?:[—:]\s*(.+?))?\s*${PAGES}$`).exec(h);
  if (m) return { key: `pt.${m[1].match(/^\d+/)![0]}${m[2] ? "b" : ""}`, label: `PT ${m[1]}${m[2] ?? ""}`, title: m[3] ? runs(m[3]) : null, pages: m[4], kind: "pt" };
  throw new Error(`Parātriṃśikāvivaraṇa: cannot read the unit heading “${h}”`);
}

const pageOf = (locus: string): number => {
  const m = /KSTS pp?\. (\d+)/.exec(locus);
  if (!m) throw new Error(`Parātriṃśikāvivaraṇa: locus without a page: ${locus}`);
  return Number(m[1]);
};
const pageRange = (pages: string): [number, number] => {
  const [a, b] = pages.split("–").map(Number);
  return [a, b ?? a];
};

export function parsePt(md: string): ParsedPt {
  const all = blocks(md);
  const h1 = all[0];
  if (h1?.kind !== "h1") throw new Error("Parātriṃśikāvivaraṇa: no title");
  let i = 1;
  const sub = all[i];
  if (sub?.kind !== "p") throw new Error("Parātriṃśikāvivaraṇa: expected the subtitle line");
  const subtitle = plain(runs(sub.text.replace(/[·\s]+$/, "")));
  i++;
  if (all[i]?.kind !== "h2" || all[i].text !== "Edition note") throw new Error("Parātriṃśikāvivaraṇa: expected “## Edition note”");
  i++;
  const about: PtAbout[] = [];
  while (i < all.length && all[i].kind !== "h2") {
    const b = all[i++];
    if (b.kind !== "p" && b.kind !== "li") throw new Error(`Parātriṃśikāvivaraṇa: unexpected ${b.kind} in the edition note`);
    about.push({ kind: b.kind, runs: runs(b.text) });
  }

  const units: PtUnit[] = [];
  const instalments: PtInstalment[] = [];
  const entries: ParsedPt["entries"] = [];
  const sigla: Record<string, string> = {};
  const mismatch: string[] = [];
  const withApp = new Set<number>();

  while (i < all.length) {
    const h = all[i++];
    const im = h.kind === "h2" ? new RegExp(String.raw`^Instalment (\d+)([a-z]?) — (.+?) \(KSTS pp?\. ([\d–]+)\)$`).exec(h.text) : null;
    if (!im) throw new Error(`Parātriṃśikāvivaraṇa: expected an instalment heading, got “${h.text.slice(0, 60)}”`);
    const inst: PtInstalment = { id: `${im[1]}${im[2]}`, n: Number(im[1]), title: im[3], pages: im[4], intro: [], apparatusNote: [], keys: [] };
    if (inst.n !== (instalments.length ? instalments[instalments.length - 1].n : 0) && inst.n !== (instalments.length ? instalments[instalments.length - 1].n : 0) + 1) throw new Error(`Parātriṃśikāvivaraṇa: instalment ${inst.id} out of order`);
    while (all[i] && (all[i].kind === "p" || all[i].kind === "li")) { const b = all[i++] as { kind: "p" | "li"; text: string }; inst.intro.push({ kind: b.kind, runs: runs(b.text) }); }
    while (i < all.length && all[i].kind !== "h2") {
      const uh = all[i++];
      if (uh.kind !== "h3") throw new Error(`Parātriṃśikāvivaraṇa ${inst.id}: expected a unit heading, got “${uh.text.slice(0, 50)}”`);
      const app = /^Apparatus — instalment (\d+)$/.exec(uh.text);
      if (app) {
        if (Number(app[1]) !== inst.n) throw new Error(`Parātriṃśikāvivaraṇa: apparatus ${app[1]} sits in instalment ${inst.id}`);
        while (all[i] && all[i].kind === "p") inst.apparatusNote.push(runs(all[i++].text));
        const y = all[i++];
        if (y?.kind !== "yaml") throw new Error(`Parātriṃśikāvivaraṇa: no YAML in the apparatus of instalment ${inst.n}`);
        const o = parseYaml(y.text) as { visarga: string; text: string; instalment: number; sigla?: Record<string, string>; entries: Record<string, unknown>[] };
        if (o.visarga !== "apparatus/1" || o.text !== "paratrimsikavivarana" || o.instalment !== inst.n) throw new Error(`Parātriṃśikāvivaraṇa: wrong apparatus header in instalment ${inst.n}`);
        Object.assign(sigla, o.sigla ?? {});
        for (const e of o.entries) {
          const readings = Object.entries((e.readings as Record<string, unknown> | undefined) ?? {}).map(([source, text]) => ({ source, text: String(text) }));
          const options = ((e.options as unknown[] | undefined) ?? []).map(String);
          const entry: GkEntry = {
            id: String(e.id), locus: String(e.locus), page: pageOf(String(e.locus)), kind: String(e.kind),
            ...(e.lemma ? { lemma: String(e.lemma) } : {}), readings, ...(options.length ? { options } : {}), ...(e.note ? { note: String(e.note) } : {}),
          };
          entries.push({ entry, unit: null, instalment: inst.n });
        }
        withApp.add(inst.n);
        continue;
      }
      const head = unitHead(uh.text);
      const u: PtUnit = { ...head, instalment: inst.id, devanagari: [], iast: [], english: [], tippani: [], notes: [], apparatus: [] };
      const want = ["देवनागरी", "IAST", "Translation", "Ṭippaṇī", "Notes"];
      let at = -1;
      while (i < all.length && all[i].kind !== "h2" && all[i].kind !== "h3") {
        const b = all[i++];
        const lab = /^\*\*(.+)\*\*$/.exec(b.text);
        if (b.kind === "p" && lab && want.includes(lab[1])) {
          const idx = want.indexOf(lab[1]);
          if (idx <= at) throw new Error(`Parātriṃśikāvivaraṇa ${head.key}: “${lab[1]}” out of order`);
          at = idx;
          continue;
        }
        const where = head.key;
        if (at === 0 && b.kind === "p") {
          if (!DEVA.test(b.text)) throw new Error(`Parātriṃśikāvivaraṇa ${where}: expected Devanāgarī`);
          u.devanagari.push(...b.text.split("\n").map((l) => l.trim()));
        } else if (at === 1) u.iast.push(...iastLines(b, where));
        else if (at === 2 && (b.kind === "p" || b.kind === "li")) {
          if (DEVA.test(b.text)) throw new Error(`Parātriṃśikāvivaraṇa ${where}: Devanāgarī found in the English`);
          u.english.push({ kind: b.kind, runs: runs(b.text) });
        } else if (at === 3 && b.kind === "li") u.tippani.push(runs(b.text));
        else if (at === 4 && b.kind === "li") u.notes.push(runs(b.text));
        else throw new Error(`Parātriṃśikāvivaraṇa ${where}: unexpected ${b.kind} “${b.text.slice(0, 40)}” after “${want[at] ?? "the heading"}”`);
      }
      if (!u.devanagari.length || !u.iast.length || !u.english.length) throw new Error(`Parātriṃśikāvivaraṇa ${head.key}: a unit needs Devanāgarī, IAST and a translation`);
      if (!devanagariMatches(u.devanagari.join(" "), u.iast.join(" "))) mismatch.push(head.key);
      if (units.some((x) => x.key === u.key)) throw new Error(`Parātriṃśikāvivaraṇa: key ${u.key} twice`);
      units.push(u);
      inst.keys.push(u.key);
    }
    instalments.push(inst);
  }

  // attach each apparatus entry to the unit of its instalment, within its page, that holds its lemma
  const text = (u: PtUnit) => fold([...u.devanagari, ...u.iast, ...u.english.map((e) => plain(e.runs)), ...u.tippani.map(plain), ...u.notes.map(plain)].join(" "));
  const texts = new Map(units.map((u) => [u.key, text(u)]));
  const unattached: string[] = [];
  for (const e of entries) {
    const here = units.filter((u) => u.instalment.startsWith(String(e.instalment)) && /^\d+[a-z]?$/.test(u.instalment) && Number(u.instalment.replace(/\D/g, "")) === e.instalment);
    const onPage = here.filter((u) => { const [a, b] = pageRange(u.pages); return e.entry.page >= a && e.entry.page <= b; });
    const pool = onPage.length ? onPage : here;
    const lemmas = (e.entry.lemma ?? "").replace(/\([^)]*\)/g, "").split(/…|\.\.\./).map(fold).filter((x) => x.length > 1);
    const found = lemmas.length ? pool.find((u) => lemmas.every((l) => texts.get(u.key)!.includes(l))) ?? pool.find((u) => texts.get(u.key)!.includes(lemmas[0])) : undefined;
    const target = found ?? (onPage.length === 1 ? onPage[0] : undefined);
    if (target) {
      target.apparatus.push(e.entry);
      e.unit = target.key;
    } else unattached.push(e.entry.id);
  }

  return {
    title: plain(runs(h1.text)), subtitle, about, instalments, units, sigla, entries,
    report: {
      units: units.length, devanagariMismatch: mismatch, entriesUnattached: unattached,
      instalmentsWithoutApparatus: [...new Set(instalments.map((x) => x.n))].filter((n) => !withApp.has(n)).map(String),
    },
  };
}

export function ptAllText(p: ParsedPt): string {
  return [
    p.title, p.subtitle, ...p.about.map((a) => plain(a.runs)),
    ...p.instalments.flatMap((x) => [x.title, ...x.intro.map((a) => plain(a.runs)), ...x.apparatusNote.map(plain)]),
    ...p.units.flatMap((u) => [u.label, u.title ? plain(u.title) : "", ...u.devanagari, ...u.iast, ...u.english.map((e) => plain(e.runs)), ...u.tippani.map(plain), ...u.notes.map(plain)]),
    ...p.entries.flatMap((e) => [e.entry.locus, e.entry.lemma ?? "", e.entry.note ?? "", ...(e.entry.options ?? []), ...e.entry.readings.map((r) => r.text)]),
  ].join("\n");
}
