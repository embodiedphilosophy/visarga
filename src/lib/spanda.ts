import path from "node:path";
import { readFileSync } from "node:fs";
import type { Block, Segment } from "../import/sanskrit";
import { SITE, absolute } from "./site";

/** The Spandakārikā with Kṣemarāja's Nirṇaya. Sanskrit only so far. Corpus row: spandanirnaya. */
export const SN = "spandanirnaya";
export const SN_TITLE = "Spandakārikā with Kṣemarāja’s Nirṇaya";
export const SECTION_NAMES = ["", "Svarūpaspanda", "Sahajavidyodayaspanda", "Vibhūtispanda"];
export const SECTION_SIZES = [0, 25, 7, 19];

interface Doc { source: { title: string; basedOn: string; licence: string; licenceUrl: string; commercialCleared: boolean }; segments: Segment[] }
let cache: Doc | null = null;
const data = (): Doc => (cache ??= JSON.parse(readFileSync(path.join(process.cwd(), "content/generated/spanda.json"), "utf8")) as Doc);

const seg = (k: string) => data().segments.find((s) => s.key === k);
export const snKarikas = () => data().segments.filter((s) => s.kind === "root");
export const snKarika = (sec: number, n: number) => seg(`sp.${sec}.${n}`);
export const snIntro = (sec: number) => seg(`sp.${sec}.intro`);
export const snEnd = (sec: number) => seg(`sp.${sec}.end`);
export const snFront = () => seg("sp.front");
export const snMangala = () => data().segments.filter((s) => s.kind === "mangala");
export const snEpilogue = () => seg("sp.4");
export const snColophon = () => seg("sp.colophon");
export const text = (b?: Block) => b?.text ?? "";
export const verseLines = (b?: Block) => text(b).split(/\s*\|\s*/).map((l) => l.trim()).filter(Boolean);

/** Segment keys the reader and API use: "opening", "1.1"…"3.19", "epilogue". */
export const snSegmentKeys = () => ["opening", ...snKarikas().map((s) => `${s.section}.${s.n}`), "epilogue"];

export const snCitation = (key: string) =>
  `Kṣemarāja, Spanda-nirṇaya on the Spandakārikā, Sanskrit as in the e-text M00163 (KSTS 42), ${key}. Visarga, ${SITE.version}. ${absolute(`/t/${SN}/${key}`)}`;
export const SN_LICENCE = () => ({
  name: data().source.licence,
  url: data().source.licenceUrl,
  source: `Muktabodha Digital Library e-text M00163 (revision 1, 16 December 2013), after ${data().source.basedOn}`,
  commercialUse: "Not cleared. Do not use the Sanskrit in anything sold without permission from the Muktabodha Indological Research Institute.",
  note: "Sanskrit only. A Visarga translation is in preparation. Gaps in the transcription are marked […].",
});
