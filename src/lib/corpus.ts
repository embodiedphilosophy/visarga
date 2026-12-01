import path from "node:path";
import { CLOTH, loadCorpus, type CorpusData } from "../seed/corpus";

export type TextRow = CorpusData["texts"][number];
export type Collection = CorpusData["collections"][number] & { cloth: string; short: string };

let cache: CorpusData | null = null;
const data = () => (cache ??= loadCorpus(path.join(process.cwd(), "content/corpus")));

/** Short names used on spines and covers (HANDOFF §5.3). */
const SHORT: Record<number, string> = {
  1: "Pratyabhijñā", 2: "The darśanas", 3: "Tantra & Krama", 4: "Yoga & Sāṃkhya", 5: "Rasa & Kashmir",
};

/**
 * Texts that have a published version on the site. Placeholder until the database holds releases;
 * the Pratyabhijñāhṛdaya is v0.1, the editors' draft.
 */
export const PUBLISHED: Record<string, string> = { pratyabhijnahrdaya: "v0.1" };

/** Covers on the home page, in order (board 25). Replaces the sheet's `featured` flag for now. */
export const HOME_COVERS = ["pratyabhijnahrdaya", "isvarapratyabhijnakarika", "nyayabhasya", "alankarasarvasva"];

/** Series number on a cover (board 25): the order among the covers in the same collection, or null. */
export function seriesNumber(slug: string): number | null {
  const t = textBySlug(slug);
  if (!t) return null;
  const same = HOME_COVERS.filter((s) => textBySlug(s)?.collectionNumber === t.collectionNumber);
  const i = same.indexOf(slug);
  return i < 0 ? null : i + 1;
}

export const collections = (): Collection[] =>
  data().collections.map((c) => ({ ...c, cloth: CLOTH[c.number], short: SHORT[c.number] }));

export const collectionBySlug = (slug: string) => collections().find((c) => c.slug === slug);
export const sections = (collectionNumber: number) =>
  data().sections.filter((s) => s.collectionNumber === collectionNumber).sort((a, b) => a.sort - b.sort);
export const textsIn = (collectionNumber: number) => data().texts.filter((t) => t.collectionNumber === collectionNumber);
export const textBySlug = (slug: string) => data().texts.find((t) => t.slug === slug);
export const allTexts = () => data().texts;
export const countAll = () => data().texts.length;

/** Plain-words status for a text. Never invents one: no tier and no release means no tag. */
export function statusOf(t: TextRow): { label: string; tone: "open" | "wanted" | "plain" } | null {
  const v = PUBLISHED[t.slug];
  if (v) return { label: `Open for readings · ${v}`, tone: "open" };
  if (t.tier === "launch") {
    return t.generalEditor ? { label: "Coming first", tone: "plain" } : { label: "General editor wanted", tone: "wanted" };
  }
  if (t.tier === "in_progress") return { label: "In translation", tone: "plain" };
  if (t.tier === "P1") return { label: t.wave ? `Wave ${t.wave}` : "Next waves", tone: "plain" };
  if (t.tier === "P2" || t.tier === "P3") return { label: "Editor wanted", tone: "wanted" };
  return null;
}

export const DOOR_LABEL = { open_door: "Open door", some_sanskrit: "Some Sanskrit", deep_water: "Deep water" } as const;
