import path from "node:path";
import { readFileSync } from "node:fs";
import type { ParsedVk, VkGroup, VkItem, VkVerse } from "../import/vakyapadiya";
import { SITE, absolute } from "./site";

/** Bhartṛhari's Vākyapadīya in the Visarga Edition: Kāṇḍa I (Brahmakāṇḍa) and Kāṇḍa II (Vākyakāṇḍa) so far. Corpus row: vakyapadiya. */
export const VK = "vakyapadiya";
export const VK_TITLE = "Vākyapadīya of Bhartṛhari";
/** The kāṇḍas that are live. Kāṇḍa III (Padakāṇḍa, Prakīrṇakakāṇḍa) is to follow. */
export const VK_KANDAS = [1, 2] as const;
export const VK_PARTS: Record<number, string> = { 1: "Kāṇḍa I · Brahmakāṇḍa", 2: "Kāṇḍa II · Vākyakāṇḍa" };
export const VK_PART = VK_PARTS[1];

export type VkVerseK = VkVerse & { k: number; key: string };
export type VkGroupK = VkGroup & { k: number };

const cache = new Map<number, ParsedVk>();
const kanda = (k: number): ParsedVk => {
  let d = cache.get(k);
  if (!d) {
    d = JSON.parse(readFileSync(path.join(process.cwd(), `content/generated/vakyapadiya-${k}.json`), "utf8")) as ParsedVk;
    cache.set(k, d);
  }
  return d;
};

export const vkAboutOf = (k: number) => kanda(k).about;
export const vkAbout = () => vkAboutOf(1);
export const vkGroups = (): VkGroupK[] => VK_KANDAS.flatMap((k) => kanda(k).groups.map((g) => ({ ...g, k })));
export const vkVerses = (): VkVerseK[] => VK_KANDAS.flatMap((k) => kanda(k).verses.map((v) => ({ ...v, k, key: `${k}.${v.n}` })));
export const vkVerseByKey = (key: string): VkVerseK | undefined => vkVerses().find((v) => v.key === key);
export const vkColophon = (k: number): VkItem => kanda(k).colophon;
export const vkGroupOf = (v: { k: number; n: number }): VkGroupK => vkGroups().find((g) => g.k === v.k && v.n >= g.first && v.n <= g.last)!;
export const vkCount = (k: number) => kanda(k).verses.length;
/** Page keys of the verses: kāṇḍa, then verse ("1.44", "2.131"). */
export const vkKeys = () => vkVerses().map((v) => v.key);
export const vkIsKey = (key: string) => vkVerseByKey(key) !== undefined;

export const VK_LICENCE = () => ({
  source: "K. V. Abhyankar and V. P. Limaye, Vākyapadīya of Bhartṛhari (University of Poona Sanskrit and Prakrit Series, vol. II, Poona 1965), typed from the scan by the editors",
  licence: "Rights not yet confirmed",
  licenceUrl: "/method",
  commercialUse: "Not cleared. Do not use the Sanskrit in anything sold until the rights in the 1965 edition are confirmed.",
  translation: "The Visarga editors, CC BY-SA 4.0",
});

export const vkPermalink = (key: string) => absolute(`/t/${VK}/${key}`);
export const VK_VERSION = SITE.version;
