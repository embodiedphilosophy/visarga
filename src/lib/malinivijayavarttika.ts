import path from "node:path";
import { readFileSync } from "node:fs";
import type { MvvDivision, MvvSection, MvvVerse, ParsedMvv } from "../import/malinivijayavarttika";
import type { VnApparatus } from "../import/vatulanatha";
import { SITE, absolute } from "./site";

/** Abhinavagupta's Mālinīvijayavārttika in the Visarga Edition: Kāṇḍa I (verses 1.1–1.1135) so far. Corpus row: malinivijayavarttika. */
export const MVV = "malinivijayavarttika";
export const MVV_TITLE = "Mālinīvijayavārttika of Abhinavagupta";
export const MVV_PART = "Kāṇḍa I";

let cache: ParsedMvv | null = null;
const data = (): ParsedMvv => (cache ??= JSON.parse(readFileSync(path.join(process.cwd(), "content/generated/malinivijayavarttika-1.json"), "utf8")) as ParsedMvv);

export type MvvVerseK = MvvVerse & { key: string; division: MvvDivision; section: MvvSection };

let flat: { verses: MvvVerseK[]; byKey: Map<string, MvvVerseK> } | null = null;
const load = () => {
  if (!flat) {
    const verses = data().divisions.flatMap((division) => division.sections.flatMap((section) => section.verses.map((v) => ({ ...v, key: `1.${v.n}`, division, section }))));
    flat = { verses, byKey: new Map(verses.map((v) => [v.key, v])) };
  }
  return flat;
};

export const mvvAbout = () => data().about;
export const mvvSigla = () => data().sigla;
export const mvvColophon = () => data().colophon;
export const mvvCorrections = () => data().corrections;
export const mvvQuestions = () => data().questions;
export const mvvDivisions = () => data().divisions;
export const mvvSections = (): MvvSection[] => data().divisions.flatMap((d) => d.sections);
export const mvvVerses = (): MvvVerseK[] => load().verses;
export const mvvVerse = (key: string): MvvVerseK | undefined => load().byKey.get(key);
export const mvvKeys = () => mvvVerses().map((v) => v.key);
/** Every apparatus entry of the text, in reading order. */
export const mvvApparatus = (): VnApparatus[] => mvvVerses().flatMap((v) => v.apparatus);
/** The sigla as one line for the apparatus box. */
export const mvvSiglaLine = () => mvvSigla().map(([k, v]) => `${k}: ${v}`).join(" · ");
/** "Kāṇḍa I, 1.1–1.14: maṅgala, the teachers and the root verse" → the range and the topic, apart. */
export const mvvDivisionParts = (d: MvvDivision) => {
  const m = /^Kāṇḍa I, (1\.\d+–1\.\d+): (.+)$/.exec(d.title)!;
  return { range: m[1], topic: m[2] };
};

export const MVV_LICENCE = () => ({
  source: "Kashmir Series of Texts and Studies 32, ed. Madhusūdan Kaul Śāstrī (Srinagar, 1921), from the Muktabodha e-text M00158 (IAST), checked against Krishnanand Sagar's edition (Varanasi, 1985)",
  licence: "Rights not yet confirmed",
  licenceUrl: "/method",
  commercialUse: "Not cleared. Do not use the Sanskrit in anything sold until the rights in the e-text and the 1985 edition are confirmed.",
  translation: "The Visarga editors, CC BY-SA 4.0",
});

export const mvvPermalink = (key: string) => absolute(`/t/${MVV}/${key}`);
export const MVV_VERSION = SITE.version;
