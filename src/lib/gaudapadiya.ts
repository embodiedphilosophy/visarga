import path from "node:path";
import { readFileSync } from "node:fs";
import type { GkEntry, GkInstalment, GkUnit, ParsedGk } from "../import/gaudapadiya";
import { SITE, absolute } from "./site";

/** The Gauḍapādīya Kārikā (Āgamaśāstra) with the Māṇḍūkya Upaniṣad in the Visarga translation. Corpus row: gaudapadakarika. */
export const GK = "gaudapadakarika";
export const GK_TITLE = "Gauḍapādīya Kārikā with the Māṇḍūkya Upaniṣad";

let cache: ParsedGk | null = null;
const data = (): ParsedGk => (cache ??= JSON.parse(readFileSync(path.join(process.cwd(), "content/generated/gaudapadiya-karika.json"), "utf8")) as ParsedGk);

export const GK_PRAKARANAS: { n: 1 | 2 | 3 | 4; name: string; english: string; kariks: number }[] = [
  { n: 1, name: "Āgamaprakaraṇa", english: "On scripture", kariks: 29 },
  { n: 2, name: "Vaitathyaprakaraṇa", english: "On unreality", kariks: 38 },
  { n: 3, name: "Advaitaprakaraṇa", english: "On nonduality", kariks: 48 },
  { n: 4, name: "Alātaśāntiprakaraṇa", english: "On the quenching of the firebrand", kariks: 100 },
];
export const GK_KARIKAS = 215;
export const GK_MU = 12;

export const gkAbout = () => data().about;
export const gkInstalments = (): GkInstalment[] => data().instalments;
export const gkDecisions = () => data().decisions;
export const gkEdition = () => data().edition;
export const gkUnits = (): GkUnit[] => data().units;
const byKey = (): Map<string, GkUnit> => ((byKeyCache ??= new Map(data().units.map((u) => [u.key, u]))));
let byKeyCache: Map<string, GkUnit> | null = null;
export const gkUnit = (key: string): GkUnit | undefined => byKey().get(key);
export const gkKeys = () => gkUnits().map((u) => u.key);
export const gkIsMu = (key: string) => key.startsWith("mu.");
/** Every apparatus entry of the text, in reading order. */
export const gkApparatus = (): GkEntry[] => gkUnits().flatMap((u) => u.apparatus);
/** "MU 3" or "Kārikā 2.14". */
export const gkLabel = (key: string) => (gkIsMu(key) ? `MU ${key.slice(3)}` : `Kārikā ${key}`);

export const GK_LICENCE = () => ({
  source: "R. D. Karmarkar (ed. and trans.), Gauḍapāda-Kārikā, Government Oriental Series B 9 (Poona: Bhandarkar Oriental Research Institute, 1953), read by the editors from the scan",
  licence: "Rights not yet confirmed",
  licenceUrl: "/method",
  commercialUse: "Not cleared. Do not use the Sanskrit in anything sold until the rights in the 1953 edition are confirmed.",
  translation: "The Visarga editors, CC BY-SA 4.0",
});

export const gkPermalink = (key: string) => absolute(`/t/${GK}/${key}`);
export const GK_VERSION = SITE.version;
