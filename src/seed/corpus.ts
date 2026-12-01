import { readFileSync } from "node:fs";
import { parse } from "csv-parse/sync";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { eq } from "drizzle-orm";
import { collections, collectionSections, people, texts, userRoles } from "../db/schema";

/** Cloth colours of the five collections, from design/tokens.css (HANDOFF §5.3). */
export const CLOTH: Record<number, string> = {
  1: "#2E3F7F", // Pratyabhijñā: indigo
  2: "#9C3B22", // the darśanas: rust
  3: "#1B1A17", // Tantra & Krama: black
  4: "#20302A", // Yoga & Sāṃkhya: green-black
  5: "#A97B2C", // Rasa & Kashmir: ochre
};

const TIERS = ["launch", "in_progress", "P1", "P2", "P3"] as const;
const DOORS = ["open_door", "some_sanskrit", "deep_water"] as const;
const PLACEHOLDER = "[to be confirmed by Jake]";

type Row = Record<string, string>;
const csv = (path: string): Row[] =>
  parse(readFileSync(path, "utf8"), { columns: true, skip_empty_lines: true, trim: false, bom: true });
const blank = (v: string | undefined) => (v === undefined || v.trim() === "" ? null : v.trim());

export interface CorpusData {
  collections: { number: number; slug: string; title: string; description: string; sort: number }[];
  sections: { collectionNumber: number; slug: string; title: string; sort: number }[];
  texts: {
    slug: string; collectionNumber: number; sectionSlug: string; sort: number;
    titleIast: string; devanagariTitle: string; englishTitle: string | null; author: string;
    dateText: string | null; place: string | null; commentaryOn: string | null; kind: string | null;
    approxUnits: string | null; tier: (typeof TIERS)[number] | null; wave: number | null;
    doorLevel: (typeof DOORS)[number] | null; generalEditor: string | null; featured: boolean;
    sourceEdition: string | null; etext: string | null; description: string; verifyNote: string | null;
  }[];
}

export function loadCorpus(dir = "content/corpus"): CorpusData {
  const errors: string[] = [];
  const cols = csv(`${dir}/collections.csv`).map((r) => ({
    number: Number(r.number), slug: r.slug, title: r.title, description: r.description, sort: Number(r.sort),
  }));
  const secs = csv(`${dir}/sections.csv`).map((r) => ({
    collectionNumber: Number(r.collection_number), slug: r.slug, title: r.title, sort: Number(r.sort),
  }));
  const rows = csv(`${dir}/texts.csv`);
  const slugs = new Set<string>();
  const sectionKeys = new Set(secs.map((s) => `${s.collectionNumber}/${s.slug}`));
  const out: CorpusData["texts"] = rows.map((r, i) => {
    const row = i + 2;
    if (slugs.has(r.text_slug)) errors.push(`row ${row}: duplicate slug ${r.text_slug}`);
    slugs.add(r.text_slug);
    if (!sectionKeys.has(`${r.collection_number}/${r.section_slug}`)) {
      errors.push(`row ${row} (${r.text_slug}): unknown section ${r.collection_number}/${r.section_slug}`);
    }
    const tier = blank(r.tier);
    if (tier && !(TIERS as readonly string[]).includes(tier)) errors.push(`row ${row}: bad tier ${tier}`);
    const door = blank(r.door_level);
    if (door && !(DOORS as readonly string[]).includes(door)) errors.push(`row ${row}: bad door_level ${door}`);
    const wave = blank(r.wave);
    if (wave && !/^[1-5]$/.test(wave)) errors.push(`row ${row}: bad wave ${wave}`);
    const feat = r.featured.trim().toUpperCase();
    if (feat !== "TRUE" && feat !== "FALSE") errors.push(`row ${row}: bad featured ${r.featured}`);
    const src = blank(r.source_edition);
    return {
      slug: r.text_slug, collectionNumber: Number(r.collection_number), sectionSlug: r.section_slug,
      sort: Number(r.sort), titleIast: r.title_iast, devanagariTitle: r.devanagari_title,
      englishTitle: blank(r.english_title), author: r.author, dateText: blank(r.date_text),
      place: blank(r.place), commentaryOn: blank(r.commentary_on), kind: blank(r.kind),
      approxUnits: blank(r.approx_units), tier: tier as never, wave: wave ? Number(wave) : null,
      doorLevel: door as never, generalEditor: blank(r.general_editor), featured: feat === "TRUE",
      // The placeholder means "not yet known"; store that as null and let the site say so.
      sourceEdition: src === PLACEHOLDER ? null : src, etext: blank(r.etext),
      description: r.description, verifyNote: blank(r.verify),
    };
  });
  for (const t of out) {
    if (t.commentaryOn && !slugs.has(t.commentaryOn)) errors.push(`${t.slug}: commentary_on ${t.commentaryOn} is not a text`);
  }
  for (const c of cols) if (!CLOTH[c.number]) errors.push(`collection ${c.number}: no cloth colour`);
  if (errors.length) throw new Error(`Corpus data problems:\n${errors.join("\n")}`);
  return { collections: cols, sections: secs, texts: out };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = PgDatabase<PgQueryResultHKT, any>;

/** Insert the corpus. Safe to run on an empty database; refuses to run twice. */
export async function seedCorpus(db: Db, data: CorpusData): Promise<{ texts: number }> {
  const existing = await db.select({ id: collections.id }).from(collections).limit(1);
  if (existing.length) throw new Error("The corpus is already seeded.");

  const colRows = await db
    .insert(collections)
    .values(data.collections.map((c) => ({ ...c, clothColour: CLOTH[c.number] })))
    .returning({ id: collections.id, number: collections.number });
  const colId = new Map(colRows.map((c) => [c.number, c.id]));

  const secRows = await db
    .insert(collectionSections)
    .values(data.sections.map((s) => ({ collectionId: colId.get(s.collectionNumber)!, slug: s.slug, title: s.title, sort: s.sort })))
    .returning({ id: collectionSections.id, slug: collectionSections.slug });
  const secId = new Map(secRows.map((s) => [s.slug, s.id]));

  const editorNames = [...new Set(data.texts.map((t) => t.generalEditor).filter(Boolean))] as string[];
  const editors = new Map<string, number>();
  for (const name of editorNames) {
    const [p] = await db.insert(people).values({ name, creditName: name }).returning({ id: people.id });
    editors.set(name, p.id);
  }

  const inserted = await db
    .insert(texts)
    .values(
      data.texts.map((t) => ({
        slug: t.slug, collectionId: colId.get(t.collectionNumber)!, sectionId: secId.get(t.sectionSlug)!,
        sort: t.sort, titleIast: t.titleIast, devanagariTitle: t.devanagariTitle, englishTitle: t.englishTitle,
        author: t.author, dateText: t.dateText, place: t.place, kind: t.kind, approxUnits: t.approxUnits,
        tier: t.tier, wave: t.wave, doorLevel: t.doorLevel,
        generalEditorId: t.generalEditor ? editors.get(t.generalEditor)! : null,
        featured: t.featured, description: t.description, verifyNote: t.verifyNote,
        sourceEdition: t.sourceEdition, etext: t.etext,
      })),
    )
    .returning({ id: texts.id, slug: texts.slug });
  const textId = new Map(inserted.map((t) => [t.slug, t.id]));

  for (const t of data.texts) {
    if (t.commentaryOn) {
      await db.update(texts).set({ commentaryOnId: textId.get(t.commentaryOn)! }).where(eq(texts.id, textId.get(t.slug)!));
    }
  }
  // The general editor is per text.
  for (const t of data.texts) {
    if (t.generalEditor) {
      await db.insert(userRoles).values({ personId: editors.get(t.generalEditor)!, role: "general_editor", textId: textId.get(t.slug)! });
    }
  }
  return { texts: inserted.length };
}
