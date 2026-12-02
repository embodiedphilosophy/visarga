import path from "node:path";
import { readFileSync } from "node:fs";
import { SIDDHI_SLUGS, type ParsedSiddhi, type SiddhiSlug, type SItem, type SText } from "../import/siddhi";
import { absolute } from "./site";

/** Utpaladeva's Siddhitrayī in the Visarga translation: three separate texts that share one document. */
export const SIDDHI: readonly SiddhiSlug[] = SIDDHI_SLUGS;
export const isSiddhi = (slug: string): slug is SiddhiSlug => (SIDDHI as readonly string[]).includes(slug);

let cache: ParsedSiddhi | null = null;
const data = (): ParsedSiddhi => (cache ??= JSON.parse(readFileSync(path.join(process.cwd(), "content/generated/siddhitrayi.json"), "utf8")) as ParsedSiddhi);

export const siddhiAbout = () => data().about;
export const siddhiText = (slug: SiddhiSlug): SText => data().texts.find((t) => t.slug === slug)!;
export const siddhiItems = (slug: SiddhiSlug): SItem[] => siddhiText(slug).items;
export const siddhiItem = (slug: SiddhiSlug, n: number) => siddhiItems(slug).find((i) => i.key === n);
export const siddhiTitle = (slug: SiddhiSlug) => siddhiText(slug).title;
/** "Kārikā 2", or "§3 · The inference stated". */
export const siddhiHeading = (i: SItem) => (i.title ? `${i.label} · ${i.title}` : i.label);

export const SIDDHI_LICENCE = () => ({
  source:
    "Kashmir Series of Texts and Studies 34, ed. Madhusūdan Kaul Shāstrī (Srinagar, 1921), checked by the editors against the printed volume, with the Muktabodha e-texts M00502, M00023 and M00080 as a working base",
  licence: "CC BY-NC 4.0",
  licenceUrl: "https://creativecommons.org/licenses/by-nc/4.0/",
  commercialUse: "Not cleared. Do not use the Sanskrit in anything sold without permission from the Muktabodha Indological Research Institute.",
  translation: "The Visarga editors, CC BY-SA 4.0",
});

export const siddhiPermalink = (slug: string, key: string) => absolute(`/t/${slug}/${key}`);
