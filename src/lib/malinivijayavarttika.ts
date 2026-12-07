import path from "node:path";
import { readFileSync } from "node:fs";
import type { MvvDivision, MvvSection, MvvVerse, ParsedMvv, ParsedMvvHub } from "../import/malinivijayavarttika";
import type { VnApparatus } from "../import/vatulanatha";
import { SITE, absolute } from "./site";

/** Abhinavagupta's Mālinīvijayavārttika in the Visarga Edition: Kāṇḍa I (verses 1.1–1.1135) and Kāṇḍa II (2.1–2.335). Corpus row: malinivijayavarttika. */
export const MVV = "malinivijayavarttika";
export const MVV_TITLE = "Mālinīvijayavārttika of Abhinavagupta";
export const MVV_LAST: Record<1 | 2, number> = { 1: 1135, 2: 335 };
export const MVV_KANDA_NAME: Record<1 | 2, string> = { 1: "Kāṇḍa I", 2: "Kāṇḍa II" };
/** The part of the work a page belongs to, for the API. */
export const mvvPartOf = (key: string): string => (/^2\./.test(key) || key === "back/colophon-ii" ? MVV_KANDA_NAME[2] : /^1\./.test(key) || key === "back/colophon" ? MVV_KANDA_NAME[1] : "whole text");

const cache: { k?: Partial<Record<1 | 2, ParsedMvv>>; hub?: ParsedMvvHub } = {};
const kanda = (k: 1 | 2): ParsedMvv => ((cache.k ??= {})[k] ??= JSON.parse(readFileSync(path.join(process.cwd(), `content/generated/malinivijayavarttika-${k}.json`), "utf8")) as ParsedMvv);
const hubData = (): ParsedMvvHub => (cache.hub ??= JSON.parse(readFileSync(path.join(process.cwd(), "content/generated/malinivijayavarttika-hub.json"), "utf8")) as ParsedMvvHub);

export type MvvVerseK = MvvVerse & { key: string; kanda: 1 | 2; division: MvvDivision; section: MvvSection };

let flat: { verses: MvvVerseK[]; byKey: Map<string, MvvVerseK> } | null = null;
const load = () => {
  if (!flat) {
    const verses = ([1, 2] as const).flatMap((k) =>
      kanda(k).divisions.flatMap((division) => division.sections.flatMap((section) => section.verses.map((v) => ({ ...v, key: `${k}.${v.n}`, kanda: k, division, section })))),
    );
    flat = { verses, byKey: new Map(verses.map((v) => [v.key, v])) };
  }
  return flat;
};

/** The edition's front matter, from the document that holds the registers and indexes. */
export const mvvHub = () => hubData();
export const mvvSigla = () => kanda(1).sigla;
/** The colophon that closes a kāṇḍa. */
export const mvvColophon = (k: 1 | 2 = 1) => kanda(k).colophon;
/** The one register of departures from the e-text, for both kāṇḍas. */
export const mvvCorrections = () => hubData().corrections;
export const mvvQuestions = () => hubData().questions;
export const mvvGlossary = () => hubData().glossary;
export const mvvIndex = () => hubData().index;
export const mvvDivisions = () => ([1, 2] as const).flatMap((k) => kanda(k).divisions);
/** Every section of both kāṇḍas, in reading order, each with its kāṇḍa. */
export const mvvSections = (): (MvvSection & { kanda: 1 | 2 })[] => ([1, 2] as const).flatMap((k) => kanda(k).divisions.flatMap((d) => d.sections.map((s) => ({ ...s, kanda: k }))));
export const mvvVerses = (): MvvVerseK[] => load().verses;
export const mvvVerse = (key: string): MvvVerseK | undefined => load().byKey.get(key);
export const mvvKeys = () => mvvVerses().map((v) => v.key);
/** Every apparatus entry of the text, in reading order. */
export const mvvApparatus = (): VnApparatus[] => mvvVerses().flatMap((v) => v.apparatus);
/** The sigla as one line for the apparatus box. */
export const mvvSiglaLine = () => mvvSigla().map(([k, v]) => `${k}: ${v}`).join(" · ");
/** "Kāṇḍa II, 2.1–2.18: the eighteenth chapter, practice and reasoning" → the kāṇḍa, the range and the topic, apart. */
export const mvvDivisionParts = (d: MvvDivision) => {
  const m = /^(Kāṇḍa I{1,2}), (\d\.\d+–\d\.\d+): (.+)$/.exec(d.title)!;
  return { kanda: m[1], range: m[2], topic: m[3] };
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
