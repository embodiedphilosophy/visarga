"use server";
import { redirect } from "next/navigation";
import { canAccess, currentViewer } from "../../../lib/access";
import { createBibliography, SQL_ADD_ENTRY, getBibliography } from "../../../lib/bibliography";
import { createResearch, DEFAULT_FILTERS, draftFor, MONTHLY_ALLOWANCE, monthlyUse, type Filters } from "../../../lib/research";
import { withSql } from "../../../lib/sql";

async function member() {
  const v = await currentViewer();
  if (!v || !canAccess(v, "study:tools") || !process.env.DATABASE_URL) throw new Error("Members only.");
  return v;
}
const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const num = (f: FormData, k: string) => { const n = Number(f.get(k)); if (!Number.isInteger(n) || n <= 0) throw new Error("Bad request."); return n; };

export async function runResearch(form: FormData) {
  const v = await member();
  const theme = text(form, "theme").slice(0, 200);
  if (!theme) redirect("/study/research");
  const langs = ["en", "fr", "de", "it"].filter((l) => form.get(`lang-${l}`) === "on");
  const from = Number(text(form, "from"));
  const f: Filters = { ...DEFAULT_FILTERS, languages: langs.length ? langs : DEFAULT_FILTERS.languages, from: Number.isInteger(from) && from > 1000 && from < 2100 ? from : undefined };
  const used = await monthlyUse(v.id);
  const d = await draftFor(theme, f, fetch, used < MONTHLY_ALLOWANCE);
  if (!d) redirect(`/study/research?limit=1`);
  let id: number;
  try { id = await createResearch(v.id, theme, f, d.snap, d.queryId, d.fresh); } catch { redirect(`/study/research?failed=1`); }
  redirect(`/study/research/${id}`);
}

/** Saves which entries are ticked. */
export async function saveSelection(form: FormData) {
  const v = await member();
  const id = num(form, "id");
  const ids = form.getAll("all").map(Number).filter((n) => Number.isInteger(n) && n > 0);
  const on = new Set(form.getAll("on").map(Number));
  await withSql(async (sql) => {
    for (const e of ids) await sql.unsafe("update bibliography_entries set included = $1 where id = $2 and bibliography_id in (select id from bibliographies where id = $3 and owner_id = $4)", [on.has(e), e, id, v.id] as never);
  });
  redirect(`/study/research/${id}`);
}

/** Copies the ticked entries into a new annotated bibliography. */
export async function turnIntoAnnotated(form: FormData) {
  const v = await member();
  const id = num(form, "id");
  const b = await getBibliography(id, v.id, "research");
  if (!b) throw new Error("Not found.");
  const newId = await createBibliography(v.id, b.title);
  let n = 0;
  await withSql(async (sql) => {
    for (const e of b.entries.filter((x) => x.included && x.sourceId)) await sql.unsafe(SQL_ADD_ENTRY, [newId, v.id, e.sourceId, JSON.stringify(e.linked), e.matchedBy === "visarga" ? "visarga" : "verified"] as never).then(() => n++);
  });
  redirect(`/study/bibliographies/${newId}`);
}
