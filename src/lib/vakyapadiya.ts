import path from "node:path";
import { readFileSync } from "node:fs";
import type { ParsedVk, VkGroup, VkVerse } from "../import/vakyapadiya";
import { SITE, absolute } from "./site";

/** Bhartṛhari's Vākyapadīya in the Visarga Edition. So far Kāṇḍa I (Brahmakāṇḍa), kārikās 1.1–1.156. Corpus row: vakyapadiya. */
export const VK = "vakyapadiya";
export const VK_TITLE = "Vākyapadīya of Bhartṛhari";
export const VK_PART = "Kāṇḍa I · Brahmakāṇḍa";

let cache: ParsedVk | null = null;
const data = (): ParsedVk => (cache ??= JSON.parse(readFileSync(path.join(process.cwd(), "content/generated/vakyapadiya.json"), "utf8")) as ParsedVk);

export const vkAbout = () => data().about;
export const vkGroups = (): VkGroup[] => data().groups;
export const vkVerses = (): VkVerse[] => data().verses;
export const vkVerse = (n: number) => vkVerses().find((v) => v.n === n);
export const vkColophon = () => data().colophon;
export const vkGroupOf = (n: number) => vkGroups().find((g) => n >= g.first && n <= g.last)!;
/** Page keys of the verses: kāṇḍa, then verse ("1.44"), so that kāṇḍas II and III can follow as 2.n and 3.n. */
export const vkKeys = () => vkVerses().map((v) => `1.${v.n}`);
export const vkNumber = (key: string): number | null => (/^1\.\d+$/.test(key) ? Number(key.slice(2)) : null);

export const VK_LICENCE = () => ({
  source: "K. V. Abhyankar and V. P. Limaye, Vākyapadīya of Bhartṛhari (University of Poona Sanskrit and Prakrit Series, vol. II, Poona 1965), text pp. 1–15, typed from the scan by the editors",
  licence: "Rights not yet confirmed",
  licenceUrl: "/method",
  commercialUse: "Not cleared. Do not use the Sanskrit in anything sold until the rights in the 1965 edition are confirmed.",
  translation: "The Visarga editors, CC BY-SA 4.0",
});

export const vkPermalink = (key: string) => absolute(`/t/${VK}/${key}`);
export const VK_VERSION = SITE.version;
