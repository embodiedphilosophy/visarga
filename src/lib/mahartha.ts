import path from "node:path";
import { readFileSync } from "node:fs";
import type { Block, Segment } from "../import/sanskrit";
import { SITE, absolute } from "./site";

/** Maheśvarānanda's Mahārthamañjarī with his own Parimala commentary. Sanskrit only so far. */
export const MM = "maharthamanjari";
export const MM_TITLE = "Mahārthamañjarī with the Parimala";

interface Doc { source: { title: string; basedOn: string; licence: string; licenceUrl: string; commercialCleared: boolean }; segments: Segment[] }
let cache: Doc | null = null;
const data = (): Doc => (cache ??= JSON.parse(readFileSync(path.join(process.cwd(), "content/generated/mahartha.json"), "utf8")) as Doc);

export const mmSource = () => data().source;
export const mmSegments = () => data().segments;
export const mmGathas = () => mmSegments().filter((s) => s.kind === "root");
export const mmGatha = (n: number) => mmGathas().find((s) => s.n === n);
export const mmOpening = () => mmSegments().filter((s) => s.kind === "mangala" || s.key === "mm.title");
export const mmOverview = () => mmSegments().find((s) => s.key === "mm.overview");
export const mmClosing = () => mmSegments().filter((s) => s.key === "mm.closing" || s.key === "mm.colophon" || s.key === "mm.appended");
export const text = (b?: Block) => b?.text ?? "";
/** Split a verse at its bars into lines for display. */
export const verseLines = (b?: Block) => text(b).split(/\s*\|\s*/).map((l) => l.trim()).filter(Boolean);

export const mmCitation = (key: string) =>
  `Maheśvarānanda, Mahārthamañjarī with the Parimala, Sanskrit as in the e-text M00035 (TSS 66), ${key}. Visarga, ${SITE.version}. ${absolute(`/t/${MM}/${key}`)}`;
export const MM_LICENCE = () => ({
  name: data().source.licence,
  url: data().source.licenceUrl,
  source: `Muktabodha Digital Library e-text M00035 (revision 0, 2 August 2006), after ${data().source.basedOn}`,
  commercialUse: "Not cleared. Do not use the Sanskrit in anything sold without permission from the Muktabodha Indological Research Institute.",
  note: "Sanskrit only. The Prakrit verses are given in Sanskrit chāyā as in the e-text; no English translation yet.",
});
