import path from "node:path";
import { readFileSync } from "node:fs";
import type { GkEntry } from "../import/gaudapadiya";
import type { ParsedPt, PtInstalment, PtUnit } from "../import/paratrimsikavivarana";
import { absolute } from "./site";

/** Abhinavagupta's Parātriṃśikāvivaraṇa (with the Parātriṃśikā) in the Visarga working translation. Corpus row: paratrisikavivarana. */
export const PT = "paratrisikavivarana";
export const PT_TITLE = "Parātriṃśikāvivaraṇa";

let cache: ParsedPt | null = null;
const data = (): ParsedPt => (cache ??= JSON.parse(readFileSync(path.join(process.cwd(), "content/generated/paratrimsikavivarana.json"), "utf8")) as ParsedPt);

export const ptAbout = () => data().about;
export const ptSubtitle = () => data().subtitle;
export const ptInstalments = (): PtInstalment[] => data().instalments;
export const ptUnits = (): PtUnit[] => data().units;
let byKeyCache: Map<string, PtUnit> | null = null;
export const ptUnit = (key: string): PtUnit | undefined => (byKeyCache ??= new Map(data().units.map((u) => [u.key, u]))).get(key);
export const ptKeys = () => ptUnits().map((u) => u.key);
export const ptInstalmentOf = (key: string) => ptInstalments().find((x) => x.keys.includes(key));
export const ptSigla = () => data().sigla;
export const ptEntries = (): { entry: GkEntry; unit: string | null; instalment: number }[] => data().entries;
/** "Maṅgala 3", "PT 1", "§12". */
export const ptLabel = (key: string) => ptUnit(key)?.label ?? key;

export const PT_LICENCE = () => ({
  source: "Muktabodha e-text M0409, which transcribes the Kashmir Series of Texts and Studies vol. 18 (Parātriṃśikā with the Vivaraṇa of Abhinavagupta, ed. Mukunda Rāma Śāstrī, Bombay 1918); the KSTS scan has not yet been collated",
  licence: "Rights in the e-text and the 1918 print not yet confirmed",
  licenceUrl: "/method",
  commercialUse: "Not cleared. Do not use the Sanskrit in anything sold until the rights are confirmed.",
  translation: "The Visarga editors, CC BY-SA 4.0",
});

export const ptPermalink = (key: string) => absolute(`/t/${PT}/${key}`);
