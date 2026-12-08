import type { ReactNode } from "react";
import type { Para } from "../../import/manuscript";
import type { VnApparatus } from "../../import/vatulanatha";
import type { GkEntry } from "../../import/gaudapadiya";

/** The one standard layout for a text (see docs/text-layout). Each text supplies a model; one component renders it. */

export interface TocItem { key: string; label: string; n?: string }
export interface TocGroup { id: string; label: string; range?: string; items: TocItem[] }
export interface Toc { front: TocItem[]; groups: TocGroup[]; back: TocItem[] }

export interface RootText { label: string; devanagari: string[]; iast: string[]; translation: string[]; notes: string[] }

export interface DivisionHead {
  id: string;
  eyebrow: string;
  title: string;
  description?: ReactNode;
  root?: RootText;
  /** Kṣemarāja's or the author's overview of the division, in Sanskrit, collapsed. */
  note?: { label: string; text: string };
}

export interface Variant { lemma: string; reading: string; sigla: string[] | null }

export interface Apparatus {
  variants: Variant[];
  parallels: ReactNode | null;
  notes: string[];
  sigla: string | null;
  /** Full apparatus entries (readings with sigla, renderings with status), for texts that have them. */
  entries?: VnApparatus[];
  /** Notes on the text from the editors' apparatus (readings, construals, parallels), for texts that keep them in this form. */
  interp?: GkEntry[];
  /** Notes on the terms a passage turns on (term, then its gloss). */
  terms?: { term: Para; text: Para }[];
  /** What this edition changed from the first printing, for this passage. */
  revisions?: Para[];
}

/** A translator's note: plain text, or items (paragraphs and bullets) when it quotes verses. Wide notes sit under the paragraph. */
export interface MarginNote { n: number; text: string; items?: { list: boolean; runs: Para }[]; wide?: boolean }

export interface WordRows { rows: { word: string; form: string; root: string; sense: string }[]; compound: string }

export interface Study {
  /** True when this text has any study material at all. */
  any: boolean;
  wordByWord?: WordRows | null;
  reading?: Para[] | null;
  /** The unfolding of the doctrine, and a pointing for contemplation (members). */
  unfolding?: Para[] | null;
  contemplation?: Para[] | null;
}

export interface Neighbour { key: string; label: string }

export interface Meta {
  slug: string;
  /** Where this text's pages live. Defaults to /t/<slug>; a draft preview lives elsewhere. */
  base?: string;
  /** A draft, shown to editors only. */
  draft?: boolean;
  title: string;
  /** Singular, capitalised: "Sūtra", "Kārikā", "Gāthā", "Section". */
  unit: string;
  hasTranslation: boolean;
  version: string;
  sourceLines: ReactNode;
  licenceLines: ReactNode;
  toc: Toc;
  keys: string[];
  /** "Sūtra 1 of 20" style label for a segment key. */
  position: (key: string) => string;
}

export interface SegmentModel {
  kind: "segment";
  meta: Meta;
  key: string;
  referenceLabel: string;
  referenceMore: string[];
  heading?: string;
  division?: DivisionHead;
  firstInDivision: boolean;
  source: { devanagari: string[]; iast: string[]; unproofed: boolean; prakrit?: { label: string; devanagari: string | null; iast: string | null; note?: string }; gloss?: Para };
  translation: ReactNode[] | null;
  /** Shown in place of the translation when it is given with another verse of the group. */
  translationNote?: string;
  /** An editor's lead-in shown above the first verse of a stretch of the work (an instalment). */
  lead?: { title: string; pages: string; body: ReactNode };
  /** Translator's notes by the paragraph they follow (index into `translation`). */
  notesByParagraph: Record<number, MarginNote[]>;
  notes: MarginNote[];
  commentary: { english: ReactNode[] | null; sanskrit: string[] | null; devanagari?: string[] | null; label: string; note?: string };
  apparatus: Apparatus;
  study: Study;
  citation: string;
  bibtex: string;
  permalink: string;
}

export interface MatterModel {
  kind: "matter";
  meta: Meta;
  key: string;
  eyebrow: string;
  title: string;
  body: ReactNode;
  citation: string;
}

export type PageModel = SegmentModel | MatterModel;
