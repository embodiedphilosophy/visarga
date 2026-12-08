import path from "node:path";
import { readFileSync } from "node:fs";
import type { MmUnit, MmVerse, ParsedMm } from "../import/mahartha";
import { SITE, absolute } from "./site";

/** Maheśvarānanda's Mahārthamañjarī with his own Parimala, in the Visarga Edition: English translation with the Sanskrit and the Prakrit. */
export const MM = "maharthamanjari";
export const MM_TITLE = "Mahārthamañjarī with the Parimala";

let cache: ParsedMm | null = null;
const data = (): ParsedMm => (cache ??= JSON.parse(readFileSync(path.join(process.cwd(), "content/generated/mahartha.json"), "utf8")) as ParsedMm);

export const mmAbout = () => data().about;
export const mmConcordance = () => data().concordance;
export const mmRootIntro = () => data().rootIntro;
export const mmVerses = (): MmVerse[] => data().verses;
export const mmVerse = (n: number) => mmVerses().find((v) => v.n === n);
export const mmOpening = () => data().opening;
export const mmClosing = () => data().closing;
/** The Parimala on verse n: its introduction and its paragraphs. */
export const mmParimala = (n: number): ParsedMm["parimala"][string] => data().parimala[String(n)] ?? { intro: [], units: [] };
/** Heading of a unit as the reader sees it: "¶4: the deity is Light", "Opening verse 3", "Verse 1 restated". */
export const mmUnitLabel = (u: MmUnit) => (u.kind === "opening" ? `Opening verse ${u.n}` : u.kind === "restated" ? `Verse ${u.n} restated` : `¶${u.n}${u.title ? `: ${u.title}` : ""}`);

export const MM_LICENCE = () => ({
  source:
    "Trivandrum Sanskrit Series 66, ed. T. Gaṇapati Śāstrī (Trivandrum, 1919), from the Muktabodha e-text M00035 (revision 0, 2006); the Prakrit from Kashmir Series of Texts and Studies 11, ed. Mukunda Rāma Śāstrī (Srinagar, 1918)",
  licence: "CC BY-NC 4.0",
  licenceUrl: "https://creativecommons.org/licenses/by-nc/4.0/",
  commercialUse: "Not cleared. Do not use the Sanskrit in anything sold without permission from the Muktabodha Indological Research Institute.",
  translation: "The Visarga editors, CC BY-SA 4.0",
});

export const mmPermalink = (key: string) => absolute(`/t/${MM}/${key}`);
export const MM_VERSION = SITE.version;
