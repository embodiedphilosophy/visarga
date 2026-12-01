import path from "node:path";
import { readFileSync } from "node:fs";
import type { ParsedRasa, RasaSection } from "../import/rasa";
import { SITE, absolute } from "./site";

/** The Rasa-sūtra with Abhinavagupta's Abhinavabhāratī: the corpus row it is attached to. */
export const RASA = "abhinavabharati";
export const RASA_TITLE = "The Rasa-sūtra with Abhinavagupta’s Abhinavabhāratī";

let cache: ParsedRasa | null = null;
const data = (): ParsedRasa => {
  cache ??= JSON.parse(readFileSync(path.join(process.cwd(), "content/generated/rasa.json"), "utf8")) as ParsedRasa;
  return cache;
};

export const rasaParts = () => data().parts;
export const rasaFront = () => data().front;
export const rasaSections = (): RasaSection[] => data().sections;
export const rasaSection = (n: number) => rasaSections().find((s) => s.n === n);
export const rasaPart = (n: number) => rasaParts().find((p) => p.n === n)!;
export const rasaUnverified = () => data().report.devanagariUnverified;

export const rasaCitation = (n: number) =>
  `The Visarga editors, trans., ${RASA_TITLE}, ${SITE.version}, §${n}. Visarga, 2026. ${absolute(`/t/${RASA}/${n}`)}`;

export const RASA_SOURCE =
  "Nāṭyaśāstra of Bharata with the Abhinavabhāratī of Abhinavagupta and the modern commentaries Madhusūdanī and Bālakrīḍā (cited as “MS ed.”, with its printed page numbers)";
