/**
 * Make an anthology (members): find passages by word, choose and arrange them, and make a document.
 * An anthology stores the passage keys and the version of each text, so a document made from it cites the
 * version that was read. Nothing here is machine-translated: a passage without a Visarga translation says so.
 */
import { loadPassage, isPassage, staleTexts, type Passage } from "./passages";
import { search, type Result } from "./search";
import { withSql } from "./sql";

export interface AnthologyOptions { devanagari: boolean; iast: boolean; translation: boolean; notes: boolean; citeVersions: boolean; bibtex: boolean }
export const DEFAULT_OPTIONS: AnthologyOptions = { devanagari: true, iast: true, translation: true, notes: true, citeVersions: true, bibtex: false };
export interface Item { id: number; textSlug: string; pageKey: string; version: string; ordinal: number; heading: string | null; note: string | null }
export interface Anthology { id: number; title: string; intro: string; query: string; mode: string; options: AnthologyOptions; items: Item[]; updatedAt: Date }

/** Passages that contain every word of the query (the members' word search), as units a document can quote. */
export function findPassages(raw: string, limit = 60): { total: number; results: Result[] } {
  const r = search(raw, { includeMembers: false, limit: limit * 3 });
  const results = r.results.filter((x) => isPassage(x.slug, x.key)).slice(0, limit);
  return { total: results.length, results };
}

/* ── Storage (all of it scoped to the owner) ──────────────────────── */

export const SQL_LIST = "select i.* from anthology_items i join anthologies a on a.id = i.anthology_id where a.id = $1 and a.owner_id = $2 and a.deleted_at is null order by i.ordinal, i.id";
type Raw = Record<string, unknown>;
const toItem = (r: Raw): Item => ({ id: r.id as number, textSlug: r.text_slug as string, pageKey: r.page_key as string, version: r.version as string, ordinal: r.ordinal as number, heading: r.heading as string | null, note: r.note as string | null });

export async function createAnthology(owner: string, title: string, query: string): Promise<number> {
  const [r] = (await withSql((sql) => sql.unsafe("insert into anthologies (owner_id, title, query, options) values ($1, $2, $3, $4) returning id", [owner, title.slice(0, 200) || "Untitled anthology", query.slice(0, 300), JSON.stringify(DEFAULT_OPTIONS)] as never))) as unknown as { id: number }[];
  return r.id;
}

export async function getAnthology(id: number, owner: string): Promise<Anthology | null> {
  if (!process.env.DATABASE_URL) return null;
  const rows = (await withSql((sql) => sql.unsafe("select * from anthologies where id = $1 and owner_id = $2 and deleted_at is null", [id, owner]))) as unknown as Raw[];
  const a = rows[0];
  if (!a) return null;
  const items = ((await withSql((sql) => sql.unsafe(SQL_LIST, [id, owner]))) as unknown as Raw[]).map(toItem);
  return { id, title: a.title as string, intro: a.intro as string, query: a.query as string, mode: a.mode as string, options: { ...DEFAULT_OPTIONS, ...(a.options as object) }, items, updatedAt: a.updated_at as Date };
}

/** Adds a passage at the end; adding it twice does nothing. The version recorded is the text's version now. */
export const SQL_ADD =
  "insert into anthology_items (anthology_id, text_slug, page_key, version, ordinal) select a.id, $3, $4, $5, coalesce((select max(ordinal) + 1 from anthology_items where anthology_id = a.id), 0) " +
  "from anthologies a where a.id = $1 and a.owner_id = $2 and a.deleted_at is null and not exists (select 1 from anthology_items i where i.anthology_id = a.id and i.text_slug = $3 and i.page_key = $4)";
export async function addItem(id: number, owner: string, slug: string, key: string) {
  const p = loadPassage(slug, key);
  if (!p) return;
  await withSql((sql) => sql.unsafe(SQL_ADD, [id, owner, slug, key, p.version] as never));
  await touch(id, owner);
}
export const SQL_REMOVE = "delete from anthology_items where id = $1 and anthology_id in (select id from anthologies where id = $2 and owner_id = $3)";
export async function removeItem(id: number, itemId: number, owner: string) { await withSql((sql) => sql.unsafe(SQL_REMOVE, [itemId, id, owner] as never)); await touch(id, owner); }
export const SQL_NOTE = "update anthology_items set note = $1, heading = $2 where id = $3 and anthology_id in (select id from anthologies where id = $4 and owner_id = $5)";
export async function setNote(id: number, itemId: number, owner: string, note: string, heading: string) { await withSql((sql) => sql.unsafe(SQL_NOTE, [note.slice(0, 2000) || null, heading.slice(0, 200) || null, itemId, id, owner] as never)); await touch(id, owner); }
export async function setMeta(id: number, owner: string, title: string, intro: string, options: AnthologyOptions) {
  await withSql((sql) => sql.unsafe("update anthologies set title = $1, intro = $2, options = $3, updated_at = now() where id = $4 and owner_id = $5", [title.slice(0, 200) || "Untitled anthology", intro.slice(0, 4000), JSON.stringify(options), id, owner] as never));
}
/** Moves an item up or down among the others by swapping order numbers. */
export const SQL_MOVE = "with me as (select i.id, i.ordinal, i.anthology_id from anthology_items i join anthologies a on a.id = i.anthology_id where i.id = $1 and a.id = $2 and a.owner_id = $3), " +
  "other as (select o.id, o.ordinal from anthology_items o, me where o.anthology_id = me.anthology_id and ((($4::int) < 0 and o.ordinal < me.ordinal) or (($4::int) > 0 and o.ordinal > me.ordinal)) order by case when ($4::int) < 0 then -o.ordinal else o.ordinal end limit 1), " +
  "a as (update anthology_items set ordinal = (select ordinal from other) where id = (select id from me) and exists (select 1 from other) returning 1) " +
  "update anthology_items set ordinal = (select ordinal from me) where id = (select id from other) and exists (select 1 from a)";
export async function moveItem(id: number, itemId: number, owner: string, dir: -1 | 1) { await withSql((sql) => sql.unsafe(SQL_MOVE, [itemId, id, owner, dir] as never)); await touch(id, owner); }
async function touch(id: number, owner: string) { await withSql((sql) => sql.unsafe("update anthologies set updated_at = now() where id = $1 and owner_id = $2", [id, owner] as never)); }

export const SQL_MINE = "select a.id, a.title, a.updated_at, (select count(*)::int from anthology_items i where i.anthology_id = a.id) as n from anthologies a where a.owner_id = $1 and a.deleted_at is null order by a.updated_at desc limit 50";
export async function myAnthologies(owner: string): Promise<{ id: number; title: string; n: number; updatedAt: Date }[]> {
  if (!process.env.DATABASE_URL) return [];
  try { return ((await withSql((sql) => sql.unsafe(SQL_MINE, [owner]))) as unknown as Raw[]).map((r) => ({ id: r.id as number, title: r.title as string, n: r.n as number, updatedAt: r.updated_at as Date })); } catch { return []; }
}

/* ── The document ─────────────────────────────────────────────────── */

const FOOT = "Passages were found by word search and chosen by the reader; none was machine-translated.";
const quote = (s: string) => s.split("\n").map((l) => `> ${l}`).join("\n");

/** The anthology as Markdown: title, introduction, passages under their texts, then sources and versions. */
export function renderMarkdown(a: Pick<Anthology, "title" | "intro" | "query" | "options">, items: Item[], load: (slug: string, key: string) => Passage | null = loadPassage, today = new Date()): string {
  const o = a.options;
  const got = items.map((i) => ({ i, p: load(i.textSlug, i.pageKey) })).filter((x): x is { i: Item; p: Passage } => !!x.p);
  const out: string[] = [`*VISARGA · AN ANTHOLOGY OF PASSAGES*`, "", `# ${a.title}`, ""];
  if (a.intro.trim()) out.push(a.intro.trim(), "");
  out.push(`*${a.query ? `Search: “${a.query}”. ` : ""}${got.length} passage${got.length === 1 ? "" : "s"} chosen.*`, "");
  let last = "";
  for (const { i, p } of got) {
    if (p.slug !== last) { out.push(`## ${i.heading?.trim() || p.textTitle}`, ""); last = p.slug; }
    else if (i.heading?.trim()) out.push(`### ${i.heading.trim()}`, "");
    out.push(`**${p.textTitle.toUpperCase()} · ${p.label.toUpperCase()}**`, "");
    if (o.devanagari && p.devanagari.length) out.push(p.devanagari.join("\n\n"), "");
    if (o.iast && p.iast.length) out.push(p.iast.map((l) => `*${l}*`).join("\n\n"), "");
    if (o.translation) out.push(p.hasTranslation ? p.translation.join("\n\n") : "*A Visarga translation is in preparation.*", "");
    if (o.notes && p.notes.length) out.push(...p.notes.map((n) => `- ${n}`), "");
    if (i.note?.trim()) out.push(quote(i.note.trim()), "");
    out.push(`${p.citation}${o.citeVersions ? ` (${p.version})` : ""} <${p.url}>`, "");
  }
  const texts = [...new Map(got.map(({ p }) => [p.slug, p])).values()];
  out.push("## Sources, versions and licences", "", "| Text | Version |", "|---|---|", ...texts.map((p) => `| ${p.textTitle} | ${p.version} |`), "");
  out.push("Some Sanskrit here is licensed for non-commercial use only and is not cleared for anything sold. Translations are licensed CC BY-SA 4.0. Devanāgarī marked unproofed is the editors' transcription and has not been proofed.", "", FOOT, "");
  if (got.some(({ p }) => p.unproofed)) out.push("*Some Devanāgarī here is unproofed.*", "");
  if (o.bibtex) out.push("## BibTeX", "", "```bibtex", ...texts.map((p) => p.bibtex), "```", "");
  out.push(`---`, `${a.title} · compiled on Visarga, ${today.toISOString().slice(0, 10)}`, "");
  return out.join("\n");
}

/** The texts an anthology cites that have a newer version now. */
export const staleIn = (items: Item[]) => staleTexts(Object.fromEntries(items.map((i) => [i.textSlug, i.version])));
