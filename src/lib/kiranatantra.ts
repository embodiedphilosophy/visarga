import path from "node:path";
import { readFileSync } from "node:fs";
import type { GkEntry } from "../import/gaudapadiya";
import type { KtChapter, KtMatter, KtPassage, KtUnit, KtVariant, ParsedKt } from "../import/kiranatantra";
import { absolute } from "./site";

/** The Kiraṇatantra with Bhaṭṭa Rāmakaṇṭha's Vṛtti (chapters 1–6) in the Visarga translation. Corpus row: kiranatantra. */
export const KT = "kiranatantra";
export const KT_TITLE = "Kiraṇatantra with Rāmakaṇṭha’s Vṛtti";

let cache: ParsedKt | null = null;
const data = (): ParsedKt => (cache ??= JSON.parse(readFileSync(path.join(process.cwd(), "content/generated/kiranatantra.json"), "utf8")) as ParsedKt);

export const ktChapters = (): KtChapter[] => data().chapters;
export const ktUnits = (): KtUnit[] => data().units;
let byKeyCache: Map<string, KtUnit> | null = null;
export const ktUnit = (key: string): KtUnit | undefined => (byKeyCache ??= new Map(data().units.map((u) => [u.key, u]))).get(key);
export const ktKeys = () => ktUnits().map((u) => u.key);
export const ktChapterOf = (key: string): KtChapter | undefined => ktChapters().find((c) => c.keys.includes(key));
export const ktFront = (): KtMatter[] => data().front.filter((m) => m.heading !== "Glossary of key terms");
export const ktGlossary = (): KtMatter => data().front.find((m) => m.heading === "Glossary of key terms")!;
export const ktReport = () => data().report;
/** "KT 1.2–9", "KT opening verse", "KT chapter 3 introduction". */
export const ktLabel = (key: string): string => {
  const u = ktUnit(key);
  if (!u) return key;
  if (u.kind === "verses") return `KT ${u.verses}`;
  if (u.kind === "opening") return "KT opening verse";
  if (u.kind === "frame") return "KT frame";
  if (u.kind === "intro") return `KT chapter ${u.chapter} introduction`;
  return `KT chapter ${u.chapter} colophon`;
};

/** A verse unit's root passages (the verses) and the Vṛtti and lead-ins that go with them; the other kinds of unit are shown whole. */
export function ktSplit(u: KtUnit): { source: KtPassage[]; commentary: KtPassage[] } {
  if (u.kind !== "verses") return { source: u.passages, commentary: [] };
  return { source: u.passages.filter((p) => p.role === "root"), commentary: u.passages.filter((p) => p.role !== "root") };
}

/** The variant lines of a unit as apparatus entries. */
export function ktVariantEntries(u: KtUnit): GkEntry[] {
  const out: GkEntry[] = [];
  let n = 0;
  const add = (v: KtVariant) => {
    n++;
    const id = `kt-${u.key}-v${n}`;
    if (!v.ref) out.push({ id, locus: "", page: 0, kind: "variant", readings: [], note: v.raw.replace(/^Variant · /, "") });
    else out.push({ id, locus: v.ref, page: 0, kind: "variant", readings: [{ source: "edition", text: v.edition }, { source: "alternative", text: v.alternative }], note: v.effect });
  };
  for (const p of u.passages) p.variants.forEach(add);
  return out;
}

export const KT_LICENCE = () => ({
  source: "Dominic Goodall, Bhaṭṭa Rāmakaṇṭha’s Commentary on the Kiraṇatantra, vol. 1: chapters 1–6 (Pondicherry: Institut français de Pondichéry / École française d’Extrême-Orient, 1998), transcribed by the editors from the scan",
  licence: "Rights in the edition not yet confirmed",
  licenceUrl: "/method",
  commercialUse: "Not cleared. Do not use the Sanskrit in anything sold until the rights are confirmed.",
  translation: "The Visarga editors, CC BY-SA 4.0",
});

export const ktPermalink = (key: string) => absolute(`/t/${KT}/${key}`);
