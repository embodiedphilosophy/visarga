import path from "node:path";
import { readFileSync } from "node:fs";
import type { AbChapter, AbSection, ParsedAb } from "../import/abhinava";

/**
 * Chapters of the Nāṭyaśāstra, volume 1 of the Gaekwad's Oriental Series edition, with the Abhinavabhāratī, translated so far.
 * They are pages of the same text as the Rasa-sūtra section (chapter 6), whose sections keep their own numbered keys.
 */
let cache: ParsedAb | null = null;
const data = (): ParsedAb => (cache ??= JSON.parse(readFileSync(path.join(process.cwd(), "content/generated/abhinava.json"), "utf8")) as ParsedAb);

export const AB_CHAPTER_TITLES: Record<number, { title: string; sanskrit: string }> = {
  1: { title: "The Origin of Drama", sanskrit: "nāṭyotpatti" },
  2: { title: "The Construction of the Hall", sanskrit: "maṇḍapavidhāna" },
  3: { title: "The Worship of the Stage Deities", sanskrit: "raṅgadaivatapūjana" },
  4: { title: "The Dance of Śiva", sanskrit: "tāṇḍavalakṣaṇa" },
  5: { title: "The Preliminaries", sanskrit: "pūrvaraṅgavidhāna" },
  6: { title: "The Rasas", sanskrit: "rasādhyāya" },
  7: { title: "The Bhāvas", sanskrit: "bhāvādhyāya" },
  8: { title: "Acting with the Head", sanskrit: "uttamāṅgābhinaya" },
  9: { title: "The Hands and the Limbs", sanskrit: "hastābhinaya" },
  10: { title: "The Cārī and Combat", sanskrit: "cārīvidhāna" },
  11: { title: "The Maṇḍalas", sanskrit: "maṇḍalavidhāna" },
};

export const abChapters = (): AbChapter[] => data().chapters;
export const abChapter = (n: number) => abChapters().find((c) => c.n === n);
export const abSections = (): AbSection[] => abChapters().flatMap((c) => c.sections);
export const abSection = (key: string) => abSections().find((s) => s.key === key);
export const abIsKey = (key: string) => /^\d+\.\d+$/.test(key);
export const abSectionKeys = () => abSections().map((s) => s.key);

/** "Verses 3–6: The Playhouse Is the Beginning of Drama" → ["Verses 3–6", "The Playhouse Is the Beginning of Drama"]. */
export function abHeading(s: AbSection): { reference: string; title: string } {
  const m = /^([^:]+):\s*(.+)$/.exec(s.title);
  return m ? { reference: m[1], title: m[2] } : { reference: "Opening", title: s.title };
}

export const abCitation = (key: string, absoluteUrl: string, title: string, version: string, year: string) =>
  `The Visarga editors, trans., ${title}, ${version}, ${key}. Visarga, ${year}. ${absoluteUrl}`;

export const AB_SOURCE = "Nāṭyaśāstra of Bharatamuni with the commentary Abhinavabhāratī, vol. 1, Gaekwad’s Oriental Series (cited as “GOS”, with its printed page numbers)";
