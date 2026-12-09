/** Choosing readings: at each place where the witnesses differ in substance, the person picks the reading for the edition and may note why. Nothing is chosen for them. */
import type { Collation, Column } from "./collate";
import { readingsAt } from "./collate";
import { withSql } from "./finder";

export interface Choice { base: string; position: number; baseWord: string; chosen: string; note: string }
export type LocusState = "open" | "chosen" | "stale";

/** The places that need a decision: more than one reading once orthographic variants are set aside. */
export const needsChoice = (col: Column) => readingsAt(col, true).length > 1;

export function stateOf(col: Column, saved: Choice | undefined): LocusState {
  if (!saved) return "open";
  const options = readingsAt(col, true).map((r) => r.text);
  return (saved.baseWord === (col.base ?? "") && options.includes(saved.chosen)) ? "chosen" : "stale";
}

export function progress(c: Collation, saved: Choice[]): { total: number; chosen: number; stale: number; open: number } {
  const by = new Map(saved.map((s) => [s.position, s]));
  let chosen = 0, stale = 0, open = 0;
  for (const col of c.columns) if (needsChoice(col)) { const st = stateOf(col, by.get(col.index)); if (st === "chosen") chosen++; else if (st === "stale") stale++; else open++; }
  return { total: chosen + stale + open, chosen, stale, open };
}

/** The edited text so far: the chosen reading at decided places, the base word elsewhere. Undecided places are marked so they cannot pass unnoticed. */
export function editedText(c: Collation, saved: Choice[]): { text: string; state: LocusState | "agreed"; index: number }[] {
  const by = new Map(saved.map((s) => [s.position, s]));
  const out: { text: string; state: LocusState | "agreed"; index: number }[] = [];
  for (const col of c.columns) {
    if (!needsChoice(col)) { if (col.base) out.push({ text: col.base, state: "agreed", index: col.index }); continue; }
    const st = stateOf(col, by.get(col.index));
    const chosen = st === "chosen" ? by.get(col.index)!.chosen : null;
    if (chosen !== null) { if (chosen !== "—") out.push({ text: chosen, state: "chosen", index: col.index }); }
    else out.push({ text: col.base ?? "·", state: st, index: col.index });
  }
  return out;
}

export async function loadChoices(projectId: number, owner: string, base: string): Promise<Choice[]> {
  if (!process.env.DATABASE_URL) return [];
  const rows = (await withSql((sql) => sql.unsafe(SQL_CHOICES, [projectId, owner, base] as never))) as unknown as { base: string; position: number; base_word: string; chosen: string; note: string }[];
  return rows.map((r) => ({ base: r.base, position: r.position, baseWord: r.base_word, chosen: r.chosen, note: r.note }));
}
export const SQL_CHOICES = "select r.base, r.position, r.base_word, r.chosen, r.note from ed_readings r join ed_projects p on p.id = r.project_id where r.project_id = $1 and p.owner_id = $2 and r.base = $3 order by r.position";

export const SQL_SAVE_CHOICE =
  "insert into ed_readings (project_id, base, position, base_word, chosen, note) select p.id, $3, $4, $5, $6, $7 from ed_projects p where p.id = $1 and p.owner_id = $2 " +
  "on conflict (project_id, base, position) do update set base_word = excluded.base_word, chosen = excluded.chosen, note = excluded.note";
export async function saveChoice(projectId: number, owner: string, c: Choice): Promise<void> {
  await withSql((sql) => sql.unsafe(SQL_SAVE_CHOICE, [projectId, owner, c.base, c.position, c.baseWord, c.chosen.slice(0, 500), c.note.slice(0, 2000)] as never));
}
