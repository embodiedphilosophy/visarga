/**
 * A passage: the unit the members' study tools work with (anthologies, bibliographies' "bears on" links).
 * It is one page of the standard layout that is not front or back matter, addressed as "<text slug>/<key>", for example
 * "abhinavabharati/9.3" or "yogasutra/1.2": the same key as its page, so a passage, its permalink and its citation
 * always agree. Passages are never numbered separately. A stored passage carries the version label it was chosen from.
 *
 * Server-side: the content is read from the same page models the reader uses, so the Sanskrit, the translation and
 * the citation are exactly what a reader sees, and nothing is made up here.
 */
import { isValidElement, type ReactNode } from "react";
import { LIVE_SLUGS, pageKeys } from "./keys";
import { getPage, metaOf } from "../components/reader/models";

export interface PassageRef { slug: string; key: string }
export const passageId = (r: PassageRef) => `${r.slug}/${r.key}`;

const isUnitKey = (key: string) => !key.startsWith("front/") && !key.startsWith("back/");

/** Whether this text and key name a passage of a live text. */
export const isPassage = (slug: string, key: string): boolean => (LIVE_SLUGS as string[]).includes(slug) && isUnitKey(key) && pageKeys(slug).includes(key);

/** "abhinavabharati/9.3" → its parts, or null when it names no passage. The text slug never contains "/", the key may not either. */
export function parsePassageId(id: unknown): PassageRef | null {
  if (typeof id !== "string") return null;
  const at = id.indexOf("/");
  if (at < 1) return null;
  const ref = { slug: id.slice(0, at), key: id.slice(at + 1) };
  return isPassage(ref.slug, ref.key) ? ref : null;
}

/** Every passage of every live text, in shelf order and then reading order. */
export function allPassages(): PassageRef[] {
  return (LIVE_SLUGS as string[]).flatMap((slug) => pageKeys(slug).filter(isUnitKey).map((key) => ({ slug, key })));
}

/** The version label of a text now ("v0.1"). */
export const currentVersion = (slug: string): string | null => metaOf(slug)?.version ?? null;

/** Of the texts a document cites ({slug: version}), those that have a newer version now. */
export const staleTexts = (cited: Record<string, string>): string[] => Object.entries(cited).filter(([slug, v]) => currentVersion(slug) !== null && currentVersion(slug) !== v).map(([slug]) => slug);

/** The text of a React node, depth first. Function components are called (the translation nodes are plain elements and small components). */
function textOf(n: ReactNode): string {
  if (n == null || typeof n === "boolean") return "";
  if (typeof n === "string" || typeof n === "number") return String(n);
  if (Array.isArray(n)) return n.map(textOf).join("");
  if (isValidElement(n)) {
    const el = n as { type: unknown; props: { children?: ReactNode } };
    if (typeof el.type === "function") {
      try { return textOf((el.type as (p: unknown) => ReactNode)(el.props)); } catch { return textOf(el.props.children); }
    }
    return textOf(el.props.children);
  }
  return "";
}
/** React nodes as plain paragraphs: one string for each top-level node, in order. */
export function nodesToParagraphs(nodes: ReactNode[] | null | undefined): string[] {
  if (!nodes) return [];
  return nodes.map((n) => textOf(n).replace(/\s+/g, " ").trim()).filter(Boolean);
}

export interface Passage {
  id: string;
  slug: string;
  key: string;
  textTitle: string;
  /** "Sūtra 1.2", "KT 1.2–9", "Section 9.3": the reference line. */
  label: string;
  version: string;
  url: string;
  devanagari: string[];
  iast: string[];
  /** The Visarga translation, one string per paragraph; empty when the text has none yet (never machine-translated). */
  translation: string[];
  hasTranslation: boolean;
  notes: string[];
  /** The commentary's English, one string per paragraph. */
  commentary: string[];
  /** The Devanāgarī is the editors' transcription and has not been proofed. */
  unproofed: boolean;
  citation: string;
  bibtex: string;
}

export function loadPassage(slug: string, key: string): Passage | null {
  if (!isPassage(slug, key)) return null;
  const page = getPage(slug, key);
  if (!page || page.kind !== "segment") return null;
  const translation = nodesToParagraphs(page.translation);
  return {
    id: passageId({ slug, key }), slug, key, textTitle: page.meta.title, label: page.referenceLabel, version: page.meta.version, url: page.permalink,
    devanagari: page.source.devanagari, iast: page.source.iast, translation, hasTranslation: translation.length > 0,
    notes: page.notes.map((n) => n.text), commentary: nodesToParagraphs(page.commentary.english), unproofed: page.source.unproofed,
    citation: page.citation, bibtex: page.bibtex,
  };
}
