import path from "node:path";
import { readFileSync } from "node:fs";
import type { ParsedVk, VkGroup, VkItem, VkVerse } from "../import/vakyapadiya";
import { SITE, absolute } from "./site";

/** Bhartṛhari's Vākyapadīya in the Visarga Edition: Kāṇḍa I (Brahmakāṇḍa), II (Vākyakāṇḍa) and III (Padakāṇḍa). Corpus row: vakyapadiya. */
export const VK = "vakyapadiya";
export const VK_TITLE = "Vākyapadīya of Bhartṛhari";
/** The kāṇḍas that are live. */
export const VK_KANDAS = [1, 2, 3] as const;
export const VK_PARTS: Record<number, string> = { 1: "Kāṇḍa I · Brahmakāṇḍa", 2: "Kāṇḍa II · Vākyakāṇḍa", 3: "Kāṇḍa III · Padakāṇḍa" };
export const VK_ROMAN: Record<number, string> = { 1: "I", 2: "II", 3: "III" };
/** The suffix of the about and colophon pages of a kāṇḍa: "", "-ii", "-iii". */
export const vkSuffix = (k: number) => (k === 1 ? "" : `-${VK_ROMAN[k].toLowerCase()}`);
/** The kāṇḍa an about or colophon page key belongs to, or null. */
export const vkMatterKanda = (key: string): { kind: "about" | "colophon"; k: number } | null => {
  const m = /^(?:front\/(about)|back\/(colophon))(?:-(ii|iii))?$/.exec(key);
  return m ? { kind: m[1] ? "about" : "colophon", k: m[3] === "ii" ? 2 : m[3] === "iii" ? 3 : 1 } : null;
};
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

/** The page key of a verse: "1.44", "2.131", and for Kāṇḍa III "3.7.12" (samuddeśa, then verse). */
const keyOf = (k: number, v: VkVerse) => (v.s ? `${k}.${v.s}.${v.n}` : `${k}.${v.n}`);

let all: { verses: VkVerseK[]; byKey: Map<string, VkVerseK>; groups: VkGroupK[] } | null = null;
const load = () => {
  if (!all) {
    // notes printed under a page marker come first among the verse's own notes
    const verses = VK_KANDAS.flatMap((k) => kanda(k).verses.map((v) => ({ ...v, rest: [...(v.before ?? []).map((runs) => ({ kind: "p" as const, runs })), ...v.rest], k, key: keyOf(k, v) })));
    all = { verses, byKey: new Map(verses.map((v) => [v.key, v])), groups: VK_KANDAS.flatMap((k) => kanda(k).groups.map((g) => ({ ...g, k }))) };
  }
  return all;
};

export const vkAboutOf = (k: number) => kanda(k).about;
export const vkAbout = () => vkAboutOf(1);
export const vkGroups = (): VkGroupK[] => load().groups;
export const vkVerses = (): VkVerseK[] => load().verses;
export const vkVerseByKey = (key: string): VkVerseK | undefined => load().byKey.get(key);
export const vkColophon = (k: number): VkItem => kanda(k).colophon;
export const vkGroupOf = (v: { k: number; s?: number; n: number }): VkGroupK => load().groups.find((g) => g.k === v.k && g.s === v.s && v.n >= g.first && v.n <= g.last)!;
export const vkVersesOf = (g: VkGroupK): VkVerseK[] => load().verses.filter((v) => v.k === g.k && v.s === g.s && v.n >= g.first && v.n <= g.last);
export const vkCount = (k: number) => kanda(k).verses.length;
/** Page keys of the verses. */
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
