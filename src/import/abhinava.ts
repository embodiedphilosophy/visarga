/**
 * Importer for the Visarga translation of the Nāṭyaśāstra with Abhinavagupta's Abhinavabhāratī, volume 1 of the
 * Gaekwad's Oriental Series edition (chapters 1–7), worked in instalments of one chapter each and saved as
 * Markdown in content/source ("Nāṭyaśāstra 1 with the Abhinavabhāratī" and so on).
 *
 * A chapter has "A Note on the Translation", then sections ("## Verses 3–6: Title (GOS pp. 48–49)"). A section holds
 * optional introduction paragraphs, Bharata's verses as quoted blocks (a bold label, then Devanāgarī, IAST and English)
 * each with its italic note, and "### Abhinavabhāratī · pp. …": the commentary in numbered paragraphs ("#### §6 · Title (p. 2)")
 * with Devanāgarī, IAST (quoted), English and notes. The chapter-1 opening verses are the same kind of unit written
 * as "### §1 · Title (p. 1)" with a quoted Devanāgarī, IAST, English block.
 *
 * The English is never reworded: emphasis becomes runs. Anything unexpected throws.
 */
import { plain, runs, type Para } from "./manuscript";
import { devanagariMatches } from "./vatulanatha";

export interface AbBharata {
  /** "Bharata · Nāṭyaśāstra 1.2–3 · p. 5" */
  label: string;
  devanagari: string[];
  iast: string[];
  en: Para[];
  notes: Para[];
}

/** One numbered paragraph of the commentary (or one of Abhinavagupta's opening verses). */
export interface AbItem {
  /** "§6 · What the verse does", without its pages. */
  label: string;
  n: number | null;
  pages: string | null;
  devanagari: string[];
  iast: string[];
  en: Para[];
  notes: Para[];
}

export interface AbSection {
  /** "1.1", "1.2", … : chapter, then position in the chapter. */
  key: string;
  chapter: number;
  /** Heading as written, without the GOS pages: "Verses 3–6: The Playhouse Is the Beginning of Drama". */
  title: string;
  pages: string | null;
  intro: Para[];
  bharata: AbBharata[];
  commentaryPages: string | null;
  items: AbItem[];
  /** True for the opening verses, whose items are verses, not commentary. */
  versesOnly: boolean;
}

export interface AbChapter {
  n: number;
  title: string;
  subtitle: string | null;
  about: { kind: "p" | "li"; runs: Para }[];
  sections: AbSection[];
}

export interface ParsedAb {
  chapters: AbChapter[];
  report: { chapters: number; sections: number; items: number; bharataBlocks: number; devanagariUnmatched: string[] };
}

const DEVA = /[ऀ-ॿ]/;
type Kind = "h1" | "h2" | "h3" | "h4" | "p" | "li" | "q";
interface Block { kind: Kind; text: string }

function blocks(md: string): Block[] {
  const out: Block[] = [];
  for (const raw of md.replace(/\r/g, "").split(/\n{2,}/)) {
    const t = raw.trim();
    if (!t) continue;
    if (t.startsWith("#### ")) out.push({ kind: "h4", text: t.slice(5) });
    else if (t.startsWith("### ")) out.push({ kind: "h3", text: t.slice(4) });
    else if (t.startsWith("## ")) out.push({ kind: "h2", text: t.slice(3) });
    else if (t.startsWith("# ")) out.push({ kind: "h1", text: t.slice(2) });
    else if (t.startsWith("- ")) out.push({ kind: "li", text: t.slice(2) });
    else if (/^\d+\. /.test(t)) out.push({ kind: "li", text: t });
    else if (t.startsWith("> ")) out.push({ kind: "q", text: t.slice(2).trim() });
    else out.push({ kind: "p", text: t });
  }
  return out;
}

/** "Verses 3–6: Title (GOS pp. 48–49)" → title and pages. */
function splitPages(head: string): { title: string; pages: string | null } {
  const m = /^(.*?)\s*\((?:GOS )?(pp?\. [^)]*)\)\s*$/.exec(head);
  return m ? { title: m[1].trim(), pages: m[2] } : { title: head.trim(), pages: null };
}

const isIast = (t: string) => !DEVA.test(t) && t.startsWith("*") && t.endsWith("*");
/** Transliteration with its emphasis marks dropped (the export splits italics mid-word). */
const iastText = (t: string) => t.replace(/\*/g, "").replace(/\s+/g, " ").trim();
const noteOf = (t: string): Para | null => {
  const m = /^\*Note:\s*([\s\S]*)\*$/.exec(t);
  if (m) return runs(m[1].trim());
  // a variants paragraph without the "Note:" lead-in
  return /^\*(Variants|Chapter division)\b/.test(t) ? runs(t) : null;
};

/** Sort the paragraphs of an item or a Bharata block into Devanāgarī, IAST, English and notes. */
function fill(into: { devanagari: string[]; iast: string[]; en: Para[]; notes: Para[] }, b: Block, where: string) {
  const t = b.text;
  const note = noteOf(t);
  if (note) into.notes.push(note);
  else if (DEVA.test(t)) into.devanagari.push(t.replace(/\s+/g, " "));
  else if (b.kind === "q" && isIast(t)) into.iast.push(iastText(t));
  else if (b.kind === "p" && isIast(t) && !/^\*[^*]+\*[^*]/.test(t)) into.iast.push(iastText(t));
  else if (b.kind === "p" || b.kind === "q" || b.kind === "li") into.en.push(runs(t));
  else throw new Error(`Nāṭyaśāstra ${where}: unexpected ${b.kind} “${t.slice(0, 40)}”`);
}

function readItem(head: string, body: Block[], where: string): AbItem {
  const { title, pages } = splitPages(head);
  const nm = /^§(\d+)\b/.exec(title);
  const item: AbItem = { label: title, n: nm ? Number(nm[1]) : null, pages, devanagari: [], iast: [], en: [], notes: [] };
  for (const b of body) fill(item, b, `${where} ${title}`);
  // a sub-heading inside the commentary may be English only (a lead-in to the paragraphs after it)
  const leadIn = item.n === null && !item.devanagari.length && !item.iast.length && item.en.length > 0;
  if (!leadIn && (!item.devanagari.length || !item.iast.length || !item.en.length)) throw new Error(`Nāṭyaśāstra ${where} ${title}: needs Devanāgarī, IAST and English`);
  return item;
}

function readSection(chapter: number, index: number, head: string, body: Block[]): AbSection {
  const { title, pages } = splitPages(head);
  const where = `${chapter}.${index} “${title}”`;
  const sec: AbSection = { key: `${chapter}.${index}`, chapter, title, pages, intro: [], bharata: [], commentaryPages: null, items: [], versesOnly: false };
  let mode: "intro" | "bharata" | "after" | "comm" = "intro";
  let bh: AbBharata | null = null;
  let i = 0;
  while (i < body.length) {
    const b = body[i];
    if (b.kind === "h3") {
      if (/^§\d+/.test(b.text)) {
        // an opening verse: a unit of its own
        sec.versesOnly = true;
        let j = i + 1;
        while (j < body.length && !/^h[234]$/.test(body[j].kind)) j++;
        sec.items.push(readItem(b.text, body.slice(i + 1, j), where));
        i = j;
        continue;
      }
      const sp = splitPages(b.text);
      if (/^Bharata\b/.test(b.text)) {
        // Bharata's text under a heading of its own (the rasa-sūtra prose): the quoted blocks that follow are its Devanāgarī, IAST and English
        bh = { label: b.text.trim(), devanagari: [], iast: [], en: [], notes: [] };
        sec.bharata.push(bh);
        mode = "bharata";
        i++;
        continue;
      }
      if (!/^Abhinavabhāratī/.test(sp.title)) {
        if (mode !== "comm") throw new Error(`Nāṭyaśāstra ${where}: unexpected heading “${b.text}”`);
        // a sub-heading inside the commentary, with a lead-in paragraph
        let j = i + 1;
        while (j < body.length && !/^h[234]$/.test(body[j].kind)) j++;
        sec.items.push(readItem(b.text, body.slice(i + 1, j), where));
        i = j;
        continue;
      }
      if (false) throw new Error(`Nāṭyaśāstra ${where}: unexpected heading “${b.text}”`);
      const rest = sp.title.replace(/^Abhinavabhāratī\s*·?\s*/, "");
      if (rest && !/^(MS ed\. )?pp?\./.test(rest)) {
        // a passage that has no numbered heading of its own (a lone opening or closing verse): the heading names it;
        // Bharata's verses may follow it
        let j = i + 1;
        while (j < body.length && !/^h[234]$/.test(body[j].kind) && !(body[j].kind === "q" && /^\*\*Bharata/.test(body[j].text))) j++;
        sec.items.push(readItem(`${rest[0].toUpperCase()}${rest.slice(1)}${sp.pages ? ` (${sp.pages})` : ""}`, body.slice(i + 1, j), where));
        i = j;
        continue;
      }
      mode = "comm";
      sec.commentaryPages ??= sp.pages ?? rest;
      i++;
      continue;
    }
    if (b.kind === "h4") {
      let j = i + 1;
      while (j < body.length && !/^h[234]$/.test(body[j].kind)) j++;
      sec.items.push(readItem(b.text, body.slice(i + 1, j), where));
      i = j;
      continue;
    }
    if (mode === "comm" && (b.kind === "q" || b.kind === "p") && /^\*{1,2}Editor's note/.test(b.text) && sec.bharata.length) {
      // the editor's remark on the commentary, kept with the section's Bharata notes
      sec.bharata[sec.bharata.length - 1].notes.push(runs(b.text));
      i++;
      continue;
    }
    if (mode === "comm") throw new Error(`Nāṭyaśāstra ${where}: stray ${b.kind} in the commentary “${b.text.slice(0, 40)}”`);
    if (b.kind === "q" && /^\*\*Bharata/.test(b.text)) {
      bh = { label: b.text.replace(/\*+/g, "").trim(), devanagari: [], iast: [], en: [], notes: [] };
      sec.bharata.push(bh);
      mode = "bharata";
      i++;
      continue;
    }
    if (b.kind === "q" && !bh && /^Appendix\b/.test(title)) {
      // an added passage Abhinava does not comment on: no label, no IAST, given as printed
      bh = { label: `Bharata · Nāṭyaśāstra ${chapter} · added passage${pages ? ` · ${pages}` : ""}`, devanagari: [], iast: [], en: [], notes: [] };
      sec.bharata.push(bh);
      mode = "bharata";
    }
    if (b.kind === "q") {
      if (!bh) {
        // some sections (chapter 9, from §5 on) give Bharata's verses without the "**Bharata · …**" label line: it is made from the heading
        const vm = /^Verses ([^:]+):/.exec(title);
        if (!vm) throw new Error(`Nāṭyaśāstra ${where}: a quoted block before Bharata's label`);
        bh = { label: `Bharata · Nāṭyaśāstra ${chapter}.${vm[1]}${pages ? ` · ${pages.replace(/^GOS /, "")}` : ""}`, devanagari: [], iast: [], en: [], notes: [] };
        sec.bharata.push(bh);
        mode = "bharata";
      }
      fill(bh, b, where);
      i++;
      continue;
    }
    if (b.kind === "p" && bh && /^Appendix\b/.test(title)) {
      bh.notes.push(runs(b.text));
      mode = "after";
      i++;
      continue;
    }
    if (b.kind === "li" && bh && mode === "after") {
      // the variants given as a list under a note: each item is a note of its own
      bh.notes.push(runs(b.text));
      i++;
      continue;
    }
    if (b.kind === "p" && /^\*End of chapter \d+\.\*$/.test(b.text)) {
      i++;
      continue;
    }
    if (b.kind === "p") {
      const note = noteOf(b.text);
      if (note) {
        if (!bh) throw new Error(`Nāṭyaśāstra ${where}: a note before any Bharata block`);
        bh.notes.push(note);
        mode = "after";
      } else if (mode === "intro") sec.intro.push(runs(b.text));
      else throw new Error(`Nāṭyaśāstra ${where}: a paragraph after Bharata's block that is not a note “${b.text.slice(0, 40)}”`);
      i++;
      continue;
    }
    throw new Error(`Nāṭyaśāstra ${where}: unexpected ${b.kind} “${b.text.slice(0, 40)}”`);
  }
  for (const x of sec.bharata) {
    if (!x.devanagari.length || (!x.iast.length && !/^Appendix\b/.test(title))) throw new Error(`Nāṭyaśāstra ${where}: Bharata block “${x.label}” needs Devanāgarī and IAST`);
  }
  if (!sec.bharata.length && !sec.items.length && !sec.intro.length) throw new Error(`Nāṭyaśāstra ${where}: nothing in it`);
  return sec;
}

export function parseAbhinava(md: string): ParsedAb {
  const all = blocks(md);
  const h1 = all[0];
  const cm = /^Nāṭyaśāstra (\d+) with the Abhinavabhāratī$/.exec(h1?.text ?? "");
  if (h1?.kind !== "h1" || !cm) throw new Error("Nāṭyaśāstra: the document must open with “# Nāṭyaśāstra N with the Abhinavabhāratī”");
  const n = Number(cm[1]);
  const ch: AbChapter = { n, title: "", subtitle: null, about: [], sections: [] };
  const sub = all[1];
  let i = 1;
  if (sub?.kind === "p" && /^\*[^*]+\*$/.test(sub.text)) { ch.subtitle = sub.text.slice(1, -1); i = 2; }
  if (all[i]?.kind !== "h2" || !/^((A )?Note on the Translation|Introduction)$/.test(all[i].text)) throw new Error("Nāṭyaśāstra: expected “## A Note on the Translation”");
  i++;
  while (i < all.length && all[i].kind !== "h2") {
    const b = all[i];
    if (b.kind !== "p" && b.kind !== "li") throw new Error(`Nāṭyaśāstra: unexpected ${b.kind} in the note`);
    ch.about.push({ kind: b.kind, runs: runs(b.text) });
    i++;
  }
  let index = 0;
  const bharata: AbBharata[] = [];
  while (i < all.length) {
    if (all[i].kind !== "h2") throw new Error(`Nāṭyaśāstra: expected a section heading, found “${all[i].text.slice(0, 40)}”`);
    const head = all[i].text;
    let j = i + 1;
    while (j < all.length && all[j].kind !== "h2") j++;
    index++;
    const sec = readSection(n, index, head, all.slice(i + 1, j));
    bharata.push(...sec.bharata);
    ch.sections.push(sec);
    i = j;
  }
  const first = ch.subtitle?.split("·")[0].replace(/\(.*?\)/g, "").trim();
  ch.title = first ?? "";
  const unmatched: string[] = [];
  let items = 0;
  for (const s of ch.sections) {
    for (const it of s.items) {
      items++;
      if (it.devanagari.length === it.iast.length && !it.devanagari.every((d, k) => devanagariMatches(d, it.iast[k]))) unmatched.push(`${s.key} ${it.label}`);
    }
  }
  return { chapters: [ch], report: { chapters: 1, sections: ch.sections.length, items, bharataBlocks: bharata.length, devanagariUnmatched: unmatched } };
}

/** Every paragraph of English and transliteration, for search and the fidelity test. */
export function sectionText(s: AbSection): string[] {
  return [
    ...s.intro.map(plain),
    ...s.bharata.flatMap((b) => [b.label, ...b.devanagari, ...b.iast, ...b.en.map(plain), ...b.notes.map(plain)]),
    ...s.items.flatMap((x) => [x.label, ...x.devanagari, ...x.iast, ...x.en.map(plain), ...x.notes.map(plain)]),
  ];
}
