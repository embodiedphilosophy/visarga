import path from "node:path";
import { readFileSync } from "node:fs";
import type { NnAboutItem, NnInstalment, NnSection, NnUnit, NnVerse, ParsedNn } from "../import/nirnaya";
import type { Para } from "../import/manuscript";

/** The Visarga translation of the Spandakārikā with Kṣemarāja's Spandanirṇaya, joined to the e-text pages by verse. */
let cache: ParsedNn | null = null;
const data = (): ParsedNn => (cache ??= JSON.parse(readFileSync(path.join(process.cwd(), "content/generated/nirnaya.json"), "utf8")) as ParsedNn);

export const nnAbout = (): NnAboutItem[] => data().about;
export const nnInstalments = (): NnInstalment[] => data().instalments;
export const nnSections = (): NnSection[] => data().sections;

const sameRefs = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

export interface NnVerseView {
  ref: string;
  verse: NnVerse;
  /** The translation shown with this verse: its own, or the group's when it is the last of a group translated together. */
  translation: Para[];
  /** True when the group was translated as one and this verse is not its last. */
  translatedWithNext: boolean;
  /** Notes printed with the group's verses (shown on the last verse of the group). */
  notes: Para[];
  instalment: NnInstalment;
  /** The commentary on the group, shown on its last verse. */
  commentary: NnSection | null;
  /** Paragraphs and named units between the instalment heading and its first verse (they open the first verse's commentary). */
  lead: NnSection | null;
  firstOfInstalment: boolean;
  groupRefs: string[];
  isLastOfGroup: boolean;
}

let views: Map<string, NnVerseView> | null = null;
export function nnVerses(): Map<string, NnVerseView> {
  if (views) return views;
  const out = new Map<string, NnVerseView>();
  const secs = nnSections();
  const instalment = (n: number) => nnInstalments().find((i) => i.n === n)!;
  const seenInstalment = new Set<number>();
  for (const s of secs.filter((x) => x.kind === "karika")) {
    const quotes = s.preface.flatMap((e) => (e.kind === "quote" ? [e.quote] : []));
    const verses = quotes.flatMap((q) => q.verses);
    if (verses.length !== s.refs.length) throw new Error(`Spandanirṇaya: ${s.heading} has ${verses.length} verses for ${s.refs.length} references`);
    const translations = quotes.flatMap((q) => q.translation);
    const perVerse = translations.length === verses.length;
    const notes = s.preface.flatMap((e) => (e.kind === "note" ? [e.runs] : []));
    const commentary = secs.find((c) => c.kind === "commentary" && sameRefs(c.refs, s.refs)) ?? null;
    s.refs.forEach((ref, i) => {
      const first = !seenInstalment.has(s.instalment) && i === 0;
      if (first) seenInstalment.add(s.instalment);
      const last = i === s.refs.length - 1;
      out.set(ref, {
        ref, verse: verses[i],
        translation: perVerse ? [translations[i]] : last ? translations : [],
        translatedWithNext: !perVerse && !last,
        notes: perVerse ? (last ? notes : []) : last ? notes : [],
        instalment: instalment(s.instalment),
        commentary: last ? commentary : null,
        lead: first ? (secs.find((x) => x.kind === "instalment-intro" && x.instalment === s.instalment && x.units.length > 0) ?? null) : null,
        firstOfInstalment: first, groupRefs: s.refs, isLastOfGroup: last,
      });
    });
  }
  return (views = out);
}

export const nnOpening = () => nnSections().filter((s) => s.kind === "opening" || s.kind === "introduction");
export const nnClosing = () => nnSections().filter((s) => s.kind === "closing-intro" || s.kind === "closing-verse" || s.kind === "concluding");
/** The introduction and the translation's own note on the instalment, shown before its first verse. */
export const nnLeadText = (i: NnInstalment, lead: NnSection | null): Para[] => (lead ? lead.preface.flatMap((e) => (e.kind === "text" ? [e.runs] : [])) : i.description);
export type { NnUnit };
