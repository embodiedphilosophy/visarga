import path from "node:path";
import { readFileSync } from "node:fs";
import type { NbPassage, NbUnit, ParsedNb } from "../import/nyayabindu";
import { absolute } from "./site";

/** Dharmakīrti's Nyāyabindu with Dharmottara's Ṭīkā in the Visarga translation. One text: each sūtra with the Ṭīkā on it. */
export const NB = "nyayabindu";
export const NB_TITLE = "Nyāyabindu with Dharmottara’s Ṭīkā";

let cache: ParsedNb | null = null;
const data = (): ParsedNb => (cache ??= JSON.parse(readFileSync(path.join(process.cwd(), "content/generated/nyayabindu.json"), "utf8")) as ParsedNb);

export const nbAbout = () => data().about;
export const nbOpening = (): NbUnit => data().opening;
export const nbSutras = (): NbUnit[] => data().sutras;
export const nbSutra = (key: string) => nbSutras().find((s) => s.key === key);
export const nbClosing = (): NbUnit[] => data().closing;

export const NB_CHAPTERS: { n: number; title: string; sanskrit: string }[] = [
  { n: 1, title: "Perception", sanskrit: "pratyakṣa" },
  { n: 2, title: "Inference for oneself", sanskrit: "svārthānumāna" },
  { n: 3, title: "Inference for others", sanskrit: "parārthānumāna" },
];
export const chapterOf = (key: string) => Number(key.split(".")[0]);

/** A reading the editor reports from a manuscript (ka, kha) against the printed text. */
export interface NbVariant { lemma: string; reading: string; sigla: string[] }

/** Split "Variants:" lines into readings of the form "ka *x* for *y*", and the remarks that do not fit that form. */
export function parseVariants(lines: string[]): { variants: NbVariant[]; remarks: string[] } {
  const variants: NbVariant[] = [];
  const remarks: string[] = [];
  for (const line of lines) {
    for (const sent of line.split(/\.\s+(?=(?:ka|kha)\b)/)) {
      const m = /^((?:ka|kha)(?:(?:,| and) (?:ka|kha))*) \*([^*]+)\* for \*([^*]+)\*\.?$/.exec(sent.trim());
      if (m) variants.push({ sigla: m[1].split(/,| and /).map((x) => x.trim()), reading: m[2], lemma: m[3] });
      else if (sent.trim()) remarks.push(sent.replace(/\*/g, "").replace(/\.?$/, "."));
    }
  }
  return { variants, remarks };
}

export const passageTitle = (p: NbPassage) => p.label + (p.pages ? ` · ${p.pages}` : "");

export const NB_SIGLA = "ka and kha are the two manuscripts the editor of the Kashi Sanskrit Series edition (1954) reports. Each reading is given against the printed text.";

export const NB_LICENCE = () => ({
  source: "Kashi Sanskrit Series 22, ed. Ācārya Chandraśekhara Śāstrī (Chowkhamba, Banaras, 2nd ed., 1954), transcribed by the editors from the printed pages",
  licence: "the edition’s own terms are not yet confirmed",
  translation: "The Visarga editors, CC BY-SA 4.0",
});

export const nbPermalink = (key: string) => absolute(`/t/${NB}/${key}`);
