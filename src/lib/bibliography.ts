/**
 * Annotated bibliography (members): a list of sources with a note on each. Sources come from the Visarga texts,
 * from BibTeX the member pastes, or are typed by hand and tagged "Entered by you". Citations are made from the
 * record in Chicago, MLA or APA. Nothing is looked up or invented here: a source says only what its record says.
 */
import { LIVE_SLUGS } from "./keys";
import { metaOf } from "../components/reader/models";
import { absolute } from "./site";
import { withSql } from "./sql";

export type Kind = "edition" | "translation" | "study";
export const KIND_LABEL: Record<Kind, string> = { edition: "Edition", translation: "Translation", study: "Study" };
export const KIND_PLURAL: Record<Kind, string> = { edition: "Editions", translation: "Translations", study: "Studies" };
export type Style = "chicago" | "mla" | "apa";
export type Arrangement = "kind" | "author" | "date" | "own";

export interface Src { kind: Kind; /** "Family, Given" */ authors: string[]; title: string; container?: string; volume?: string; pages?: string; year?: string; publisher?: string; place?: string; url?: string; doi?: string; isbn?: string }
export interface BibOptions { showBearsOn: boolean; includeUnannotated: boolean }
export const DEFAULT_BIB_OPTIONS: BibOptions = { showBearsOn: true, includeUnannotated: true };

/* ── Citations ────────────────────────────────────────────────────── */

export interface Seg { t: string; i?: boolean }
const family = (a: string) => a.split(",")[0].trim();
const given = (a: string) => (a.includes(",") ? a.split(",").slice(1).join(",").trim() : "");
const natural = (a: string) => (given(a) ? `${given(a)} ${family(a)}` : family(a));
const initials = (a: string) => given(a).split(/[\s-]+/).filter(Boolean).map((n) => `${n[0].toUpperCase()}.`).join(" ");
const dot = (s: string) => (/[.?!]$/.test(s) ? s : `${s}.`);

function names(authors: string[], style: Style): string {
  if (!authors.length) return "";
  if (style === "apa") {
    const f = authors.map((a) => (initials(a) ? `${family(a)}, ${initials(a)}` : family(a)));
    return f.length === 1 ? f[0] : `${f.slice(0, -1).join(", ")}, & ${f[f.length - 1]}`;
  }
  if (style === "mla" && authors.length > 2) return `${authors[0]}, et al`;
  const rest = authors.slice(1).map(natural);
  if (authors.length === 1) return authors[0];
  return `${authors[0]}, ${rest.length === 1 ? "and " + rest[0] : rest.slice(0, -1).join(", ") + ", and " + rest[rest.length - 1]}`;
}

/** A source as styled text, in pieces so italics survive into Word and Markdown. */
export function cite(s: Src, style: Style): Seg[] {
  const a = names(s.authors, style);
  const article = !!s.container;
  const link = s.doi ? `https://doi.org/${s.doi}` : s.url;
  const out: Seg[] = [];
  const push = (t: string, i = false) => { if (t) out.push({ t, i }); };
  if (style === "apa") {
    if (a) push(`${dot(a)} `);
    push(`(${s.year || "n.d."}). `);
    if (article) { push(`${dot(s.title)} `); push(s.container!, true); push(`${s.volume ? ", " : ""}`); if (s.volume) push(s.volume, true); push(`${s.pages ? `, ${s.pages}` : ""}. `); }
    else { push(dot(s.title), true); push(" "); if (s.publisher) push(`${dot(s.publisher)} `); }
  } else if (style === "mla") {
    if (a) push(`${dot(a)} `);
    if (article) { push(`“${dot(s.title)}” `); push(s.container!, true); push(`${s.volume ? `, vol. ${s.volume}` : ""}${s.year ? `, ${s.year}` : ""}${s.pages ? `, pp. ${s.pages}` : ""}. `); }
    else { push(dot(s.title), true); push(" "); push(`${[s.publisher, s.year].filter(Boolean).join(", ")}${s.publisher || s.year ? ". " : ""}`); }
  } else {
    if (a) push(`${dot(a)} `);
    if (article) { push(`“${dot(s.title)}” `); push(s.container!, true); push(`${s.volume ? ` ${s.volume}` : ""}${s.year ? ` (${s.year})` : ""}${s.pages ? `: ${s.pages}` : ""}. `); }
    else { push(dot(s.title), true); push(" "); const pub = [s.place ? `${s.place}: ${s.publisher ?? ""}`.replace(/: $/, "") : s.publisher, s.year].filter(Boolean).join(", "); push(pub ? `${pub}. ` : ""); }
  }
  if (link) push(link);
  const last = out[out.length - 1];
  if (last && !link) last.t = last.t.replace(/\s+$/, "");
  return out.length ? out : [{ t: s.title }];
}
export const plain = (segs: Seg[]) => segs.map((x) => x.t).join("");
export const markdownOf = (segs: Seg[]) => segs.map((x) => (x.i && x.t.trim() ? `*${x.t}*` : x.t)).join("");

/* ── BibTeX and RIS ───────────────────────────────────────────────── */

const bibKey = (s: Src) => `${family(s.authors[0] ?? "anon").normalize("NFD").replace(/[^A-Za-z]/g, "").toLowerCase() || "anon"}${s.year ?? ""}${s.title.normalize("NFD").replace(/[^A-Za-z]/g, "").slice(0, 4).toLowerCase()}`;
export function toBibtex(list: Src[]): string {
  return list.map((s) => {
    const f: [string, string | undefined][] = [["author", s.authors.join(" and ")], ["title", s.title], ["journal", s.container], ["volume", s.volume], ["pages", s.pages], ["year", s.year], ["publisher", s.publisher], ["address", s.place], ["url", s.url], ["doi", s.doi], ["isbn", s.isbn]];
    return `@${s.container ? "article" : "book"}{${bibKey(s)},\n${f.filter(([, v]) => v).map(([k, v]) => `  ${k} = {${v}}`).join(",\n")}\n}`;
  }).join("\n\n") + "\n";
}
export function toRis(list: Src[]): string {
  return list.map((s) => [`TY  - ${s.container ? "JOUR" : "BOOK"}`, ...s.authors.map((a) => `AU  - ${a}`), `TI  - ${s.title}`, s.container && `T2  - ${s.container}`, s.volume && `VL  - ${s.volume}`, s.pages && `SP  - ${s.pages}`, s.year && `PY  - ${s.year}`, s.publisher && `PB  - ${s.publisher}`, s.place && `CY  - ${s.place}`, s.url && `UR  - ${s.url}`, s.doi && `DO  - ${s.doi}`, s.isbn && `SN  - ${s.isbn}`, "ER  - "].filter(Boolean).join("\r\n")).join("\r\n\r\n") + "\r\n";
}

/** Reads BibTeX the member pasted. Entries without a title are skipped; the second value says how many. */
export function parseBibtex(text: string): { sources: Src[]; skipped: number } {
  const sources: Src[] = [];
  let skipped = 0;
  for (const m of text.matchAll(/@(\w+)\s*\{\s*[^,]*,([\s\S]*?)\n\s*\}\s*(?=@|$)/g)) {
    const fields: Record<string, string> = {};
    for (const f of m[2].matchAll(/(\w+)\s*=\s*(?:\{((?:[^{}]|\{[^{}]*\})*)\}|"([^"]*)"|(\w+))\s*,?/g)) fields[f[1].toLowerCase()] = (f[2] ?? f[3] ?? f[4] ?? "").replace(/[{}]/g, "").replace(/\s+/g, " ").trim();
    if (!fields.title) { skipped++; continue; }
    const authors = (fields.author ?? fields.editor ?? "").split(/\s+and\s+/).map((x) => x.trim()).filter(Boolean).map((x) => (x.includes(",") ? x : x.split(/\s+/).length > 1 ? `${x.split(/\s+/).slice(-1)[0]}, ${x.split(/\s+/).slice(0, -1).join(" ")}` : x));
    const type = m[1].toLowerCase();
    sources.push({ kind: "study", authors, title: fields.title, container: fields.journal || fields.booktitle || undefined, volume: fields.volume, pages: fields.pages?.replace(/--/g, "–"), year: fields.year, publisher: fields.publisher, place: fields.address, url: fields.url, doi: fields.doi, isbn: fields.isbn });
    void type;
  }
  return { sources, skipped };
}

/* ── The Visarga texts as sources ─────────────────────────────────── */

export interface CatalogueEntry { slug: string; label: string; src: Src }
/** Each live text's Visarga translation, as a source to cite. */
export function visargaCatalogue(): CatalogueEntry[] {
  return LIVE_SLUGS.flatMap((slug): CatalogueEntry[] => {
    const m = metaOf(slug);
    if (!m) return [];
    return [{ slug, label: m.title, src: { kind: "translation", authors: [], title: `${m.title} (working translation, ${m.version})`, publisher: "Visarga", url: absolute(`/t/${slug}`) } }];
  }).sort((a, b) => a.label.localeCompare(b.label));
}

/* ── Storage (everything scoped to the owner) ─────────────────────── */

export interface Entry { id: number; sourceId: number | null; src: Src; mine: boolean; annotation: string; ordinal: number; linked: { slug: string; key?: string }[]; included: boolean; why: string | null; matchedBy: "verified" | "subject" | "visarga" | "manual" }
export interface Bibliography { id: number; kind: "annotated" | "research"; title: string; intro: string; style: Style; arrangement: Arrangement; options: BibOptions; entries: Entry[]; updatedAt: Date }
type Raw = Record<string, unknown>;

export async function createBibliography(owner: string, title: string): Promise<number> {
  const [r] = (await withSql((sql) => sql.unsafe("insert into bibliographies (owner_id, kind, title, options) values ($1, 'annotated', $2, $3) returning id", [owner, title.slice(0, 200) || "Untitled bibliography", JSON.stringify(DEFAULT_BIB_OPTIONS)] as never))) as unknown as { id: number }[];
  return r.id;
}
export const SQL_ENTRIES =
  "select e.id, e.source_id, e.annotation, e.ordinal, e.linked_keys, e.included, e.why, e.matched_by, s.csl, s.record_source from bibliography_entries e join bibliographies b on b.id = e.bibliography_id left join bib_sources s on s.id = e.source_id " +
  "where b.id = $1 and b.owner_id = $2 and b.deleted_at is null order by e.ordinal, e.id";
export async function getBibliography(id: number, owner: string, kind: "annotated" | "research" = "annotated"): Promise<(Bibliography & { raw: Record<string, unknown> }) | null> {
  if (!process.env.DATABASE_URL) return null;
  const rows = (await withSql((sql) => sql.unsafe("select * from bibliographies where id = $1 and owner_id = $2 and kind = $3 and deleted_at is null", [id, owner, kind]))) as unknown as Raw[];
  const b = rows[0];
  if (!b) return null;
  const entries = ((await withSql((sql) => sql.unsafe(SQL_ENTRIES, [id, owner]))) as unknown as Raw[]).map((r) => ({
    id: r.id as number, sourceId: r.source_id as number | null, src: r.csl as Src, mine: String(r.record_source).startsWith("member:"), annotation: r.annotation as string, ordinal: r.ordinal as number, linked: (r.linked_keys as { slug: string; key?: string }[]) ?? [], included: r.included as boolean, why: r.why as string | null, matchedBy: r.matched_by as Entry["matchedBy"],
  }));
  return { id, kind, raw: (b.options as Record<string, unknown>) ?? {}, title: b.title as string, intro: b.intro as string, style: b.style as Style, arrangement: b.arrangement as Arrangement, options: { ...DEFAULT_BIB_OPTIONS, ...(b.options as object) }, entries, updatedAt: b.updated_at as Date };
}
/** Adds a source to a bibliography owned by `owner`. Member-entered sources are stored as theirs; Visarga texts are shared records. */
export const SQL_ADD_SOURCE = "insert into bib_sources (kind, csl, doi, isbn, record_source, bears_on) values ($1, $2, $3, $4, $5, $6) returning id";
export const SQL_ADD_ENTRY =
  "insert into bibliography_entries (bibliography_id, source_id, ordinal, linked_keys, matched_by) select b.id, $3, coalesce((select max(ordinal) + 1 from bibliography_entries where bibliography_id = b.id), 0), $4, $5::entry_match from bibliographies b where b.id = $1 and b.owner_id = $2 and b.deleted_at is null returning id";
export async function addSource(id: number, owner: string, src: Src, o: { recordSource: string; linked?: { slug: string }[]; matchedBy?: "visarga" | "manual" } ) {
  await withSql(async (sql) => {
    let sourceId: number | undefined;
    if (o.recordSource === "visarga" && o.linked?.[0]) {
      const ex = (await sql.unsafe("select id from bib_sources where record_source = 'visarga' and bears_on @> $1::jsonb limit 1", [JSON.stringify([{ slug: o.linked[0].slug }])] as never)) as unknown as { id: number }[];
      sourceId = ex[0]?.id;
    }
    if (!sourceId) sourceId = ((await sql.unsafe(SQL_ADD_SOURCE, [src.kind, JSON.stringify(src), src.doi ?? null, src.isbn ?? null, o.recordSource, JSON.stringify(o.linked ?? [])] as never)) as unknown as { id: number }[])[0].id;
    await sql.unsafe(SQL_ADD_ENTRY, [id, owner, sourceId, JSON.stringify(o.linked ?? []), o.matchedBy ?? "manual"] as never);
    await sql.unsafe("update bibliographies set updated_at = now() where id = $1 and owner_id = $2", [id, owner] as never);
  });
}
export const SQL_E_NOTE = "update bibliography_entries set annotation = $1 where id = $2 and bibliography_id in (select id from bibliographies where id = $3 and owner_id = $4)";
export const SQL_E_REMOVE = "delete from bibliography_entries where id = $1 and bibliography_id in (select id from bibliographies where id = $2 and owner_id = $3)";
export const SQL_E_MOVE = "with me as (select e.id, e.ordinal, e.bibliography_id from bibliography_entries e join bibliographies b on b.id = e.bibliography_id where e.id = $1 and b.id = $2 and b.owner_id = $3), " +
  "other as (select o.id, o.ordinal from bibliography_entries o, me where o.bibliography_id = me.bibliography_id and ((($4::int) < 0 and o.ordinal < me.ordinal) or (($4::int) > 0 and o.ordinal > me.ordinal)) order by case when ($4::int) < 0 then -o.ordinal else o.ordinal end limit 1), " +
  "a as (update bibliography_entries set ordinal = (select ordinal from other) where id = (select id from me) and exists (select 1 from other) returning 1) " +
  "update bibliography_entries set ordinal = (select ordinal from me) where id = (select id from other) and exists (select 1 from a)";
export async function noteEntry(id: number, entry: number, owner: string, note: string) { await withSql(async (sql) => { await sql.unsafe(SQL_E_NOTE, [note.slice(0, 4000), entry, id, owner] as never); await sql.unsafe("update bibliographies set updated_at = now() where id = $1 and owner_id = $2", [id, owner] as never); }); }
export async function removeEntry(id: number, entry: number, owner: string) { await withSql((sql) => sql.unsafe(SQL_E_REMOVE, [entry, id, owner] as never)); }
export async function moveEntry(id: number, entry: number, owner: string, dir: -1 | 1) { await withSql((sql) => sql.unsafe(SQL_E_MOVE, [entry, id, owner, dir] as never)); }
export async function setBibMeta(id: number, owner: string, title: string, intro: string, style: Style, arrangement: Arrangement, options: BibOptions) {
  await withSql((sql) => sql.unsafe("update bibliographies set title = $1, intro = $2, style = $3, arrangement = $4, options = $5, updated_at = now() where id = $6 and owner_id = $7", [title.slice(0, 200) || "Untitled bibliography", intro.slice(0, 4000), style, arrangement, JSON.stringify(options), id, owner] as never));
}
export const SQL_BIBS = "select b.id, b.title, b.updated_at, (select count(*)::int from bibliography_entries e where e.bibliography_id = b.id) as n from bibliographies b where b.owner_id = $1 and b.kind = 'annotated' and b.deleted_at is null order by b.updated_at desc limit 50";
export async function myBibliographies(owner: string): Promise<{ id: number; title: string; n: number; updatedAt: Date }[]> {
  if (!process.env.DATABASE_URL) return [];
  try { return ((await withSql((sql) => sql.unsafe(SQL_BIBS, [owner]))) as unknown as Raw[]).map((r) => ({ id: r.id as number, title: r.title as string, n: r.n as number, updatedAt: r.updated_at as Date })); } catch { return []; }
}

/* ── The document ─────────────────────────────────────────────────── */

export const BIB_FOOT = "Annotations by the reader. Citation details are as recorded; sources entered by the reader are marked.";
const authorKey = (e: Entry) => (e.src.authors[0] ? family(e.src.authors[0]) : e.src.title).toLowerCase();

/** Entries in the order the member chose to arrange them, grouped when arranged by kind. */
export function arrange(b: Pick<Bibliography, "arrangement" | "options">, entries: Entry[]): { heading: string | null; entries: Entry[] }[] {
  const list = entries.filter((e) => b.options.includeUnannotated || e.annotation.trim());
  const az = (x: Entry[]) => [...x].sort((p, q) => authorKey(p).localeCompare(authorKey(q), "en") || p.src.title.localeCompare(q.src.title, "en"));
  if (b.arrangement === "own") return [{ heading: null, entries: list }];
  if (b.arrangement === "author") return [{ heading: null, entries: az(list) }];
  if (b.arrangement === "date") return [{ heading: null, entries: [...list].sort((p, q) => (p.src.year ?? "9999").localeCompare(q.src.year ?? "9999") || authorKey(p).localeCompare(authorKey(q))) }];
  return (["edition", "translation", "study"] as Kind[]).map((k) => ({ heading: KIND_PLURAL[k], entries: az(list.filter((e) => e.src.kind === k)) })).filter((g) => g.entries.length);
}

const bearsOn = (e: Entry) => e.linked.map((l) => metaOf(l.slug)?.title ?? l.slug).join("; ");

export function renderBibMarkdown(b: Pick<Bibliography, "title" | "intro" | "style" | "arrangement" | "options">, entries: Entry[], today = new Date()): string {
  const groups = arrange(b, entries);
  const n = groups.reduce((t, g) => t + g.entries.length, 0);
  const out = ["*VISARGA · AN ANNOTATED BIBLIOGRAPHY*", "", `# ${b.title}`, ""];
  if (b.intro.trim()) out.push(b.intro.trim(), "");
  out.push(`*${n} source${n === 1 ? "" : "s"} · ${b.style === "mla" ? "MLA" : b.style === "apa" ? "APA" : "Chicago"} style*`, "");
  for (const g of groups) {
    if (g.heading) out.push(`## ${g.heading}`, "");
    for (const e of g.entries) {
      out.push(markdownOf(cite(e.src, b.style)) + (e.mine ? " *(entered by the reader)*" : ""), "");
      if (e.annotation.trim()) out.push(e.annotation.trim(), "");
      if (b.options.showBearsOn && e.linked.length) out.push(`*Bears on:* ${bearsOn(e)}`, "");
    }
  }
  out.push(BIB_FOOT, "", "---", `${b.title} · compiled on Visarga, ${today.toISOString().slice(0, 10)}`, "");
  return out.join("\n");
}
