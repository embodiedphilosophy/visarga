import path from "node:path";
import { readFileSync } from "node:fs";
import Sanscript from "@indic-transliteration/sanscript";
import type { Block as SaBlock, Note, Segment as SaSegment } from "../import/sanskrit";
import type { Block, ParsedManuscript, Para, Sutra } from "../import/manuscript";

/** The Heart of Recognition (Pratyabhijñāhṛdaya): the English from the manuscript, the Sanskrit from the e-text. */
export const HEART = "pratyabhijnahrdaya";

const read = <T>(file: string): T => JSON.parse(readFileSync(path.join(process.cwd(), "content/generated", file), "utf8")) as T;
let en: ParsedManuscript | null = null;
let sa: { source: SaSource; segments: SaSegment[] } | null = null;
const english = (): ParsedManuscript => {
  en ??= read<ParsedManuscript>("heart-english.json");
  return en;
};
const sanskrit = (): { source: SaSource; segments: SaSegment[] } => {
  sa ??= read("sanskrit.json");
  return sa!;
};

interface SaSource {
  slug: string; title: string; basedOn: string; licence: string; licenceUrl: string; commercialCleared: boolean;
}

export interface Variant {
  /** The word in the text the reading is attached to. */
  lemma: string;
  sigla: string[] | null;
  reading: string;
  kind: "variant" | "ksts" | "gap-tail";
}

export interface SutraView {
  n: number;
  key: string;
  movement: number;
  /** IAST with compounds divided, as in the manuscript. */
  iast: string;
  /** Devanāgarī generated from the e-text's sūtra line; unproofed. */
  devanagari: string;
  rendering: Para;
  reading: Para[];
  /** Parallel passages, one line. */
  loci: Para;
  commentary: Block[];
  commentarySanskrit: string | null;
  variants: Variant[];
  pages: [number, number] | null;
}

const DIGITS = "०१२३४५६७८९";
const deva = (n: number) => [...String(n)].map((d) => DIGITS[Number(d)]).join("");

/** Devanāgarī for an IAST string. Generated, so it is shown as unproofed. */
export const toDevanagari = (iast: string) => Sanscript.t(iast, "iast", "devanagari");

const clean = (s: string) =>
  s
    .replace(/\s*\|?\s*(iti\s+)?(samastaḥ\s+|paryāyopetaḥ\s+)?pāṭhaḥ\s*\|?\s*$/u, "")
    .replace(/\s*\|\s*$/, "")
    .replace(/\s+iti$/u, "")
    .trim();

function lemmaBefore(text: string, anchor: number): string {
  const before = text.slice(0, anchor).trimEnd();
  const word = before.split(/\s+/).pop() ?? "";
  return word.replace(/^[|\-–—\[\]]+|[|\-–—\[\]]+$/g, "");
}

export function variantsOf(block: SaBlock | undefined): Variant[] {
  if (!block) return [];
  const out: Variant[] = [];
  for (const n of block.notes as Note[]) {
    if (n.kind !== "variant") continue;
    for (const g of n.groups) {
      out.push({ lemma: lemmaBefore(block.text, n.anchor), sigla: g.sigla, reading: clean(g.text), kind: n.kind });
    }
  }
  return out;
}

/** The edition's own notes (bracketed remarks that are not manuscript readings) in a block. */
export function editionNotesOf(block: SaBlock | undefined): string[] {
  if (!block) return [];
  return (block.notes as Note[]).filter((n) => n.kind !== "variant").map((n) => n.groups.map((g) => g.text).join("; "));
}

function pageRange(...blocks: (SaBlock | undefined)[]): [number, number] | null {
  const ns: number[] = [];
  for (const b of blocks) {
    if (!b) continue;
    b.pages.forEach((p, i) => ns.push(p.offset > 0 && i === 0 ? p.n - 1 : p.n));
  }
  return ns.length ? [Math.min(...ns), Math.max(...ns)] : null;
}

const saSeg = (key: string) => sanskrit().segments.find((s) => s.key === key);

function build(s: Sutra): SutraView {
  const seg = saSeg(`ph.${s.n}`);
  const text = seg?.verse?.text ?? "";
  // Non-breaking spaces keep the verse number together on one line.
  const sutraLine = `${toDevanagari(text)}\u00A0॥\u00A0${deva(s.n)}\u00A0॥`;
  const sutraVariants = variantsOf(seg?.verse);
  return {
    n: s.n,
    key: `ph.${s.n}`,
    movement: s.movement,
    iast: s.transliteration,
    devanagari: sutraLine,
    rendering: s.rendering,
    reading: s.reading,
    loci: s.loci,
    commentary: s.commentary,
    commentarySanskrit: seg?.commentary ? [seg.introduction?.text, seg.commentary.text].filter(Boolean).join("\n\n") : null,
    variants: [...sutraVariants, ...variantsOf(seg?.commentary), ...variantsOf(seg?.introduction)],
    pages: pageRange(seg?.introduction, seg?.verse, seg?.commentary),
  };
}

export const sutras = (): SutraView[] => english().sutras.map(build);
export const sutra = (n: number) => sutras().find((s) => s.n === n);
export const movements = () => english().movements;
export const glossary = () => english().glossary;
export const closingVerses = () => english().closing.verses;

export interface OpeningView {
  /** Each verse as lines (pādas), Devanāgarī and IAST. */
  invocation: { devanagari: string[]; iast: string[]; translation: Para };
  verse2: { devanagari: string[]; iast: string[]; english: Para[] };
  intro: { devanagari: string; english: Para };
  lead: Para;
}

/** Split a Devanāgarī verse at its single danda, keeping the danda on the line it ends. */
export function pada(s: string): string[] {
  const parts = s.split(/\s+।\s+/);
  return parts.map((l, i) => (i < parts.length - 1 ? `${l} ।` : l));
}

export function opening(): OpeningView {
  const m = english();
  const v1 = saSeg("ph.mangala.1")!.verse!.text;
  const v2 = saSeg("ph.mangala.2")!.verse!.text;
  const intro = saSeg("ph.intro")!.verse!.text;
  return {
    invocation: { devanagari: pada(`${toDevanagari(v1)}\u00A0॥\u00A0१\u00A0॥`), iast: m.invocation.transliteration.split(" / "), translation: m.invocation.translation },
    verse2: { devanagari: pada(`${toDevanagari(v2)}\u00A0॥\u00A0२\u00A0॥`), iast: m.opening.verse2.sanskrit, english: m.opening.verse2.english },
    intro: { devanagari: toDevanagari(intro), english: m.opening.intro },
    lead: m.opening.lead,
  };
}

export const sanskritSource = () => sanskrit().source;

/** The first words of the English rendering, for contents lists. */
export function renderingLine(s: SutraView, max = 64): string {
  const t = s.rendering.map((r) => r.t).join("");
  return t.length <= max ? t : `${t.slice(0, t.lastIndexOf(" ", max))} …`;
}

export interface WordRow { word: string; form: string; root: string; sense: string }
export function wordByWord(n: number): { rows: WordRow[]; compound: string } | null {
  if (n !== 1) return null;
  const d = JSON.parse(readFileSync(path.join(process.cwd(), "content/study/word-by-word-ph1.json"), "utf8"));
  return { rows: d.rows, compound: d.compound };
}
