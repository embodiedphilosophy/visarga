/**
 * Importer for the Visarga draft translation of the Yogasūtra with Vyāsa's Bhāṣya and Vācaspati Miśra's Tattvavaiśāradī
 * (the Bālarāmodāsīna / Chowkhamba edition of 1911). The editors' document has two tabs, saved as Markdown in content/source
 * ("yogasutra-1-visarga-edition.md", "yogasutra-2-visarga-edition.md").
 *
 * Layout: "## Orientation"; "## Maṅgala" with a "###" for each benediction; then one "## Yogasūtra(s) …" section for each
 * run of sūtras. A section may open with a paragraph or two of the editors' own, and is then a run of blocks: a bold label
 * ("**Bhā.**", "**Ṭī.**", or "**Sū. 1.23**"), the Devanāgarī, the italic IAST, and the English (for a sūtra, one bold line;
 * for the Bhāṣya and the Ṭīkā, one paragraph or more). Notes are numbered V1, V2… and marked "[V12]" in the English; they are
 * set out at the end in tables ("## Variant readings and edition notes", "## Notes on readings and construal (Part 2)").
 *
 * A unit is one sūtra, with the Bhāṣya and the Ṭīkā that follow it up to the next sūtra. Blocks that open a section, before its
 * first sūtra, go with that sūtra; but where the heading says "continued" or "second part", they go on with the sūtra before.
 * The second tab's "(continued)" section is the first tab's last section carried on.
 *
 * The English is never reworded: emphasis becomes runs and nothing else changes. The Sanskrit is checked (Devanāgarī against
 * IAST, block by block). Anything unexpected throws.
 */
import { plain, runs, type Para } from "./manuscript";
import { devanagariMatches } from "./vatulanatha";

export interface YsBlock {
  role: "bha" | "ti";
  devanagari: string;
  iast: string;
  en: Para[];
}
export interface YsMore { title: string; intro: Para[]; blocks: YsBlock[] }
export interface YsUnit {
  /** "1.1" … "4.34". */
  key: string;
  pada: 1 | 2 | 3 | 4;
  sutra: { devanagari: string; iast: string; en: Para };
  /** The editors' heading and introduction of the section this sūtra opens. */
  lead: { title: string; intro: Para[] } | null;
  /** Blocks of the section that stand before its first sūtra. */
  before: YsBlock[];
  blocks: YsBlock[];
  /** Later sections that carry this sūtra's commentary on. */
  more: YsMore[];
  /** The numbers of the notes marked in this unit, in order. */
  noteIds: number[];
}
export interface YsNote {
  id: number;
  /** The table's heading: "YS 1.3–1.4". */
  group: string;
  place: string;
  printed: Para | null;
  variant: Para | null;
  note: Para;
}
export interface YsSection { id: string; title: string; keys: string[] }
export interface YsMatterItem { heading: Para; blocks: YsBlock[]; noteIds: number[] }
export interface ParsedYs {
  title: string;
  orientation: Para[];
  mangala: { title: string; intro: Para[]; items: YsMatterItem[] };
  sections: YsSection[];
  units: YsUnit[];
  notes: YsNote[];
  notesIntro: Para[];
  /** Notes marked in the English whose table rows the source does not have. */
  missingNotes: number[];
  report: {
    units: number;
    blocks: number;
    devanagariMismatch: string[];
    droppedParagraphs: string[];
  };
}

const DEVA = /[ऀ-ॿ]/;
const LABEL = /^\*\*(Bhā\.|Ṭī\.)\*\*$/;
const SUTRA = /^\*\*Sū\. (\d)\.(\d+)\*\*$/;
const PADA_SIZES = [51, 55, 55, 34];

const paras = (md: string) => md.replace(/\r/g, "").split(/\n{2,}/).map((s) => s.trim()).filter(Boolean);

/** "*a |* *b ||*" is one italic line whose halves the exporter set apart. */
function iastLine(t: string, where: string): string {
  const joined = t.replace(/\*\s+\*/g, " ");
  if (!/^\*[^*].*\*$/s.test(joined) || DEVA.test(joined)) throw new Error(`Yogasūtra ${where}: expected italic IAST, got “${t.slice(0, 40)}”`);
  const inner = joined.slice(1, -1);
  if (inner.includes("*")) throw new Error(`Yogasūtra ${where}: emphasis inside the IAST`);
  return inner;
}
function devaLine(t: string, where: string): string {
  if (!DEVA.test(t) || t.startsWith("*") || t.startsWith("#")) throw new Error(`Yogasūtra ${where}: expected Devanāgarī, got “${t.slice(0, 40)}”`);
  return t;
}
const isLabel = (t: string) => LABEL.test(t) || SUTRA.test(t);
const isHeading = (t: string) => t.startsWith("#");
const isTableish = (t: string) => t.startsWith("|") || /^\*\*YS [^*]+\*\*$/.test(t);

interface Walker { ps: string[]; i: number }

/** The English that follows a block's IAST: every paragraph up to the next label, heading or table. */
function englishRun(w: Walker, where: string): string[] {
  const out: string[] = [];
  while (w.i < w.ps.length && !isLabel(w.ps[w.i]) && !isHeading(w.ps[w.i]) && !isTableish(w.ps[w.i])) {
    const p = w.ps[w.i++];
    if (DEVA.test(p)) throw new Error(`Yogasūtra ${where}: Devanāgarī found in the English`);
    out.push(p);
  }
  if (!out.length) throw new Error(`Yogasūtra ${where}: a block without English`);
  return out;
}

export function parseYogasutra(md1: string, md2: string): ParsedYs {
  const dropped: string[] = [];
  const mismatch: string[] = [];
  const check = (where: string, d: string, i: string) => {
    if (!devanagariMatches(d, i)) mismatch.push(where);
  };

  // ── the two tabs, as paragraphs
  const tab = (md: string, n: 1 | 2) => {
    const ps = paras(md);
    const notesAt = ps.findIndex((p) => p === "## Variant readings and edition notes" || p === "## Notes on readings and construal (Part 2)");
    if (notesAt < 0) throw new Error(`Yogasūtra: no notes in tab ${n}`);
    return { body: ps.slice(0, notesAt), notes: ps.slice(notesAt) };
  };
  const t1 = tab(md1, 1);
  const t2 = tab(md2, 2);

  // tab 1: title, the status line, the orientation
  const b1 = t1.body;
  if (!b1[0]?.startsWith("# ")) throw new Error("Yogasūtra: no title");
  const title = b1[0].slice(2);
  if (!/^Visarga draft edition, instalment 1/.test(b1[1] ?? "")) throw new Error("Yogasūtra: expected the draft-edition line");
  dropped.push(b1[1]);
  if (b1[2] !== "## Orientation") throw new Error("Yogasūtra: expected “## Orientation”");
  let i = 3;
  const orientation: Para[] = [];
  while (!b1[i].startsWith("## ")) orientation.push(runs(b1[i++]));

  // tab 2: its title and its one-paragraph introduction
  const b2 = t2.body;
  if (!/^# Part 2:/.test(b2[0] ?? "")) throw new Error("Yogasūtra: expected “# Part 2” heading");
  dropped.push(b2[0], b2[1]);
  if (b2[2]?.startsWith("## ") !== true) throw new Error("Yogasūtra: tab 2 should go on with a section");

  // the sections of both tabs, in order
  const sectionsOf = (ps: string[], from: number) => {
    const out: { heading: string; ps: string[] }[] = [];
    for (let k = from; k < ps.length; k++) {
      if (ps[k].startsWith("## ")) out.push({ heading: ps[k].slice(3), ps: [] });
      else out[out.length - 1].ps.push(ps[k]);
    }
    return out;
  };
  const secs = [...sectionsOf(b1, i), ...sectionsOf(b2, 2)];

  const mangalaSec = secs.shift()!;
  if (!/^Maṅgala/.test(mangalaSec.heading)) throw new Error("Yogasūtra: expected the Maṅgala section");

  const blockAt = (w: Walker, where: string): YsBlock => {
    const label = LABEL.exec(w.ps[w.i]);
    if (!label) throw new Error(`Yogasūtra ${where}: expected a Bhā./Ṭī. label, got “${w.ps[w.i]?.slice(0, 40)}”`);
    w.i++;
    const devanagari = devaLine(w.ps[w.i++] ?? "", where);
    const iast = iastLine(w.ps[w.i++] ?? "", where);
    check(where, devanagari, iast);
    const en = englishRun(w, where).map(runs);
    return { role: label[1] === "Bhā." ? "bha" : "ti", devanagari, iast, en };
  };

  // ── Maṅgala
  const mw: Walker = { ps: mangalaSec.ps, i: 0 };
  const mIntro: Para[] = [];
  while (!mw.ps[mw.i].startsWith("### ")) mIntro.push(runs(mw.ps[mw.i++]));
  const items: YsMatterItem[] = [];
  while (mw.i < mw.ps.length) {
    const h = mw.ps[mw.i++];
    if (!h.startsWith("### ")) throw new Error("Yogasūtra: expected a benediction heading");
    const blocks: YsBlock[] = [];
    while (mw.i < mw.ps.length && !mw.ps[mw.i].startsWith("### ")) blocks.push(blockAt(mw, `Maṅgala ${items.length + 1}.${blocks.length + 1}`));
    items.push({ heading: runs(h.slice(4)), blocks, noteIds: [] });
  }

  // ── the sūtras
  const units: YsUnit[] = [];
  const sections: YsSection[] = [];
  let blockCount = items.reduce((a, x) => a + x.blocks.length, 0);
  for (const sec of secs) {
    const continuing = /\((?:continued|second part)\)/.test(sec.heading);
    const w: Walker = { ps: sec.ps, i: 0 };
    const intro: Para[] = [];
    while (w.i < w.ps.length && !isLabel(w.ps[w.i])) {
      if (isHeading(w.ps[w.i])) throw new Error(`Yogasūtra ${sec.heading}: unexpected heading`);
      intro.push(runs(w.ps[w.i++]));
    }
    const pre: YsBlock[] = [];
    while (w.i < w.ps.length && LABEL.test(w.ps[w.i])) pre.push(blockAt(w, `${sec.heading} (opening)`));

    const cont = /^(Yogasūtras? [\d.–]+) \(continued\)$/.exec(sec.heading);
    const mergeInto = !!cont && sections.length > 0 && sections[sections.length - 1].title.startsWith(`${cont[1]}:`);
    let first = true;
    const secUnits: YsUnit[] = [];
    while (w.i < w.ps.length) {
      const m = SUTRA.exec(w.ps[w.i]);
      if (!m) throw new Error(`Yogasūtra ${sec.heading}: expected a sūtra, got “${w.ps[w.i].slice(0, 40)}”`);
      w.i++;
      const key = `${m[1]}.${m[2]}`;
      const devanagari = devaLine(w.ps[w.i++] ?? "", key);
      const iast = iastLine(w.ps[w.i++] ?? "", key);
      check(`${key}`, devanagari, iast);
      const en = w.ps[w.i++] ?? "";
      if (!/^\*\*[^*]/.test(en)) throw new Error(`Yogasūtra ${key}: the sūtra’s English should be bold`);
      const unit: YsUnit = {
        key, pada: Number(m[1]) as 1 | 2 | 3 | 4, sutra: { devanagari, iast, en: runs(en).map(({ strong: _s, ...r }) => r) },
        lead: null, before: [], blocks: [], more: [], noteIds: [],
      };
      while (w.i < w.ps.length && LABEL.test(w.ps[w.i])) unit.blocks.push(blockAt(w, `${key}.${unit.blocks.length + 1}`));
      if (first) {
        first = false;
        if (!continuing) {
          unit.lead = { title: sec.heading, intro };
          unit.before = pre;
        }
      }
      secUnits.push(unit);
    }
    if (continuing && pre.length + intro.length) {
      const prev = units[units.length - 1];
      if (!prev) throw new Error(`Yogasūtra ${sec.heading}: nothing to continue`);
      // blocks before the section's first sūtra go on with the sūtra before; with no sūtra of its own, the whole section does
      const more: YsMore = { title: sec.heading, intro, blocks: pre };
      prev.more.push(more);
    } else if (continuing && !pre.length && !intro.length && !secUnits.length) {
      throw new Error(`Yogasūtra ${sec.heading}: an empty section`);
    }
    if (!secUnits.length) continue;
    blockCount += secUnits.reduce((a, u) => a + u.blocks.length, 0) + pre.length;
    units.push(...secUnits);
    if (mergeInto) sections[sections.length - 1].keys.push(...secUnits.map((u) => u.key));
    else sections.push({ id: `s${sections.length + 1}`, title: sec.heading, keys: secUnits.map((u) => u.key) });
  }

  // the first tab ends in the middle of a sentence: its closing pointer to the second tab is not part of the text
  // (it is dropped; see the report)
  for (const u of units) {
    for (const bl of [...u.blocks, ...u.before, ...u.more.flatMap((m) => m.blocks)]) {
      const last = bl.en[bl.en.length - 1];
      if (last && /^Continued from YS \d/.test(plain(last))) {
        dropped.push(plain(last));
        bl.en.pop();
      }
    }
  }

  // ── check the numbering: 51 + 55 + 55 + 34 sūtras, in order
  PADA_SIZES.forEach((size, p) => {
    const keys = units.filter((u) => u.pada === p + 1).map((u) => u.key);
    const want = Array.from({ length: size }, (_, n) => `${p + 1}.${n + 1}`);
    if (keys.join() !== want.join()) throw new Error(`Yogasūtra: pāda ${p + 1} should run 1–${size}, found ${keys.length} sūtras`);
  });

  // ── the notes
  const notes: YsNote[] = [];
  const notesIntro: Para[] = [];
  for (const [n, tbl] of [[1, t1.notes], [2, t2.notes]] as const) {
    let group = "";
    for (let k = 1; k < tbl.length; k++) {
      const p = tbl[k];
      if (/^\*\*YS [^*]+\*\*$/.test(p)) { group = p.slice(2, -2); continue; }
      if (p.startsWith("|---")) continue;
      if (p.startsWith("| No. |") || /^\|[\s|]*$/.test(p)) continue;
      const row = /^\| V(\d+) \|/.exec(p);
      if (row) {
        const cells = p.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
        if (cells.length !== 5 || !group) throw new Error(`Yogasūtra: bad note row “${p.slice(0, 40)}”`);
        const cell = (c: string) => (c === "—" || c === "" ? null : runs(c));
        notes.push({ id: Number(row[1]), group, place: cells[1], printed: cell(cells[2]), variant: cell(cells[3]), note: runs(cells[4]) });
        continue;
      }
      if (k === 1 && n === 1) { notesIntro.push(runs(p)); continue; }
      if (n === 2 && k === 1 && !p.startsWith("**YS")) throw new Error(`Yogasūtra: unexpected paragraph in tab 2’s notes: “${p.slice(0, 40)}”`);
      throw new Error(`Yogasūtra: unexpected paragraph among the notes: “${p.slice(0, 40)}”`);
    }
  }
  notes.forEach((x, k) => {
    if (k && x.id <= notes[k - 1].id) throw new Error(`Yogasūtra: notes out of order at V${x.id}`);
  });

  // ── which notes each unit marks
  const marks = (ps: Para[]) => [...ps.flatMap((p) => [...plain(p).matchAll(/\[V(\d+)\]/g)].map((m) => Number(m[1])))];
  const seen = new Set<number>();
  const take = (ids: number[], where: string) => {
    for (const id of ids) {
      if (seen.has(id)) throw new Error(`Yogasūtra: V${id} is marked twice (${where})`);
      seen.add(id);
    }
    return ids;
  };
  const blockParas = (bs: YsBlock[]) => bs.flatMap((b) => b.en);
  for (const m of items) m.noteIds = take(marks([m.heading, ...blockParas(m.blocks)]), "Maṅgala");
  for (const u of units) {
    u.noteIds = take(
      marks([
        ...(u.lead?.intro ?? []), ...blockParas(u.before), u.sutra.en, ...blockParas(u.blocks),
        ...u.more.flatMap((x) => [...x.intro, ...blockParas(x.blocks)]),
      ]),
      u.key,
    );
  }
  const have = new Set(notes.map((x) => x.id));
  for (const x of notes) if (!seen.has(x.id)) throw new Error(`Yogasūtra: V${x.id} is in the notes but marked nowhere`);
  const missingNotes = [...seen].filter((id) => !have.has(id)).sort((a, b) => a - b);

  return {
    title,
    orientation,
    mangala: { title: mangalaSec.heading, intro: mIntro, items },
    sections,
    units,
    notes,
    notesIntro,
    missingNotes,
    report: { units: units.length, blocks: blockCount, devanagariMismatch: mismatch, droppedParagraphs: dropped },
  };
}

/** All the text of a parsed Yogasūtra, for checks that nothing is lost or reworded. */
export function ysAllText(p: ParsedYs): string {
  const b = (x: YsBlock) => [x.devanagari, x.iast, ...x.en.map(plain)].join("\n");
  return [
    ...p.orientation.map(plain), ...p.mangala.intro.map(plain),
    ...p.mangala.items.flatMap((m) => [plain(m.heading), ...m.blocks.map(b)]),
    ...p.units.flatMap((u) => [
      ...(u.lead ? [u.lead.title, ...u.lead.intro.map(plain)] : []), ...u.before.map(b),
      u.sutra.devanagari, u.sutra.iast, plain(u.sutra.en), ...u.blocks.map(b),
      ...u.more.flatMap((m) => [m.title, ...m.intro.map(plain), ...m.blocks.map(b)]),
    ]),
    ...p.notes.flatMap((n) => [n.group, n.place, n.printed ? plain(n.printed) : "", n.variant ? plain(n.variant) : "", plain(n.note)]),
  ].join("\n");
}
