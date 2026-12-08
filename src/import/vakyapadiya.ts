/**
 * Importer for the Visarga translation of Bhartṛhari's Vākyapadīya, Kāṇḍa I (Brahmakāṇḍa), kārikās 1.1–1.156,
 * saved as Markdown in content/source ("vakyapadiya-1-visarga-edition.md").
 *
 * Layout: "## Edition, sigla and format" (paragraphs), then groups "## 1.1–1.9 · Title", each holding verses
 * "### 1.1": Devanāgarī (lines), IAST (italic lines), English, then variants, notes and any added verses in order.
 * "### Colophon" closes the kāṇḍa in the same shape. The English is never reworded: emphasis becomes runs.
 * Anything unexpected throws.
 */
import { runs, type Para } from "./manuscript";

/** What follows the English of a verse: variants and notes, and the verses some witnesses add. */
export interface VkRest {
  kind: "p" | "li" | "deva" | "iast";
  /** For "p" and "li". */
  runs?: Para;
  /** For "deva" and "iast": the lines. */
  lines?: string[];
}

export interface VkItem {
  devanagari: string[];
  iast: string[];
  english: Para;
  rest: VkRest[];
}
export interface VkVerse extends VkItem {
  /** The verse's number: within the kāṇḍa (I, II) or within its samuddeśa (III). */
  n: number;
  /** Kāṇḍa III only: the samuddeśa, and the printed page(s) of the edition the verse stands on (“text p. 58”). */
  s?: number;
  pages?: string;
  /** Kāṇḍa III: notes printed under a page marker, just before this verse (“Verses 3.1.51–74 take up …”). */
  before?: Para[];
}
export interface VkGroup {
  /** Kāṇḍa III only: the samuddeśa this group is (3.1 Jātisamuddeśa …). */
  s?: number;
  /** The first and last verse of the group, numbered within the kāṇḍa (or the samuddeśa). */
  first: number;
  last: number;
  title: string;
  /** A line printed under the heading, such as “Instalment 2 · text pp. 5–6 (PDF pp. 35–36).” */
  lead: string | null;
  /** Notes printed under the heading, before the first verse (for example “Note on 2.71–2.88.”). */
  notes: Para[];
}
export interface ParsedVk {
  /** The kāṇḍa: 1, 2 or 3. */
  kanda: number;
  title: string;
  about: { kind: "p" | "li"; runs: Para }[];
  groups: VkGroup[];
  verses: VkVerse[];
  colophon: VkItem;
}

const DEVA = /[ऀ-ॿ]/;
type Kind = "h1" | "h2" | "h3" | "p" | "li";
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
    else out.push({ kind: "p", text: t });
  }
  return out;
}

const lines = (t: string) => t.split("\n").map((l) => l.replace(/\*/g, "").replace(/\s+/g, " ").trim()).filter(Boolean);
const isIast = (t: string) => !DEVA.test(t) && t.startsWith("*") && t.endsWith("*") && !t.startsWith("**");

function readItem(where: string, body: Block[]): VkItem {
  const [a, b, c, ...rest] = body;
  if (a?.kind !== "p" || !DEVA.test(a.text)) throw new Error(`Vākyapadīya ${where}: expected the Devanāgarī first`);
  if (b?.kind !== "p" || !isIast(b.text)) throw new Error(`Vākyapadīya ${where}: expected the IAST second`);
  if (c?.kind !== "p" || DEVA.test(c.text) || /^\*\*(Variants|Note)/.test(c.text)) throw new Error(`Vākyapadīya ${where}: expected the English third`);
  const item: VkItem = { devanagari: lines(a.text), iast: lines(b.text), english: runs(c.text), rest: [] };
  for (const r of rest) {
    if (r.kind === "li") item.rest.push({ kind: "li", runs: runs(r.text) });
    else if (r.kind === "p" && DEVA.test(r.text) && !r.text.includes("**")) item.rest.push({ kind: "deva", lines: lines(r.text) });
    else if (r.kind === "p" && isIast(r.text)) item.rest.push({ kind: "iast", lines: lines(r.text) });
    else if (r.kind === "p") item.rest.push({ kind: "p", runs: runs(r.text) });
    else throw new Error(`Vākyapadīya ${where}: unexpected ${r.kind}`);
  }
  return item;
}

export function parseVakyapadiya(md: string, kanda = 1): ParsedVk {
  const all = blocks(md);
  if (all[0]?.kind !== "h1") throw new Error("Vākyapadīya: expected a title");
  const out: ParsedVk = { kanda, title: all[0].text, about: [], groups: [], verses: [], colophon: null as unknown as VkItem };
  let i = 1;
  while (all[i]?.kind === "p") i++; // the one-line summary under the title
  if (all[i]?.kind !== "h2" || !/^Edition(, sigla)? and format$/.test(all[i].text)) throw new Error("Vākyapadīya: expected “## Edition, sigla and format”");
  i++;
  while (all[i] && all[i].kind !== "h2") {
    out.about.push({ kind: all[i].kind === "li" ? "li" : "p", runs: runs(all[i].text) });
    i++;
  }
  if (kanda === 3) return parseSamuddesas(out, all, i);
  while (i < all.length) {
    const g = all[i];
    if (g.kind === "h2" && g.text === "Colophon") {
      let j = i + 1;
      while (j < all.length && all[j].kind !== "h2" && all[j].kind !== "h3") j++;
      out.colophon = readItem("Colophon", all.slice(i + 1, j));
      i = j;
      continue;
    }
    const m = g.kind === "h2" ? new RegExp(`^${kanda}\\.(\\d+)–${kanda}\\.(\\d+) · (.+)$`).exec(g.text) : null;
    if (!m) throw new Error(`Vākyapadīya: expected a group heading, got “${g.text.slice(0, 50)}”`);
    const grp: VkGroup = { first: Number(m[1]), last: Number(m[2]), title: m[3].trim(), lead: null, notes: [] };
    out.groups.push(grp);
    i++;
    while (all[i]?.kind === "p") {
      if (grp.lead === null && /^Instalment\b/.test(all[i].text)) grp.lead = all[i].text;
      else grp.notes.push(runs(all[i].text));
      i++;
    }
    while (all[i] && all[i].kind === "h3") {
      const head = all[i].text;
      let j = i + 1;
      while (j < all.length && all[j].kind !== "h2" && all[j].kind !== "h3") j++;
      const body = all.slice(i + 1, j);
      if (head === "Colophon") out.colophon = readItem("Colophon", body);
      else {
        const n = new RegExp(`^${kanda}\\.(\\d+)$`).exec(head);
        if (!n) throw new Error(`Vākyapadīya: unexpected heading “${head}”`);
        out.verses.push({ n: Number(n[1]), ...readItem(head, body) });
      }
      i = j;
    }
  }
  out.verses.forEach((v, k) => { if (v.n !== k + 1) throw new Error(`Vākyapadīya: verse ${k + 1} is missing or out of order (found ${v.n})`); });
  for (const g of out.groups) {
    const inside = out.verses.filter((v) => v.n >= g.first && v.n <= g.last).length;
    if (inside !== g.last - g.first + 1) throw new Error(`Vākyapadīya: group ${g.first}–${g.last} holds ${inside} verses`);
  }
  if (!out.colophon) throw new Error("Vākyapadīya: no colophon");
  return out;
}

/** Every paragraph of a verse as plain text, for the fidelity test and the search index. */
export const vkItemText = (x: VkItem): string[] => [
  x.devanagari.join(" "), x.iast.join(" "), x.english.map((r) => r.t).join(""),
  ...x.rest.flatMap((r) => (r.lines ? [r.lines.join(" ")] : [r.runs!.map((q) => q.t).join("")])),
];

/**
 * Kāṇḍa III (Padakāṇḍa) is divided into fourteen samuddeśas: "## 3.1 Jātisamuddeśa · On universals", each holding
 * verses "### 3.1.1", numbered within it. Headings such as "### 3.1.1–3.1.11 (text p. 58)" only mark the printed page
 * the following verses stand on. The colophon of the kāṇḍa is printed after the last verse and is split off it.
 */
function parseSamuddesas(out: ParsedVk, all: Block[], start: number): ParsedVk {
  let i = start;
  let pages: string | undefined;
  let before: Para[] = [];
  while (i < all.length) {
    const g = all[i];
    const m = g.kind === "h2" ? /^3\.(\d+) (.+)$/.exec(g.text) : null;
    if (!m) throw new Error(`Vākyapadīya: expected a samuddeśa heading, got “${g.text.slice(0, 50)}”`);
    const s = Number(m[1]);
    if (s !== out.groups.length + 1) throw new Error(`Vākyapadīya: samuddeśa ${out.groups.length + 1} is missing or out of order (found ${s})`);
    const grp: VkGroup = { s, first: 1, last: 0, title: m[2].trim(), lead: null, notes: [] };
    out.groups.push(grp);
    i++;
    while (all[i]?.kind === "p") grp.notes.push(runs(all[i++].text));
    pages = undefined;
    while (all[i]?.kind === "h3") {
      const head = all[i].text;
      let j = i + 1;
      while (j < all.length && all[j].kind !== "h2" && all[j].kind !== "h3") j++;
      const body = all.slice(i + 1, j);
      const pg = /^3\.\d+\.\d+(?:–3\.\d+\.\d+)? \(text (pp?\. [^)]+)\)$/.exec(head);
      if (pg) {
        if (body.some((b) => b.kind !== "p")) throw new Error(`Vākyapadīya: the page marker “${head}” has more than notes under it`);
        pages = pg[1];
        before.push(...body.map((b) => runs(b.text)));
      } else {
        const n = /^3\.(\d+)\.(\d+)$/.exec(head);
        if (!n || Number(n[1]) !== s) throw new Error(`Vākyapadīya: unexpected heading “${head}”`);
        const v: VkVerse = { n: Number(n[2]), s, ...(pages ? { pages } : {}), ...(before.length ? { before } : {}), ...readItem(head, body) };
        before = [];
        if (v.n !== grp.last + 1) throw new Error(`Vākyapadīya: verse ${head} is missing or out of order`);
        grp.last = v.n;
        out.verses.push(v);
      }
      i = j;
    }
  }
  if (before.length) throw new Error("Vākyapadīya: notes under a page marker with no verse after them");
  // the colophon: the last two paragraphs after the last verse (a line closing the kāṇḍa, and a note on it)
  const last = out.verses[out.verses.length - 1];
  const at = last.rest.findIndex((r) => r.kind === "deva" && /^॥ इति श्रीभर्तृहरि/.test(r.lines![0]));
  const raw = [...all].reverse().find((b) => b.kind === "p" && /^॥ इति श्रीभर्तृहरि/.test(b.text));
  if (at < 0 || !raw) throw new Error("Vākyapadīya: no colophon after the last verse");
  const star = raw.text.indexOf(" *");
  if (star < 0) throw new Error("Vākyapadīya: the colophon needs its English");
  out.colophon = { devanagari: lines(raw.text.slice(0, star)), iast: [], english: runs(raw.text.slice(star + 1)), rest: last.rest.slice(at + 1) };
  last.rest = last.rest.slice(0, at);
  return out;
}
