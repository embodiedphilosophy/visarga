/**
 * "Save my place": where a signed-in reader left off in each text. Stored by Neon Auth user id.
 * Nothing is stored for anyone who is not signed in.
 */
import { pageKeys, LIVE_SLUGS } from "./keys";

export const UPSERT_PLACE =
  "insert into reading_progress (user_id, text_slug, page_key, updated_at) values ($1, $2, $3, now()) " +
  "on conflict (user_id, text_slug) do update set page_key = excluded.page_key, updated_at = now()";
export const SELECT_PLACES = "select text_slug, page_key, updated_at from reading_progress where user_id = $1 order by updated_at desc";

/** A place is real only if the text is live and the page exists. */
export const validPlace = (slug: unknown, key: unknown): slug is string =>
  typeof slug === "string" && typeof key === "string" && (LIVE_SLUGS as string[]).includes(slug) && pageKeys(slug).includes(key);

async function withSql<T>(fn: (sql: import("postgres").Sql) => Promise<T>): Promise<T> {
  const postgres = (await import("postgres")).default;
  const sql = postgres(process.env.DATABASE_URL!, { max: 1, prepare: false });
  try {
    return await fn(sql);
  } finally {
    await sql.end({ timeout: 2 });
  }
}

export async function savePlace(userId: string, slug: string, key: string): Promise<void> {
  await withSql((sql) => sql.unsafe(UPSERT_PLACE, [userId, slug, key]));
}

export interface Place { slug: string; key: string; at: Date }
export async function placesFor(userId: string): Promise<Place[]> {
  if (!process.env.DATABASE_URL) return [];
  try {
    const rows = await withSql((sql) => sql.unsafe(SELECT_PLACES, [userId]));
    return (rows as unknown as { text_slug: string; page_key: string; updated_at: Date }[])
      .filter((r) => validPlace(r.text_slug, r.page_key))
      .map((r) => ({ slug: r.text_slug, key: r.page_key, at: r.updated_at }));
  } catch {
    return [];
  }
}
