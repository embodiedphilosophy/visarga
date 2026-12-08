/** The shelf by progress: what is complete, newest first, and what is still to do, in the order it will be taken up. */
import { ADDED, DOOR_LABEL, PUBLISHED, allTexts, collections, sections, statusOf, textBySlug, type TextRow } from "./corpus";
import type { ShelfCategory, ShelfRow } from "../components/ShelfBrowser";
import { listPublished } from "./drafts";

export interface LiveItem { t: TextRow; version: string; date: string; kind: "Translation" | "Sanskrit only"; fromUpload: boolean }

/** Completed texts, newest first: those published from an upload on the Desk, then the built ones. */
export async function liveItems(): Promise<LiveItem[]> {
  const out: LiveItem[] = [];
  for (const u of await listPublished()) {
    const t = textBySlug(u.text_slug);
    if (t && !PUBLISHED[t.slug]) out.push({ t, version: u.version, date: new Date(u.published_at).toISOString().slice(0, 10), kind: "Translation", fromUpload: true });
  }
  for (const a of ADDED) {
    const t = textBySlug(a.slug);
    if (t) out.push({ t, version: PUBLISHED[a.slug], date: a.date, kind: a.kind, fromUpload: false });
  }
  return out;
}

export interface TodoGroup { label: string; blurb: string; texts: TextRow[] }

const ORDER: { match: (t: TextRow) => boolean; label: string; blurb: string }[] = [
  { match: (t) => t.tier === "in_progress", label: "In translation", blurb: "Being translated now." },
  { match: (t) => t.tier === "launch", label: "Next", blurb: "The next texts to be added." },
  { match: (t) => t.tier === "P1" && t.wave === 1, label: "Wave 1", blurb: "Planned for the first wave of releases." },
  { match: (t) => t.tier === "P1" && t.wave === 2, label: "Wave 2", blurb: "Planned for the second wave." },
  { match: (t) => t.tier === "P1" && t.wave === 3, label: "Wave 3", blurb: "Planned for the third wave." },
  { match: (t) => t.tier === "P1", label: "Planned", blurb: "Planned, with no wave set yet." },
  { match: (t) => t.tier === "P2" || t.tier === "P3", label: "Later", blurb: "On the list for later." },
  { match: () => true, label: "Not yet scheduled", blurb: "On the shelf, with no plan set." },
];

/** Everything that is not complete, grouped by how soon it is planned. */
export async function todoGroups(): Promise<TodoGroup[]> {
  const live = new Set((await liveItems()).map((x) => x.t.slug));
  const groups = ORDER.map((o) => ({ label: o.label, blurb: o.blurb, texts: [] as TextRow[] }));
  for (const t of allTexts()) {
    if (live.has(t.slug)) continue;
    groups[ORDER.findIndex((o) => o.match(t))].texts.push(t);
  }
  for (const g of groups) g.texts.sort((a, b) => a.collectionNumber - b.collectionNumber || a.sort - b.sort);
  return groups.filter((g) => g.texts.length > 0);
}

export const collectionName = (n: number) => collections().find((c) => c.number === n)?.short ?? "";
export { statusOf };

// ---- Rows for the filterable shelf (components/ShelfBrowser) -------------------------------------

/** Categories (collections) and the schools (sections) inside each, for the shelf filters. */
export function shelfCategories(): ShelfCategory[] {
  return collections().map((c) => ({
    number: c.number, slug: c.slug, short: c.short,
    schools: sections(c.number).map((s) => ({ key: `${c.number}/${s.slug}`, title: s.title })),
  }));
}

/** One text as a plain row for the browser. */
export function shelfRow(t: TextRow, extra: { group: string; groupBlurb: string; order: number; tags: ShelfRow["tags"]; note?: string | null }): ShelfRow {
  const c = collections().find((x) => x.number === t.collectionNumber);
  const s = sections(t.collectionNumber).find((x) => x.slug === t.sectionSlug);
  return {
    slug: t.slug, titleIast: t.titleIast, englishTitle: t.englishTitle, author: t.author, dateText: t.dateText,
    collectionNumber: t.collectionNumber, collectionSlug: c?.slug ?? "", collectionShort: c?.short ?? "",
    sectionKey: `${t.collectionNumber}/${t.sectionSlug}`, sectionTitle: s?.title ?? "",
    group: extra.group, groupBlurb: extra.groupBlurb, order: extra.order, tags: extra.tags, note: extra.note ?? null,
  };
}

/** Everything still to do, as rows, in the order of work. */
export async function todoRows(): Promise<ShelfRow[]> {
  const out: ShelfRow[] = [];
  for (const g of await todoGroups()) {
    for (const t of g.texts) {
      const st = statusOf(t);
      const tags = [...(st ? [{ label: st.label, tone: st.tone }] : []), ...(t.doorLevel ? [{ label: DOOR_LABEL[t.doorLevel], tone: "door" }] : [])];
      out.push(shelfRow(t, { group: g.label, groupBlurb: g.blurb, order: out.length, tags }));
    }
  }
  return out;
}

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/** Everything complete, as rows, newest first. */
export async function completedRows(): Promise<ShelfRow[]> {
  return (await liveItems()).map(({ t, version, date, kind }, i) =>
    shelfRow(t, {
      group: "Newest first", groupBlurb: "", order: i,
      tags: [{ label: kind === "Translation" ? `Live · ${version}` : "Sanskrit only", tone: "open" }],
      note: `Added ${fmtDate(date)}`,
    }));
}
