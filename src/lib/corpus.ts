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
export const PUBLISHED: Record<string, string> = { kiranatantra: "v0.1", paratrisikavivarana: "v0.1", yogasutra: "v0.1", gaudapadakarika: "v0.1", pratyabhijnahrdaya: "v0.1", abhinavabharati: "v0.1", maharthamanjari: "v0.1", spandanirnaya: "v0.1", spandasamdoha: "v0.1", "vatulanatha-sutras": "v0.1", ajadapramatrsiddhi: "v0.1", isvarasiddhi: "v0.1", sambandhasiddhi: "v0.1", nyayabindu: "v0.1", nyayasutra: "v0.1", vakyapadiya: "v0.1", malinivijayavarttika: "v0.1" };

/**
 * What each live text offers and when it joined the library, newest first. A text published from an
 * upload on the Desk carries its own date and is listed ahead of these (see lib/shelf.ts).
 */
export const ADDED: { slug: string; date: string; kind: "Translation" | "Sanskrit only" }[] = [
  { slug: "gaudapadakarika", date: "2026-12-07", kind: "Translation" },
  { slug: "yogasutra", date: "2026-12-07", kind: "Translation" },
  { slug: "kiranatantra", date: "2026-12-07", kind: "Translation" },
  { slug: "paratrisikavivarana", date: "2026-12-07", kind: "Translation" },
  { slug: "malinivijayavarttika", date: "2026-12-06", kind: "Translation" },
  { slug: "vakyapadiya", date: "2026-12-05", kind: "Translation" },
  { slug: "nyayasutra", date: "2026-12-04", kind: "Translation" },
  { slug: "nyayabindu", date: "2026-12-03", kind: "Translation" },
  { slug: "sambandhasiddhi", date: "2026-12-02", kind: "Translation" },
  { slug: "isvarasiddhi", date: "2026-12-02", kind: "Translation" },
  { slug: "ajadapramatrsiddhi", date: "2026-12-02", kind: "Translation" },
  { slug: "maharthamanjari", date: "2026-12-02", kind: "Translation" },
  { slug: "vatulanatha-sutras", date: "2026-12-02", kind: "Translation" },
  { slug: "spandanirnaya", date: "2026-12-01", kind: "Translation" },
  { slug: "spandasamdoha", date: "2026-12-01", kind: "Translation" },
  { slug: "abhinavabharati", date: "2026-12-01", kind: "Translation" },
  { slug: "pratyabhijnahrdaya", date: "2026-12-01", kind: "Translation" },
];

/** Where each live text's reader begins, and its front matter, if any. */
export const READER: Record<string, { first: string; label: string; front?: { slug: string; label: string } }> = {
  pratyabhijnahrdaya: { first: "1", label: "Start reading · sūtra 1", front: { slug: "front/opening", label: "Opening verses" } },
  abhinavabharati: { first: "1.1", label: "Start reading · chapter 1", front: { slug: "front/note", label: "A note on the translation" } },
  maharthamanjari: { first: "1", label: "Start reading · verse 1", front: { slug: "front/about", label: "About this translation" } },
  spandasamdoha: { first: "1", label: "Start reading · paragraph 1", front: { slug: "front/about", label: "About this translation" } },
  "vatulanatha-sutras": { first: "1", label: "Start reading · sūtra 1", front: { slug: "front/about", label: "About this edition" } },
  vakyapadiya: { first: "1.1", label: "Start reading · kārikā 1.1", front: { slug: "front/about", label: "About this translation" } },
  kiranatantra: { first: "1.0a", label: "Start reading · Rāmakaṇṭha’s opening verse", front: { slug: "front/about", label: "About this translation" } },
  paratrisikavivarana: { first: "m.1", label: "Start reading · Maṅgala 1", front: { slug: "front/about", label: "Edition note" } },
  yogasutra: { first: "1.1", label: "Start reading · Yogasūtra 1.1", front: { slug: "front/about", label: "About this translation" } },
  gaudapadakarika: { first: "mu.1", label: "Start reading · Māṇḍūkya Upaniṣad 1", front: { slug: "front/about", label: "About this translation" } },
  malinivijayavarttika: { first: "1.1", label: "Start reading · verse 1.1", front: { slug: "front/about", label: "About this translation" } },
  nyayasutra: { first: "1.1.1", label: "Start reading · sūtra 1.1.1", front: { slug: "front/about", label: "About this translation" } },
  nyayabindu: { first: "1.1", label: "Start reading · sūtra 1.1", front: { slug: "front/about", label: "About this translation" } },
  ajadapramatrsiddhi: { first: "1", label: "Start reading · kārikā 1", front: { slug: "front/about", label: "About this translation" } },
  isvarasiddhi: { first: "1", label: "Start reading · kārikā 1", front: { slug: "front/about", label: "About this translation" } },
  sambandhasiddhi: { first: "1", label: "Start reading · the opening verses", front: { slug: "front/about", label: "About this translation" } },
  spandanirnaya: { first: "1.1", label: "Start reading · kārikā 1.1", front: { slug: "front/about", label: "About this translation" } },
};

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
  if (v) return { label: v === "Sanskrit" ? "Sanskrit · translation in preparation" : `Live · ${v}`, tone: "open" };
  if (t.tier === "launch") return { label: "Planned · next", tone: "plain" };
  if (t.tier === "in_progress") return { label: "In translation", tone: "plain" };
  if (t.tier === "P1") return { label: t.wave ? `Planned · wave ${t.wave}` : "Planned", tone: "plain" };
  if (t.tier === "P2" || t.tier === "P3") return { label: "Planned", tone: "plain" };
  return null;
}

export const DOOR_LABEL = { open_door: "Open door", some_sanskrit: "Some Sanskrit", deep_water: "Deep water" } as const;
