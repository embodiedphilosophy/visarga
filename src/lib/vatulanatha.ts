import path from "node:path";
import { readFileSync } from "node:fs";
import type { ParsedVn, VnApparatus, VnSutra, VnUnit } from "../import/vatulanatha";
import { SITE, absolute } from "./site";

/** The Vātūlanātha-sūtras with Anantaśakti's Vṛtti in the Visarga Edition: English translation with the Sanskrit. */
export const VN = "vatulanatha-sutras";
export const VN_TITLE = "Vātūlanātha-sūtras";

let cache: ParsedVn | null = null;
const data = (): ParsedVn => (cache ??= JSON.parse(readFileSync(path.join(process.cwd(), "content/generated/vatulanatha.json"), "utf8")) as ParsedVn);

export const vnAbout = () => data().about;
export const vnOpening = () => data().opening;
export const vnGroups = () => data().groups;
export const vnSutras = (): VnSutra[] => data().sutras;
export const vnSutra = (n: number) => vnSutras().find((s) => s.n === n);
export const vnGroupOf = (n: number) => vnGroups().find((g) => n >= g.first && n <= g.last)!;
export const vnConclusion = () => data().conclusion;
export const vnSigla = () => data().sigla;
export const vnCorrections = () => data().corrections;
/** Every apparatus entry of the text, in reading order. */
export const vnApparatus = (): VnApparatus[] => [...data().opening.apparatus, ...vnSutras().flatMap((s) => s.apparatus)];
export const vnUnitsOf = (s: VnSutra): VnUnit[] => [...(s.lead ? [s.lead] : []), ...s.vrtti];

/** The sigla as one line for the apparatus box. */
export const vnSiglaLine = () => vnSigla().map(([k, v]) => `${k}: ${v}`).join(" · ");

export const VN_LICENCE = () => ({
  source:
    "Kashmir Series of Texts and Studies 39, ed. Madhusūdan Kaul Śāstrī (Bombay, 1923), from the Muktabodha e-text M00099 (revision 0, 2006), corrected by the editors against the printed volume",
  licence: "CC BY-NC 4.0",
  licenceUrl: "https://creativecommons.org/licenses/by-nc/4.0/",
  commercialUse: "Not cleared. Do not use the Sanskrit in anything sold without permission from the Muktabodha Indological Research Institute.",
  translation: "The Visarga editors, CC BY-SA 4.0",
});

export const vnPermalink = (key: string) => absolute(`/t/${VN}/${key}`);
export const VN_VERSION = SITE.version;
