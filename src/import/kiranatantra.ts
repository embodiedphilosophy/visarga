/**
 * Importer for the Visarga translation of the Kiraṇatantra with Bhaṭṭa Rāmakaṇṭha's Vṛtti, chapters 1–6 (Goodall's edition),
 * saved as Markdown in content/source ("kiranatantra-visarga-edition.md").
 *
 * Layout: front matter ("## Source edition", "## Sigla", "## Introduction", "## Contents", "## Glossary of key terms": paragraphs,
 * bullets and tables); then six chapters, each "## Chapter 1: Paśupaṭala (The Chapter on the Bound Soul)", and in them one unit
 * for each "###": "### KT 1.2–9: title", "### Introduction and KT 2.1: …", "### Introduction to Chapter 3", "### Colophon to Chapter 2",
 * and in chapter 1 "### Rāmakaṇṭha's opening verse" and "### The frame: …". A unit is a run of passages, each three paragraphs
 * (Devanāgarī, IAST, English), with "**Variant · …**" lines and "Note: …" paragraphs after them; "#### Vṛtti on 1.2–4" headings
 * name the Vṛtti passages that follow. The root verse comes first, the Vṛtti after it, and sometimes a further verse or a lead-in
 * ("atraiva praśnaḥ —") between Vṛtti passages.
 *
 * Unit keys: "1.1", "1.2" (the first verse of the unit, with the pāda letters where the heading gives them: "1.20ab", "1.20cd"),
 * "1.0a" and "1.0b" (the opening verse and the frame), "3.0" (the introduction to a chapter), "2.col" (a chapter's colophon).
 *
 * The English is never reworded: emphasis becomes runs and nothing else changes. Anything unexpected throws.
 */
import { plain, runs, type Para } from "./manuscript";
import { blocks, devanagariMatches, type Block } from "./vatulanatha";

export interface KtVariant { ref: string; edition: string; alternative: string; effect: string; raw: string }
export interface KtPassage {
  /** "root" is the verse; "vrtti" Rāmakaṇṭha's prose; "lead" a connecting phrase between passages. */
  role: "root" | "vrtti" | "lead";
  /** The "#### Vṛtti on …" heading this passage opens, if it does. */
  heading: string | null;
  devanagari: string;
  iast: string;
  /** the English, one paragraph for a short passage, one per verse where the verses are rendered separately ("2. Victory to you…") */
  english: Para[];
  variants: KtVariant[];
  notes: Para[];
}
export interface KtUnit {
  key: string;
  chapter: number;
  kind: "verses" | "opening" | "frame" | "intro" | "colophon";
  /** The heading as written, without "KT ": "1.2–9: Garuḍa's hymn of victory". */
  label: string;
  /** "Garuḍa's hymn of victory". */
  title: Para | null;
  /** The verses it covers: "1.2–9", "1.20cd–22ab" (null for the opening verse, frame, introductions and colophons). */
  verses: string | null;
  intro: Para[];
  passages: KtPassage[];
}
export type KtItem = { kind: "p" | "li"; runs: Para } | { kind: "table"; rows: string[][] };
export interface KtMatter { heading: string; items: KtItem[] }
export interface KtChapter { n: number; name: string; english: string; blurb: Para[]; keys: string[] }
export interface ParsedKt {
  title: string;
  front: KtMatter[];
  chapters: KtChapter[];
  units: KtUnit[];
  report: { units: number; passages: number; roles: Record<string, number>; variants: number; notes: number; devanagariMismatch: string[]; variantsUnparsed: string[]; versesWithoutRoot: string[] };
}

const DEVA = /[ऀ-ॿ]/;
const clean = (s: string) => s.replace(/[\[\]⟨⟩«»†()]/g, "");

function iastText(t: string, where: string): string {
  const joined = t.replace(/\*\s+\*/g, " ");
  if (!/^\*[^*].*\*$/s.test(joined) || DEVA.test(joined)) throw new Error(`Kiraṇatantra ${where}: expected italic IAST, got “${t.slice(0, 40)}”`);
  const inner = joined.slice(1, -1);
  if (inner.includes("*")) throw new Error(`Kiraṇatantra ${where}: emphasis inside the IAST`);
  return inner;
}

function matter(bs: Block[], at: number): { items: KtItem[]; next: number } {
  const items: KtItem[] = [];
  let i = at;
  while (i < bs.length && bs[i].kind !== "h2") {
    const b = bs[i];
    if (b.kind === "row") {
      const rows: string[][] = [];
      while (i < bs.length && bs[i].kind === "row") {
        const cells = bs[i].text.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
        if (!cells.every((c) => /^-+$/.test(c))) rows.push(cells);
        i++;
      }
      items.push({ kind: "table", rows });
      continue;
    }
    if (b.kind !== "p" && b.kind !== "li") throw new Error(`Kiraṇatantra: unexpected ${b.kind} in the front matter`);
    items.push({ kind: b.kind, runs: runs(b.text) });
    i++;
  }
  return { items, next: i };
}

function parseVariant(text: string): KtVariant | null {
  const raw = text.replace(/^\*\*|\*\*$/g, "");
  const parts = raw.split(" · ");
  if (parts.length !== 5 || parts[0] !== "Variant") return null;
  return { ref: parts[1], edition: parts[2], alternative: parts[3], effect: parts[4], raw };
}

function head(h: string, chapter: number): Pick<KtUnit, "key" | "kind" | "label" | "title" | "verses"> {
  let m = /^KT (\d+)\.(\d+)([a-z]{0,2})(?:[–-](?:\d+\.)?\d+[a-z]{0,2})?(?:: (.+))?$/.exec(h);
  if (m) {
    if (Number(m[1]) !== chapter) throw new Error(`Kiraṇatantra: “${h}” sits in chapter ${chapter}`);
    return { key: `${m[1]}.${m[2]}${m[3]}`, kind: "verses", label: h.replace(/^KT /, ""), title: m[4] ? runs(m[4]) : null, verses: /^KT ([^:]+)/.exec(h)![1] };
  }
  m = /^Introduction and KT (\d+)\.(\d+)([a-z]{0,2})(?:: (.+))?$/.exec(h);
  if (m) return { key: `${m[1]}.${m[2]}${m[3]}`, kind: "verses", label: h, title: runs(h), verses: `${m[1]}.${m[2]}${m[3]}` };
  if (/^Introduction to Chapter (\d)$/.test(h)) return { key: `${chapter}.0`, kind: "intro", label: h, title: runs(h), verses: null };
  if (/^Colophon to Chapter (\d)$/.test(h)) return { key: `${chapter}.col`, kind: "colophon", label: h, title: runs(h), verses: null };
  if (h === "Rāmakaṇṭha's opening verse") return { key: `${chapter}.0a`, kind: "opening", label: h, title: runs(h), verses: null };
  if (/^The frame: /.test(h)) return { key: `${chapter}.0b`, kind: "frame", label: h, title: runs(h), verses: null };
  throw new Error(`Kiraṇatantra: cannot read the unit heading “${h}”`);
}

export function parseKiranatantra(md: string): ParsedKt {
  // the shared reader has no "####": such headings come back as paragraphs, so they are told apart here
  const all = blocks(md).map((b) => (b.kind === "p" && b.text.startsWith("#### ") ? ({ kind: "h4", text: b.text.slice(5) } as unknown as Block) : b));
  if (all[0]?.kind !== "h1") throw new Error("Kiraṇatantra: no title");
  const title = all[0].text;
  let i = 1;
  const front: KtMatter[] = [];
  const FRONT = ["Source edition", "Sigla", "Introduction", "Contents", "Glossary of key terms"];
  while (all[i] && all[i].kind === "h2" && !/^Chapter \d/.test(all[i].text)) {
    const h = all[i++].text;
    if (front.length >= FRONT.length || h !== FRONT[front.length]) throw new Error(`Kiraṇatantra: expected “## ${FRONT[front.length]}”, got “${h}”`);
    const m = matter(all, i);
    front.push({ heading: h, items: m.items });
    i = m.next;
  }
  if (front.length !== FRONT.length) throw new Error("Kiraṇatantra: front matter incomplete");

  const chapters: KtChapter[] = [];
  const units: KtUnit[] = [];
  const mismatch: string[] = [];
  const unparsed: string[] = [];
  const roles: Record<string, number> = { root: 0, vrtti: 0, lead: 0 };
  let nVariants = 0, nNotes = 0;

  while (i < all.length) {
    const ch = all[i++];
    const cm = ch.kind === "h2" ? /^Chapter (\d): (\S+) \((.+)\)$/.exec(ch.text) : null;
    if (!cm || Number(cm[1]) !== chapters.length + 1) throw new Error(`Kiraṇatantra: expected chapter ${chapters.length + 1}, got “${ch.text}”`);
    const chapter: KtChapter = { n: Number(cm[1]), name: cm[2], english: cm[3], blurb: [], keys: [] };
    // material between the chapter heading and the first unit: a plain paragraph is the chapter's blurb; a Devanāgarī passage opens a chapter-introduction unit
    while (i < all.length && all[i].kind === "p") {
      if (DEVA.test(all[i].text)) { all.splice(i, 0, { kind: "h3", text: `Introduction to Chapter ${chapter.n}` } as Block); break; }
      chapter.blurb.push(runs(all[i].text));
      i++;
    }
    while (i < all.length && all[i].kind !== "h2") {
      const h = all[i++];
      if (h.kind !== "h3") throw new Error(`Kiraṇatantra ch. ${chapter.n}: expected a unit heading, got “${h.text.slice(0, 50)}”`);
      const hd = head(h.text, chapter.n);
      const u: KtUnit = { ...hd, chapter: chapter.n, intro: [], passages: [] };
      let pending: string | null = null;
      while (i < all.length && all[i].kind !== "h2" && all[i].kind !== "h3") {
        const b = all[i];
        if ((b.kind as string) === "h4") { pending = b.text; i++; continue; }
        if (b.kind !== "p") throw new Error(`Kiraṇatantra ${u.key}: unexpected ${b.kind} “${b.text.slice(0, 40)}”`);
        if (DEVA.test(b.text) && !/^Note[: ]/.test(b.text) && !b.text.startsWith("**Variant")) {
          const e = all[i + 2];
          if (all[i + 1]?.kind !== "p" || e?.kind !== "p") throw new Error(`Kiraṇatantra ${u.key}: a passage needs Devanāgarī, IAST and English`);
          if (DEVA.test(e.text)) throw new Error(`Kiraṇatantra ${u.key}: Devanāgarī found in the English`);
          const iast = iastText(all[i + 1].text, u.key);
          u.passages.push({ role: "vrtti", heading: pending, devanagari: b.text, iast, english: [runs(e.text)], variants: [], notes: [] });
          pending = null;
          i += 3;
          continue;
        }
        const last = u.passages[u.passages.length - 1];
        if (b.text.startsWith("**Variant")) {
          if (!last) throw new Error(`Kiraṇatantra ${u.key}: a variant before any passage`);
          const v = parseVariant(b.text);
          if (v) last.variants.push(v);
          else { unparsed.push(`${u.key}: ${b.text.slice(0, 50)}`); last.variants.push({ ref: "", edition: "", alternative: "", effect: "", raw: b.text.replace(/^\*\*|\*\*$/g, "") }); }
          nVariants++;
          i++;
          continue;
        }
        if (/^Note[: ]/.test(b.text)) {
          if (!last) throw new Error(`Kiraṇatantra ${u.key}: a note before any passage`);
          last.notes.push(runs(b.text));
          nNotes++;
          i++;
          continue;
        }
        if (last && /^\d+[.)] /.test(b.text) && !last.variants.length && !last.notes.length) { last.english.push(runs(b.text)); i++; continue; }
        // a closing line after a passage ("Now comes the removal of the doubt …") belongs to that passage's English
        if (last && !last.variants.length && !last.notes.length) { last.english.push(runs(b.text)); unparsed.push(`${u.key}: closing line “${b.text.slice(0, 40)}” kept with the English`); i++; continue; }
        if (u.passages.length) throw new Error(`Kiraṇatantra ${u.key}: unexpected paragraph “${b.text.slice(0, 40)}”`);
        u.intro.push(runs(b.text));
        i++;
      }
      if (pending) throw new Error(`Kiraṇatantra ${u.key}: heading “${pending}” without a passage`);
      if (!u.passages.length) throw new Error(`Kiraṇatantra ${u.key}: a unit without passages`);

      // roles: the first passage of a verse unit is its root; later ones are roots when they carry a verse number, leads when they are short and end in a dash
      u.passages.forEach((p, k) => {
        const numbered = /\|\|\s*\d+\s*\|\|/.test(p.iast);
        const lead = /—\s*$/.test(p.iast) && p.iast.length < 90;
        p.role = u.kind !== "verses" ? (k === 0 ? "root" : "vrtti") : numbered ? "root" : lead ? "lead" : k === 0 && !/—\s*$/.test(p.iast) && !p.heading ? "root" : "vrtti";
        roles[p.role]++;
        if (!devanagariMatches(clean(p.devanagari), clean(p.iast))) mismatch.push(`${u.key}.${k + 1}`);
      });
      // a half-verse has no verse number: where no passage was taken as the root, the first unheaded one after the lead-in is
      if (u.kind === "verses" && !u.passages.some((p) => p.role === "root")) {
        const f = u.passages.find((p) => p.role === "vrtti" && !p.heading);
        if (f) { f.role = "root"; roles.vrtti--; roles.root++; }
      }
      if (units.some((x) => x.key === u.key)) throw new Error(`Kiraṇatantra: key ${u.key} twice`);
      units.push(u);
      chapter.keys.push(u.key);
    }
    chapters.push(chapter);
  }
  if (chapters.length !== 6) throw new Error(`Kiraṇatantra: expected six chapters, found ${chapters.length}`);

  return {
    title, front, chapters, units,
    report: {
      units: units.length, passages: units.reduce((a, u) => a + u.passages.length, 0), roles, variants: nVariants, notes: nNotes,
      devanagariMismatch: mismatch, variantsUnparsed: unparsed,
      versesWithoutRoot: units.filter((u) => u.kind === "verses" && !u.passages.some((p) => p.role === "root")).map((u) => u.key),
    },
  };
}

const itemText = (it: KtItem) => (it.kind === "table" ? it.rows.map((r) => r.join(" | ")).join("\n") : plain(it.runs));

export function ktAllText(p: ParsedKt): string {
  return [
    p.title,
    ...p.front.flatMap((m) => [m.heading, ...m.items.map(itemText)]),
    ...p.units.flatMap((u) => [u.label, ...u.intro.map(plain), ...u.passages.flatMap((x) => [x.heading ?? "", x.devanagari, x.iast, ...x.english.map(plain), ...x.variants.map((v) => v.raw), ...x.notes.map(plain)])]),
  ].join("\n");
}
