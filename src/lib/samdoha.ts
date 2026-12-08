import path from "node:path";
import { readFileSync } from "node:fs";
import type { ParsedSd, SdSection, SdUnit } from "../import/samdoha";
import { SITE, absolute } from "./site";

/** Kṣemarāja's Spandasaṃdoha in the Visarga Edition: English translation with the Sanskrit. Corpus row: spandasamdoha. */
export const SD = "spandasamdoha";
export const SD_TITLE = "Spandasaṃdoha";

let cache: ParsedSd | null = null;
const data = (): ParsedSd => (cache ??= JSON.parse(readFileSync(path.join(process.cwd(), "content/generated/samdoha.json"), "utf8")) as ParsedSd);

export const sdAbout = () => data().about;
export const sdRoot = () => data().root;
export const sdSections = (): SdSection[] => data().sections;
export const sdClosing = () => data().closing;
export const sdParas = (): (SdUnit & { section: SdSection })[] =>
  sdSections().flatMap((s) => s.units.filter((u) => u.kind === "para").map((u) => ({ ...u, section: s })));
export const sdPara = (n: number) => sdParas().find((u) => u.n === n);
/** The invocation and the three verses, which open §1 and have their own page. */
export const sdOpeningUnits = () => sdSections()[0].units.filter((u) => u.kind !== "para");

export const SD_LICENCE = () => ({
  source:
    "Kashmir Series of Texts and Studies vol. 16, ed. Mukunda Rāma Śāstrī (Srinagar, 1917), from the Muktabodha e-text M00084 (revision 0, 2005), collated by the editors against the printed volume",
  licence: "CC BY-NC 4.0",
  licenceUrl: "https://creativecommons.org/licenses/by-nc/4.0/",
  commercialUse: "Not cleared. Do not use the Sanskrit in anything sold without permission from the Muktabodha Indological Research Institute.",
  translation: "The Visarga editors, CC BY-SA 4.0",
});

export const SD_PAGES = (pages: string | null) => (pages ? `KSTS 16 (1917), ${pages}` : "KSTS 16 (1917)");
export const sdPermalink = (key: string) => absolute(`/t/${SD}/${key}`);
export const SD_VERSION = SITE.version;
