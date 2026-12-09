import { withSql } from "./finder";

export const SQL_DONE = "select module from school_progress where user_id = $1 and course = $2 order by module";
export const SQL_MARK = "insert into school_progress (user_id, course, module) values ($1, $2, $3) on conflict do nothing";
export const SQL_UNMARK = "delete from school_progress where user_id = $1 and course = $2 and module = $3";

export async function doneModules(user: string, course: string): Promise<number[]> {
  if (!process.env.DATABASE_URL) return [];
  try { return ((await withSql((sql) => sql.unsafe(SQL_DONE, [user, course] as never))) as unknown as { module: number }[]).map((r) => r.module); } catch { return []; }
}
export async function setDone(user: string, course: string, module: number, done: boolean): Promise<void> {
  await withSql((sql) => sql.unsafe(done ? SQL_MARK : SQL_UNMARK, [user, course, module] as never));
}
