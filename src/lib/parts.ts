import type { Meta, TocGroup } from "../components/reader/types";
import { segmentMarkdownFor } from "./api";

/**
 * Reading pages ("parts"). A text is read a chapter at a time, not a verse at a time: the verses of a
 * part run on down one page, each with its own anchor (#1.23). Every verse key still works as a URL;
 * it sends the reader to the part that holds it.
 *
 * How a text is cut into parts, from its table of contents:
 *  - a group of PACK_BELOW units or more is a part of its own;
 *  - smaller groups next to each other are packed together, up to MAX_UNITS;
 *  - a group of more than MAX_UNITS is split into even pieces of at most MAX_UNITS;
 *  - and no page holds more than about MAX_CHARS of text (measured on the segment's Markdown), so a
 *    text with long commentary gets shorter pages than a bare root text.
 *
 * A part's key is the key of its first unit, so "/t/<slug>/<first verse>" is the part's address.
 *
 * Build budget: only parts and front/back matter are built ahead of time. Never build one page per
 * verse again (see CLAUDE.md and src/lib/build-budget.test.ts).
 */
export const MAX_UNITS = 40;
export const PACK_BELOW = 16;
export const MAX_CHARS = 80_000;
/** The weight given to a unit whose text cannot be measured (texts from uploads, drafts). */
const DEFAULT_CHARS = 2_000;

export interface Part {
  /** The key of its first unit: also its URL. */
  key: string;
  keys: string[];
  /** The divisions it covers, in order (a piece of a split group counts its group once). */
  groups: { id: string; label: string }[];
  /** "Chapter 4 · part 2 of 3", "§3–§5", or the group's label. */
  label: string;
  /** "Kārikās 1.1–1.40" */
  range: string;
  /** 1-based, and how many parts the text has. */
  n: number;
  of: number;
}

const isMatter = (k: string) => k.startsWith("front/") || k.startsWith("back/");

const plural = (unit: string) => (/s$/.test(unit) ? unit : `${unit}s`);

/** Cut a long group into the fewest pieces that keep within both limits, as even in length of text as units allow. */
function split(keys: string[], weight: (k: string) => number, total: number): string[][] {
  const n = Math.max(Math.ceil(keys.length / MAX_UNITS), Math.ceil(total / MAX_CHARS));
  if (n <= 1) return [keys];
  const pieces: string[][] = [];
  let cur: string[] = [];
  let acc = 0;
  let done = 0;
  for (const k of keys) {
    const w = weight(k);
    const left = n - pieces.length;
    const target = (total - done) / left;
    if (cur.length && (cur.length >= MAX_UNITS || (left > 1 && acc + w / 2 > target))) {
      pieces.push(cur);
      done += acc;
      cur = [];
      acc = 0;
    }
    cur.push(k);
    acc += w;
  }
  if (cur.length) pieces.push(cur);
  return pieces;
}

const cache = new WeakMap<Meta, Part[]>();

/** The parts of a text, in reading order. */
export function partsOf(meta: Meta): Part[] {
  const hit = cache.get(meta);
  if (hit) return hit;

  // Units in reading order, each with the group it belongs to (units missing from the contents get a group of their own).
  const units = meta.keys.filter((k) => !isMatter(k));
  const groupOf = new Map<string, TocGroup>();
  for (const g of meta.toc.groups) for (const i of g.items) if (!groupOf.has(i.key)) groupOf.set(i.key, g);
  const runs: { g: { id: string; label: string }; keys: string[] }[] = [];
  for (const k of units) {
    const g = groupOf.get(k);
    const gid = g?.id ?? "_";
    const last = runs[runs.length - 1];
    if (last && last.g.id === gid) last.keys.push(k);
    else runs.push({ g: { id: gid, label: g?.label ?? "" }, keys: [k] });
  }

  // How much text each unit holds. Built texts are measured; others count the same per unit.
  const measured = !meta.draft && !meta.base;
  const weight = (k: string) => (measured ? segmentMarkdownFor(meta.slug, k)?.length : undefined) ?? DEFAULT_CHARS;
  const sum = (ks: string[]) => ks.reduce((a, k) => a + weight(k), 0);

  type Draft = { keys: string[]; chars: number; groups: { id: string; label: string }[]; piece?: [number, number] };
  const drafts: Draft[] = [];
  let open: Draft | null = null;
  for (const r of runs) {
    const chars = sum(r.keys);
    if (r.keys.length >= PACK_BELOW || chars > MAX_CHARS / 2) {
      open = null;
      const pieces = split(r.keys, weight, chars);
      pieces.forEach((keys, i) => drafts.push({ keys, chars: sum(keys), groups: [r.g], piece: pieces.length > 1 ? [i + 1, pieces.length] : undefined }));
      continue;
    }
    if (open && open.keys.length + r.keys.length <= MAX_UNITS && open.chars + chars <= MAX_CHARS) {
      open.keys.push(...r.keys);
      open.chars += chars;
      open.groups.push(r.g);
    } else {
      open = { keys: [...r.keys], chars, groups: [r.g] };
      drafts.push(open);
    }
  }

  const unitWord = (n: number) => (n === 1 ? meta.unit : plural(meta.unit));
  const parts: Part[] = drafts.map((d, i) => {
    const first = d.keys[0];
    const last = d.keys[d.keys.length - 1];
    const named = d.groups.filter((g) => g.label);
    const range = d.keys.length === 1 ? `${meta.unit} ${first}` : `${unitWord(d.keys.length)} ${first}–${last}`;
    let label: string;
    if (!named.length) label = range;
    else if (named.length === 1) label = d.piece ? `${named[0].label} · part ${d.piece[0]} of ${d.piece[1]}` : named[0].label;
    else label = `${named[0].label} — ${named[named.length - 1].label}`;
    return { key: first, keys: d.keys, groups: d.groups, label, range, n: i + 1, of: drafts.length };
  });
  cache.set(meta, parts);
  return parts;
}

/** The part that holds a unit key, or null for front and back matter and unknown keys. */
export function partFor(meta: Meta, key: string): Part | null {
  return partsOf(meta).find((p) => p.keys.includes(key)) ?? null;
}

/** Every page a text has: its front matter, its parts, its back matter. These, and only these, are built. */
export function readingPageKeys(meta: Meta): string[] {
  const matter = meta.keys.filter(isMatter);
  return [...matter.filter((k) => k.startsWith("front/")), ...partsOf(meta).map((p) => p.key), ...matter.filter((k) => k.startsWith("back/"))];
}

/** Where a key is read: the page it is on, and the anchor on that page (null when the key is a page). */
export function locate(meta: Meta, key: string): { page: string; anchor: string | null } | null {
  if (isMatter(key)) return meta.keys.includes(key) ? { page: key, anchor: null } : null;
  const p = partFor(meta, key);
  if (!p) return null;
  return { page: p.key, anchor: p.key === key ? null : key };
}

/** The link to a key: the page, plus "#key" when the key is a verse inside it. */
export function readHref(meta: Meta, key: string): string {
  const base = meta.base ?? `/t/${meta.slug}`;
  const at = locate(meta, key);
  if (!at) return `${base}/${key}`;
  return at.anchor ? `${base}/${at.page}#${at.anchor}` : `${base}/${at.page}`;
}

/** A page's short label: a part's label, or a front/back matter page's title. */
export function pageLabel(meta: Meta, key: string): string {
  return partsOf(meta).find((p) => p.key === key)?.label ?? meta.position(key).replace(/ of \d+$/, "");
}

/** The pages before and after this one, in reading order. */
export function pageNeighbours(meta: Meta, key: string) {
  const ks = readingPageKeys(meta);
  const i = ks.indexOf(key);
  const at = (k: string | undefined) => (k ? { key: k, label: pageLabel(meta, k) } : null);
  return { prev: i < 0 ? null : at(ks[i - 1]), next: i < 0 ? null : at(ks[i + 1]), index: i, count: ks.length };
}
