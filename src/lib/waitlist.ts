/**
 * Waiting lists and the weekly-verse list. Stored in Postgres when DATABASE_URL is set; until then
 * nothing is stored, and the forms say so honestly instead of pretending.
 */
export const LISTS = [
  "founding", "weekly-verse", "editors-table", "reading-rooms", "adopt-a-text",
  "institutions", "print-editions", "teacher-membership",
] as const;
export type ListName = (typeof LISTS)[number] | `text:${string}`;

/** A list name is one of the fixed lists, or "text:<slug>" for the "tell me when it is ready" list of a text. */
export const isListName = (s: string): s is ListName => (LISTS as readonly string[]).includes(s) || /^text:[a-z0-9-]{2,60}$/.test(s);

export const isConfigured = () => !!process.env.DATABASE_URL;

async function withSql<T>(fn: (sql: import("postgres").Sql) => Promise<T>): Promise<T> {
  const postgres = (await import("postgres")).default;
  const sql = postgres(process.env.DATABASE_URL!, { max: 1, prepare: false });
  try {
    return await fn(sql);
  } finally {
    await sql.end({ timeout: 2 });
  }
}

export async function addToList(email: string, list: ListName): Promise<void> {
  await withSql((sql) => sql`insert into waitlist_signups (email, page) values (${email.trim().toLowerCase()}, ${list}) on conflict do nothing`);
}

/** The number on a list, or null when there is no database to ask. Counts only, never names. */
export async function countOnList(list: ListName): Promise<number | null> {
  if (!isConfigured()) return null;
  try {
    const rows = await withSql((sql) => sql`select count(*)::int as n from waitlist_signups where page = ${list}`);
    return (rows[0] as { n: number }).n;
  } catch {
    return null;
  }
}
