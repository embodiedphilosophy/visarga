import path from "node:path";
import { readFileSync } from "node:fs";
import type { ParsedYs, YsNote, YsSection, YsUnit } from "../import/yogasutra";
import { plain } from "../import/manuscript";
import { absolute } from "./site";

/** The Yogasūtra with Vyāsa's Bhāṣya and Vācaspati Miśra's Tattvavaiśāradī in the Visarga translation. Corpus row: yogasutra. */
export const YS = "yogasutra";
export const YS_TITLE = "Yogasūtra with Vyāsa’s Bhāṣya and Vācaspati Miśra’s Tattvavaiśāradī";

let cache: ParsedYs | null = null;
const data = (): ParsedYs => (cache ??= JSON.parse(readFileSync(path.join(process.cwd(), "content/generated/yogasutra.json"), "utf8")) as ParsedYs);

export const YS_PADAS = [
  { n: 1, name: "Samādhipāda", english: "On concentration", sutras: 51 },
  { n: 2, name: "Sādhanapāda", english: "On the means", sutras: 55 },
  { n: 3, name: "Vibhūtipāda", english: "On the powers", sutras: 55 },
  { n: 4, name: "Kaivalyapāda", english: "On isolation", sutras: 34 },
] as const;
export const YS_SUTRAS = 195;

export const ysTitle = () => data().title;
export const ysOrientation = () => data().orientation;
export const ysMangala = () => data().mangala;
export const ysUnits = (): YsUnit[] => data().units;
export const ysSections = (): YsSection[] => data().sections;
let byKeyCache: Map<string, YsUnit> | null = null;
export const ysUnit = (key: string): YsUnit | undefined => (byKeyCache ??= new Map(data().units.map((u) => [u.key, u]))).get(key);
export const ysKeys = () => ysUnits().map((u) => u.key);
export const ysNotes = (): YsNote[] => data().notes;
export const ysNotesIntro = () => data().notesIntro;
export const ysMissingNotes = (): number[] => data().missingNotes;
let noteCache: Map<number, YsNote> | null = null;
export const ysNote = (id: number): YsNote | undefined => (noteCache ??= new Map(data().notes.map((n) => [n.id, n]))).get(id);
export const ysSectionOf = (key: string) => ysSections().find((s) => s.keys.includes(key));

/** A note as one plain line: "V12 · Ṭī. on 1.2, p. 9 · printed: … · variant: … · the note". */
export const ysNoteLine = (n: YsNote): string =>
  [`V${n.id} · ${n.place}`, n.printed ? `printed: ${plain(n.printed)}` : "", n.variant ? `variant: ${plain(n.variant)}` : "", plain(n.note)].filter(Boolean).join(" · ");
/** The plain lines of the notes a unit marks (those the source has). */
export const ysUnitRemarks = (u: YsUnit): string[] => u.noteIds.map(ysNote).filter((n): n is YsNote => !!n).map(ysNoteLine);

export const YS_LICENCE = () => ({
  source: "Yogadarśanam, with the Bhāṣya, the Tattvavaiśāradī and the Viṣamasthala-ṭippaṇī of Svāmī Bālarāmodāsīna (Benares: H. D. Gupta & Sons, Chowkhamba Sanskrit Book Depot, 1911); scan from the Mumukshu Bhawan Varanasi collection (eGangotri), transcribed by the editors from the page images",
  licence: "The edition is of 1911; its status in every country has not yet been confirmed",
  licenceUrl: "/method",
  commercialUse: "Not cleared. Do not use the Sanskrit in anything sold until its status is confirmed.",
  translation: "The Visarga editors, CC BY-SA 4.0",
});

export const ysPermalink = (key: string) => absolute(`/t/${YS}/${key}`);
