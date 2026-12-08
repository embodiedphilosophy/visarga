/**
 * The Manuscript Finder (Visarga Editions, Phase 1): find a work by any spelling, list its witnesses, show one.
 * Everything is read on request from the catalogue; no per-work or per-witness page is built ahead of time.
 * Without DATABASE_URL every call answers as an empty catalogue.
 */
import { queryForms } from "../fold";
import type { Leaf } from "./iiif";

export type Tier = "open" | "images_on_request" | "restricted" | "closed";

export interface WorkRow { id: number; panditId: string; title: string; commentaryOn: string | null; author: string | null; genre: string | null; witnesses: number; repositories: number; images: number; sample: boolean }
export interface WitnessRow {
  id: number; workId: number; repository: string; repositorySlug: string; shelfmark: string; script: string | null; material: string | null;
  dateText: string | null; folios: number | null; images: boolean; tier: Tier; sample: boolean;
}
export interface WitnessRecord extends WitnessRow {
  work: { id: number; panditId: string; title: string };
  repositoryUrl: string | null; repositoryPlace: string | null; size: string | null; manifestUrl: string | null; leaves: Leaf[] | null; rights: string | null; provenanceNote: string | null;
  sources: { catalogue: string; page: string | null; url: string | null }[];
}
export interface Counts { works: number; witnesses: number; repositories: number; images: number }
export interface Filters { script?: string; material?: string; images?: boolean; repository?: string; from?: number; to?: number }

export async function withSql<T>(fn: (sql: import("postgres").Sql) => Promise<T>): Promise<T> {
  const postgres = (await import("postgres")).default;
  const sql = postgres(process.env.DATABASE_URL!, { max: 1, prepare: false });
  try {
    return await fn(sql);
  } finally {
    await sql.end({ timeout: 2 });
  }
}

/** Matching is on folded spellings: a work matches when the query is the whole of, or a part of, one of its titles. */
const WORK_SELECT =
  "select w.id, w.pandit_id, w.title, w.commentary_on, w.author, w.genre, w.sample, " +
  "(select count(*)::int from ed_witnesses x where x.work_id = w.id) as witnesses, " +
  "(select count(distinct x.repository_id)::int from ed_witnesses x where x.work_id = w.id) as repositories, " +
  "(select count(*)::int from ed_witnesses x where x.work_id = w.id and (x.manifest_url is not null or x.leaves is not null) and x.tier = 'open') as images " +
  "from ed_works w ";
export const SQL_WORKS =
  WORK_SELECT + "where exists (select 1 from ed_work_titles t where t.work_id = w.id and exists (select 1 from unnest($1::text[]) q where t.folded like '%' || q || '%')) " +
  "or exists (select 1 from unnest($1::text[]) q where lower(w.pandit_id) = q) " +
  "order by witnesses desc, w.title limit 20";
export const SQL_WORK = WORK_SELECT + "where w.id = $1";

type Raw = Record<string, unknown>;
const toWork = (r: Raw): WorkRow => ({ id: r.id as number, panditId: r.pandit_id as string, title: r.title as string, commentaryOn: r.commentary_on as string | null, author: r.author as string | null, genre: r.genre as string | null, witnesses: r.witnesses as number, repositories: r.repositories as number, images: r.images as number, sample: r.sample as boolean });

export async function findWorks(q: string): Promise<WorkRow[]> {
  const forms = queryForms(q);
  if (!forms.length || !process.env.DATABASE_URL) return [];
  try {
    const rows = (await withSql((sql) => sql.unsafe(SQL_WORKS, [forms as unknown as string]))) as unknown as Raw[];
    return rows.map(toWork);
  } catch { return []; }
}

export const SQL_COUNTS =
  "select (select count(*)::int from ed_works) as works, (select count(*)::int from ed_witnesses) as witnesses, " +
  "(select count(*)::int from ed_repositories) as repositories, " +
  "(select count(*)::int from ed_witnesses where (manifest_url is not null or leaves is not null) and tier = 'open') as images";

export async function counts(): Promise<Counts | null> {
  if (!process.env.DATABASE_URL) return null;
  try {
    const [r] = (await withSql((sql) => sql.unsafe(SQL_COUNTS))) as unknown as Raw[];
    return { works: r.works as number, witnesses: r.witnesses as number, repositories: r.repositories as number, images: r.images as number };
  } catch { return null; }
}

const WITNESS_COLS =
  "x.id, x.work_id, x.shelfmark, x.script, x.material, x.date_text, x.folios, x.tier, x.sample, ((x.manifest_url is not null or x.leaves is not null) and x.tier = 'open') as images, r.name as repository, r.slug as repository_slug";

/** Witnesses of a work, filtered. Parameters: $1 work id, $2 script, $3 material, $4 images only, $5 repository slug, $6 from year, $7 to year. */
export const SQL_WITNESSES =
  `select ${WITNESS_COLS} from ed_witnesses x join ed_repositories r on r.id = x.repository_id where x.work_id = $1 ` +
  "and ($2::text is null or x.script = $2) and ($3::text is null or x.material = $3) " +
  "and (not $4::boolean or ((x.manifest_url is not null or x.leaves is not null) and x.tier = 'open')) and ($5::text is null or r.slug = $5) " +
  "and ($6::int is null or x.date_to is null or x.date_to >= $6) and ($7::int is null or x.date_from is null or x.date_from <= $7) " +
  "order by r.name, x.shelfmark";

const toWitness = (r: Raw): WitnessRow => ({ id: r.id as number, workId: r.work_id as number, repository: r.repository as string, repositorySlug: r.repository_slug as string, shelfmark: r.shelfmark as string, script: r.script as string | null, material: r.material as string | null, dateText: r.date_text as string | null, folios: r.folios as number | null, images: r.images as boolean, tier: r.tier as Tier, sample: r.sample as boolean });

export async function witnessesOf(workId: number, f: Filters = {}): Promise<WitnessRow[]> {
  if (!process.env.DATABASE_URL) return [];
  try {
    const rows = (await withSql((sql) => sql.unsafe(SQL_WITNESSES, [workId, f.script ?? null, f.material ?? null, !!f.images, f.repository ?? null, f.from ?? null, f.to ?? null] as never))) as unknown as Raw[];
    return rows.map(toWitness);
  } catch { return []; }
}

/** The values to offer as filters for a work, with how many witnesses each has. */
export const SQL_FACETS =
  "select 'script' as facet, script as value, null as label, count(*)::int as n from ed_witnesses where work_id = $1 and script is not null group by script " +
  "union all select 'material', material, null, count(*)::int from ed_witnesses where work_id = $1 and material is not null group by material " +
  "union all select 'repository', r.slug, r.name, count(*)::int from ed_witnesses x join ed_repositories r on r.id = x.repository_id where x.work_id = $1 group by r.slug, r.name " +
  "order by 1, 4 desc, 2";
export type Facets = Record<"script" | "material" | "repository", { value: string; label: string; n: number }[]>;

export async function facetsOf(workId: number): Promise<Facets> {
  const out: Facets = { script: [], material: [], repository: [] };
  if (!process.env.DATABASE_URL) return out;
  try {
    const rows = (await withSql((sql) => sql.unsafe(SQL_FACETS, [workId]))) as unknown as { facet: keyof Facets; value: string; label: string | null; n: number }[];
    for (const r of rows) out[r.facet].push({ value: r.value, label: r.label ?? r.value, n: r.n });
  } catch { /* empty */ }
  return out;
}

export const SQL_RELATED = WORK_SELECT.replace("from ed_works w ", "from ed_work_relations l join ed_works w on w.id = l.related_id ") + "where l.work_id = $1 order by w.title";

export async function relatedWorks(workId: number): Promise<WorkRow[]> {
  if (!process.env.DATABASE_URL) return [];
  try { return ((await withSql((sql) => sql.unsafe(SQL_RELATED, [workId]))) as unknown as Raw[]).map(toWork); } catch { return []; }
}

export async function workById(id: number): Promise<WorkRow | null> {
  if (!process.env.DATABASE_URL) return null;
  try {
    const rows = (await withSql((sql) => sql.unsafe(SQL_WORK, [id]))) as unknown as Raw[];
    return rows[0] ? toWork(rows[0]) : null;
  } catch { return null; }
}

export async function witnessRecord(id: number): Promise<WitnessRecord | null> {
  if (!process.env.DATABASE_URL) return null;
  try {
    const rows = (await withSql((sql) => sql.unsafe(
      `select ${WITNESS_COLS}, x.size, x.manifest_url, x.leaves, x.rights, x.provenance_note, r.url as repository_url, r.place as repository_place, w.pandit_id, w.title as work_title ` +
      "from ed_witnesses x join ed_repositories r on r.id = x.repository_id join ed_works w on w.id = x.work_id where x.id = $1", [id]))) as unknown as Raw[];
    const r = rows[0];
    if (!r) return null;
    const sources = (await withSql((sql) => sql.unsafe("select catalogue, page, url from ed_witness_sources where witness_id = $1 order by id", [id]))) as unknown as { catalogue: string; page: string | null; url: string | null }[];
    return { ...toWitness(r), work: { id: r.work_id as number, panditId: r.pandit_id as string, title: r.work_title as string }, repositoryUrl: r.repository_url as string | null, repositoryPlace: r.repository_place as string | null, size: r.size as string | null, manifestUrl: r.manifest_url as string | null, leaves: (r.leaves as Leaf[] | null) ?? null, rights: r.rights as string | null, provenanceNote: r.provenance_note as string | null, sources: [...sources] };
  } catch { return null; }
}

/** A manifest is only ever shown for a witness whose library lets the images be seen. */
export const showsImages = (w: { manifestUrl: string | null; leaves?: unknown[] | null; tier: Tier }) => (!!w.manifestUrl || !!w.leaves?.length) && w.tier === "open";
