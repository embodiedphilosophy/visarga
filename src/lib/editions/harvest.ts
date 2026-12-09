/** Loading catalogue data from inside the app (the admin page), a slice at a time so no request runs long. */
import { OPENN, isPennSanskrit, parsePennTei, pennCandidates, pennSql } from "./openn";
import { registrySql } from "./registry";
import { withSql } from "./finder";

const UA = { "User-Agent": "Visarga-Editions-Finder (catalogue of Sanskrit manuscripts)" };
async function get(url: string): Promise<string | null> {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: UA });
      if (r.status === 404) return null;
      if (r.ok) return await r.text();
    } catch { /* retry */ }
    await new Promise((ok) => setTimeout(ok, 800 * (i + 1)));
  }
  return null;
}

export async function loadRegistry(): Promise<number> {
  const stmts = registrySql();
  await withSql(async (sql) => { for (const s of stmts) await sql.unsafe(s); });
  return stmts.length;
}

export interface PennProgress { total: number; next: number; added: number; done: boolean }

/** Reads `size` of Penn's candidate records starting at `offset` and adds the Sanskrit ones. */
export async function loadPennBatch(offset: number, size = 200): Promise<PennProgress> {
  const csv = (await get(`${OPENN.replace(/\/0002$/, "")}/0002_contents.csv`)) ?? "";
  const all = pennCandidates(csv.split("\n").map((l) => l.split(",")[1] ?? ""));
  const slice = all.slice(offset, offset + size);
  const recs: NonNullable<ReturnType<typeof parsePennTei>>[] = [];
  let i = 0;
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (i < slice.length) {
      const p = slice[i++];
      const xml = await get(`${OPENN}/${p}/data/${p}_TEI.xml`);
      const r = xml ? parsePennTei(xml, p) : null;
      if (r && isPennSanskrit(r)) recs.push(r);
    }
  }));
  if (recs.length) await withSql(async (sql) => { for (const s of pennSql(recs)) await sql.unsafe(s); });
  const next = offset + slice.length;
  return { total: all.length, next, added: recs.length, done: next >= all.length };
}

/** Merges works that are the same text under decorated titles. Safe to run again. Returns how many works were folded into others. */
export async function mergeWorks(): Promise<number> {
  const { planMerges, mergeSql } = await import("./merge");
  return withSql(async (sql) => {
    const rows = await sql<{ id: number; pandit_id: string | null; titles: string[] }[]>`
      select w.id, w.pandit_id, coalesce(array_agg(t.title) filter (where t.title is not null), array[w.title]) as titles
      from ed_works w left join ed_work_titles t on t.work_id = w.id group by w.id`;
    const plan = planMerges(rows.map((r) => ({ id: r.id, panditId: r.pandit_id, titles: r.titles })));
    for (const m of plan) for (const s of mergeSql(m)) await sql.unsafe(s);
    return plan.reduce((n, m) => n + m.drop.length, 0);
  });
}
