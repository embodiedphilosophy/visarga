import path from "node:path";
import { readFileSync } from "node:fs";
import type { HSutra, ParsedHeart2, VrttiItem } from "../import/heart2";
import { plain, type Block, type Para } from "../import/manuscript";

/** The Second Edition of The Heart of Recognition: Kṣemarāja's whole vṛtti, passage by passage, with notes and the study layer. */
let cache: ParsedHeart2 | null = null;
export const second = (): ParsedHeart2 => (cache ??= JSON.parse(readFileSync(path.join(process.cwd(), "content/generated/heart-second.json"), "utf8")) as ParsedHeart2);
export const secondSutra = (n: number): HSutra | undefined => second().sutras.find((s) => s.n === n);
export const secondParts = () => second().parts;

/** The Sanskrit of a vṛtti item list, one string per passage (a quoted verse keeps its line breaks). */
export function sanskritOf(items: VrttiItem[]): string[] {
  return items.flatMap((i) => (i.kind === "sa" ? [i.text] : i.kind === "verse" ? [i.lines.join("\n")] : []));
}

/** The English of a vṛtti item list as Blocks, for the API and the search index: paragraphs and verse translations. */
export function englishBlocks(items: VrttiItem[]): Block[] {
  return items.flatMap((i): Block[] => (i.kind === "en" ? [i.runs] : i.kind === "verseEn" ? [{ verse: [i.runs] }] : []));
}

/** Plain text of the English commentary, boxes included. */
export const englishPlain = (items: VrttiItem[]): string[] =>
  items.flatMap((i) => (i.kind === "en" || i.kind === "verseEn" ? [plain(i.runs)] : i.kind === "plain" ? i.paras.map(plain) : []));

export const plainerTerms = (items: VrttiItem[]): Para[] => items.flatMap((i) => (i.kind === "plain" ? i.paras : []));

/** A vṛtti item as plain JSON, for the API. */
export function itemDoc(i: VrttiItem): Record<string, unknown> {
  switch (i.kind) {
    case "heading": return { type: "heading", text: i.text };
    case "sa": return { type: "sanskrit", text: i.text };
    case "en": return { type: "english", text: plain(i.runs) };
    case "verse": return { type: "verse", lines: i.lines };
    case "verseEn": return { type: "verseTranslation", text: plain(i.runs) };
    case "source": return { type: "source", text: i.text };
    case "plain": return { type: "plainerTerms", paragraphs: i.paras.map(plain) };
    case "table": return { type: "table", head: i.head, rows: i.rows };
  }
}
export const itemsDoc = (items: VrttiItem[]) => items.map(itemDoc);
