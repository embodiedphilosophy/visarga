/** Uploaded manuscripts and the texts published from them. Editors only (see the Desk pages). */
import type { StdText } from "../import/standard";

export interface DraftRow { id: number; text_slug: string; title: string; unit: string; created_by: string; created_at: Date; report: DraftReport }
export interface DraftReport {
  issues: { line: number; message: string }[];
  summary: string;
  parsed: boolean;
  bytes: number;
}
export interface PublishedRow { text_slug: string; title: string; unit: string; version: string; std: StdText; published_by: string; published_at: Date }

async function withSql<T>(fn: (sql: import("postgres").Sql) => Promise<T>): Promise<T> {
  const postgres = (await import("postgres")).default;
  const sql = postgres(process.env.DATABASE_URL!, { max: 1, prepare: false });
  try {
    return await fn(sql);
  } finally {
    await sql.end({ timeout: 2 });
  }
}

export const dbReady = () => !!process.env.DATABASE_URL;

export async function createDraft(d: { slug: string; title: string; unit: string; markdown: string; report: DraftReport; by: string }): Promise<number> {
  const rows = await withSql((sql) =>
    sql`insert into text_drafts (text_slug, title, unit, markdown, report, created_by) values (${d.slug}, ${d.title}, ${d.unit}, ${d.markdown}, ${sql.json(d.report as never)}, ${d.by}) returning id`,
  );
  return (rows[0] as { id: number }).id;
}

export async function listDrafts(): Promise<DraftRow[]> {
  if (!dbReady()) return [];
  try {
    return (await withSql((sql) => sql`select id, text_slug, title, unit, created_by, created_at, report from text_drafts order by id desc limit 100`)) as unknown as DraftRow[];
  } catch {
    return [];
  }
}

export async function getDraft(id: number): Promise<(DraftRow & { markdown: string }) | null> {
  if (!dbReady() || !Number.isInteger(id)) return null;
  try {
    const rows = await withSql((sql) => sql`select id, text_slug, title, unit, created_by, created_at, report, markdown from text_drafts where id = ${id}`);
    return (rows[0] as unknown as DraftRow & { markdown: string }) ?? null;
  } catch {
    return null;
  }
}

export async function deleteDraft(id: number): Promise<void> {
  await withSql((sql) => sql`delete from text_drafts where id = ${id}`);
}

export async function publishDraft(d: { slug: string; title: string; unit: string; version: string; std: StdText; draftId: number; by: string }): Promise<void> {
  await withSql(
    (sql) =>
      sql`insert into published_texts (text_slug, title, unit, version, std, draft_id, published_by) values (${d.slug}, ${d.title}, ${d.unit}, ${d.version}, ${sql.json(d.std as never)}, ${d.draftId}, ${d.by})
        on conflict (text_slug) do update set title = excluded.title, unit = excluded.unit, version = excluded.version, std = excluded.std, draft_id = excluded.draft_id, published_by = excluded.published_by, published_at = now()`,
  );
}

export async function getPublished(slug: string): Promise<PublishedRow | null> {
  if (!dbReady()) return null;
  try {
    const rows = await withSql((sql) => sql`select text_slug, title, unit, version, std, published_by, published_at from published_texts where text_slug = ${slug}`);
    return (rows[0] as unknown as PublishedRow) ?? null;
  } catch {
    return null;
  }
}

export async function listPublished(): Promise<{ text_slug: string; title: string; version: string; published_at: Date }[]> {
  if (!dbReady()) return [];
  try {
    return (await withSql((sql) => sql`select text_slug, title, version, published_at from published_texts order by published_at desc`)) as unknown as { text_slug: string; title: string; version: string; published_at: Date }[];
  } catch {
    return [];
  }
}

export async function unpublish(slug: string): Promise<void> {
  await withSql((sql) => sql`delete from published_texts where text_slug = ${slug}`);
}
