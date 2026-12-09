/**
 * Research bibliography (members): a checked draft of sources for a theme, assembled from open library catalogues
 * (OpenAlex, cross-checked against Crossref) and Visarga's own passages. No model writes anything. Every entry is a
 * catalogue record; whatever cannot be checked is left out and listed with the reason.
 */
import { fold } from "./fold";
import { findPassages } from "./anthology";
import { loadPassage } from "./passages";
import { withSql } from "./sql";
import type { Kind, Src } from "./bibliography";

export interface Filters { studies: boolean; languages: string[]; from?: number }
export const DEFAULT_FILTERS: Filters = { studies: true, languages: ["en", "fr", "de", "it"] };
export type Match = "verified" | "subject";
export interface Candidate { src: Src; why: string; match: Match; cited: number }
export interface LeftOut { title: string; reason: string }
export interface Assembled { kept: Candidate[]; leftOut: LeftOut[] }
export interface Work { id: string; title?: string | null; year?: number | null; doi?: string | null; type?: string | null; cited: number; authors: string[]; container?: string | null; volume?: string | null; pages?: string | null; url?: string | null; language?: string | null }

const UA = { "User-Agent": "Visarga-study-tools/1.0 (catalogue checking; https://visarga.online)" };
type Fetch = typeof fetch;

/* ── Catalogues ───────────────────────────────────────────────────── */

const flip = (name: string) => { const p = name.trim().split(/\s+/); return p.length > 1 ? `${p[p.length - 1]}, ${p.slice(0, -1).join(" ")}` : name.trim(); };
const doiOf = (d?: string | null) => d?.replace(/^https?:\/\/(dx\.)?doi\.org\//, "") ?? undefined;

export const normaliseTheme = (t: string) => t.trim().toLowerCase().replace(/\s+/g, " ");

export async function searchOpenAlex(theme: string, f: Filters, fetchFn: Fetch = fetch, loose = false): Promise<Work[]> {
  const filter = [`type:article|book|book-chapter`, loose ? "" : `title_and_abstract.search:${theme.replace(/[,|:]/g, " ")}`, "has_doi:true", f.languages.length ? `language:${f.languages.join("|")}` : "", f.from ? `from_publication_date:${f.from}-01-01` : ""].filter(Boolean).join(",");
  const url = `https://api.openalex.org/works?search=${encodeURIComponent(theme)}&filter=${filter}&per-page=60&select=id,doi,title,publication_year,type,authorships,primary_location,language,cited_by_count,biblio`;
  const r = await fetchFn(url, { headers: UA });
  if (!r.ok) throw new Error(`OpenAlex answered ${r.status}`);
  const j = (await r.json()) as { results: Record<string, any>[] };
  return j.results.map((w) => ({
    id: w.id, title: w.title, year: w.publication_year, doi: doiOf(w.doi), type: w.type, cited: w.cited_by_count ?? 0,
    authors: (w.authorships ?? []).map((a: any) => flip(a.author?.display_name ?? "")).filter(Boolean),
    container: w.primary_location?.source?.display_name ?? undefined, volume: w.biblio?.volume ?? undefined,
    pages: w.biblio?.first_page ? (w.biblio.last_page && w.biblio.last_page !== w.biblio.first_page ? `${w.biblio.first_page}–${w.biblio.last_page}` : w.biblio.first_page) : undefined,
    url: w.primary_location?.landing_page_url ?? undefined, language: w.language,
  }));
}

/** The year Crossref records for a DOI: a number, null when the DOI is unknown, undefined when Crossref could not be asked. */
export async function crossrefYear(doi: string, fetchFn: Fetch = fetch): Promise<number | null | undefined> {
  try {
    const r = await fetchFn(`https://api.crossref.org/works/${encodeURIComponent(doi)}`, { headers: UA });
    if (r.status === 404) return null;
    if (!r.ok) return undefined;
    const m = ((await r.json()) as any).message;
    return (m?.issued?.["date-parts"]?.[0]?.[0] ?? m?.published?.["date-parts"]?.[0]?.[0]) ?? undefined;
  } catch { return undefined; }
}

/* ── Checking ─────────────────────────────────────────────────────── */

/** Translations and editions are told apart from studies by their own titles; everything else is a study. */
export function kindOf(title: string): Kind {
  if (/\b(translat(ed|ion|ions)|traduction|übersetzung|traduzione)\b/i.test(title)) return "translation";
  if (/\b(critical edition|edition|ausgabe|édition|edizione|ed\.)\b/i.test(title)) return "edition";
  return "study";
}

/**
 * Keeps works that are complete records and, where Crossref knows the DOI, agree with it; lists the rest with why.
 * A title that holds every word of the theme is "Verified"; one found only by the catalogue's own relevance is
 * a "Subject match" to be read before citing.
 */
export function assemble(theme: string, works: Work[], crossref: Record<string, number | null | undefined>, max = 40): Assembled {
  const words = theme.split(/\s+/).map(fold).filter((w) => w.length > 2);
  const kept: Candidate[] = [], leftOut: LeftOut[] = [], seen = new Set<string>();
  for (const w of works) {
    const title = (w.title ?? "").trim();
    const name = title || "(untitled record)";
    if (!title || !w.year || (!w.authors.length && !w.container)) { leftOut.push({ title: name, reason: "the catalogue record is incomplete" }); continue; }
    if (title.length > 220) { leftOut.push({ title: name.slice(0, 120) + "…", reason: "the title is not a usable bibliographic title" }); continue; }
    if (w.type === "article" && !w.container) { leftOut.push({ title: name, reason: "not published in a journal the catalogue knows" }); continue; }
    const key = fold(title) + w.year;
    if (seen.has(key)) { leftOut.push({ title: name, reason: "a duplicate of an entry already listed" }); continue; }
    if (w.doi) {
      const y = crossref[w.doi];
      if (y === null) { leftOut.push({ title: name, reason: "no record found for its DOI" }); continue; }
      if (typeof y === "number" && Math.abs(y - w.year) > 1) { leftOut.push({ title: name, reason: "year doesn't match the record" }); continue; }
    }
    if (kept.length >= max) { leftOut.push({ title: name, reason: "beyond the first " + max + " entries" }); continue; }
    seen.add(key);
    const ft = fold(title);
    const inTitle = words.length > 0 && words.every((x) => ft.includes(x));
    kept.push({
      src: { kind: kindOf(title), authors: w.authors.slice(0, 6), title: title.replace(/\.$/, ""), container: w.type === "book" ? undefined : (w.container ?? undefined), volume: w.volume ?? undefined, pages: w.pages ?? undefined, year: String(w.year), doi: w.doi ?? undefined, url: w.doi ? undefined : (w.url ?? undefined) },
      match: inTitle ? "verified" : "subject",
      why: inTitle ? `title names “${theme}”` : "catalogue relevance and subject headings only: read before you cite",
      cited: w.cited,
    });
  }
  return { kept, leftOut };
}

/* ── The Visarga passages ─────────────────────────────────────────── */

export interface PassageEntry { slug: string; key: string; src: Src; why: string }
export function visargaPassages(theme: string, limit = 15): PassageEntry[] {
  return findPassages(theme, limit).results.flatMap((r): PassageEntry[] => {
    const p = loadPassage(r.slug, r.key);
    if (!p) return [];
    return [{ slug: r.slug, key: r.key, src: { kind: "translation", authors: [], title: `${p.textTitle}, ${p.label} (working translation, ${p.version})`, publisher: "Visarga", url: p.url }, why: `a passage in ${p.textTitle} that names “${theme}”` }];
  });
}

/* ── Running it, with the stored copy first ───────────────────────── */

export const REFRESH_DAYS = 30;
export const MONTHLY_ALLOWANCE = 10;
export interface Snapshot { kept: Candidate[]; leftOut: LeftOut[] }

export const SQL_CACHED = "select id, snapshot, left_out, made_at from research_queries where theme = $1 and filters = $2::jsonb and made_at > now() - ($3 || ' days')::interval order by made_at desc limit 1";
export const SQL_USED = "select count(*)::int as n from bibliographies where owner_id = $1 and kind = 'research' and created_at >= date_trunc('month', now()) and (options->>'fresh')::boolean is true";

export async function monthlyUse(owner: string): Promise<number> {
  const [r] = (await withSql((sql) => sql.unsafe(SQL_USED, [owner]))) as unknown as { n: number }[];
  return r.n;
}

/** The checked draft for a theme: the stored one if recent, otherwise freshly assembled and stored. */
export async function draftFor(theme: string, f: Filters, fetchFn: Fetch = fetch, allowFresh = true): Promise<{ snap: Snapshot; queryId: number; fresh: boolean } | null> {
  const norm = normaliseTheme(theme);
  const filters = JSON.stringify({ ...f, languages: [...f.languages].sort() });
  const hit = (await withSql((sql) => sql.unsafe(SQL_CACHED, [norm, filters, String(REFRESH_DAYS)] as never))) as unknown as { id: number; snapshot: Snapshot; left_out: LeftOut[] }[];
  if (hit[0]) return { snap: { kept: hit[0].snapshot.kept, leftOut: hit[0].left_out }, queryId: hit[0].id, fresh: false };
  if (!allowFresh) return null;
  let works = await searchOpenAlex(norm, f, fetchFn);
  if (works.length < 8) { const more = await searchOpenAlex(norm, f, fetchFn, true); const have = new Set(works.map((w) => w.id)); works = [...works, ...more.filter((w) => !have.has(w.id))]; }
  const dois = [...new Set(works.map((w) => w.doi).filter((d): d is string => !!d))].slice(0, 60);
  const crossref: Record<string, number | null | undefined> = {};
  let i = 0;
  await Promise.all(Array.from({ length: 5 }, async () => { while (i < dois.length) { const d = dois[i++]; crossref[d] = await crossrefYear(d, fetchFn); } }));
  const snap = assemble(norm, works, crossref);
  const [row] = (await withSql((sql) => sql.unsafe("insert into research_queries (theme, filters, snapshot, left_out) values ($1, $2::jsonb, $3::jsonb, $4::jsonb) returning id", [norm, filters, JSON.stringify({ kept: snap.kept }), JSON.stringify(snap.leftOut)] as never))) as unknown as { id: number }[];
  return { snap, queryId: row.id, fresh: true };
}

/** Stores a member's copy of a draft as a research bibliography, every entry ticked. */
export async function createResearch(owner: string, theme: string, f: Filters, snap: Snapshot, queryId: number, fresh: boolean): Promise<number> {
  const passages = visargaPassages(theme);
  return withSql(async (sql) => {
    const [b] = (await sql.unsafe("insert into bibliographies (owner_id, kind, title, options) values ($1, 'research', $2, $3::jsonb) returning id", [owner, theme.slice(0, 200), JSON.stringify({ showBearsOn: true, includeUnannotated: true, fresh, queryId, filters: f, theme, leftOut: snap.leftOut.length })] as never)) as unknown as { id: number }[];
    let ord = 0;
    const add = async (src: Src, recordSource: string, matchedBy: "verified" | "subject" | "visarga", why: string, linked: object[]) => {
      const [s] = (await sql.unsafe("insert into bib_sources (kind, csl, doi, record_source, bears_on) values ($1, $2::jsonb, $3, $4, $5::jsonb) returning id", [src.kind, JSON.stringify(src), src.doi ?? null, recordSource, JSON.stringify(linked)] as never)) as unknown as { id: number }[];
      await sql.unsafe("insert into bibliography_entries (bibliography_id, source_id, ordinal, linked_keys, matched_by, why) values ($1, $2, $3, $4::jsonb, $5::entry_match, $6)", [b.id, s.id, ord++, JSON.stringify(linked), matchedBy, why] as never);
    };
    for (const p of passages) await add(p.src, "visarga", "visarga", p.why, [{ slug: p.slug, key: p.key }]);
    for (const c of snap.kept) await add(c.src, "openalex", c.match, c.why, []);
    return b.id;
  });
}

/* ── The document ─────────────────────────────────────────────────── */

import { cite, markdownOf, KIND_PLURAL, type Entry } from "./bibliography";
import { metaOf } from "../components/reader/models";

export type ResearchGroup = { heading: string; entries: Entry[] };
const lastName = (e: Entry) => (e.src.authors[0] ?? e.src.title).split(",")[0].toLowerCase();
/** Included entries: Visarga passages first (in the order found), then editions, translations and studies, each A–Z. */
export function researchGroups(entries: Entry[]): ResearchGroup[] {
  const on = entries.filter((e) => e.included);
  const az = (x: Entry[]) => [...x].sort((a, b) => lastName(a).localeCompare(lastName(b), "en") || a.src.title.localeCompare(b.src.title, "en"));
  const groups: ResearchGroup[] = [{ heading: "Primary passages on Visarga", entries: on.filter((e) => e.matchedBy === "visarga") }];
  for (const k of ["edition", "translation", "study"] as const) groups.push({ heading: KIND_PLURAL[k], entries: az(on.filter((e) => e.matchedBy !== "visarga" && e.src.kind === k)) });
  return groups.filter((g) => g.entries.length);
}

export const HOW_MADE = (n: number, leftOut: number) => `How this was made. Assembled automatically from library catalogues (OpenAlex, checked against Crossref) and Visarga's own texts, then reviewed by the reader. No AI wrote any of it. Every entry is matched to a catalogue record; ${leftOut} suggestion${leftOut === 1 ? "" : "s"} that could not be verified ${leftOut === 1 ? "was" : "were"} left out. † marks an entry found on subject headings alone: read it before you cite it. Coverage is incomplete: recent articles, scholarship in languages other than English, French, German and Italian, and manuscripts may be missing. ${n} entr${n === 1 ? "y" : "ies"}.`;

export function renderResearchMarkdown(title: string, style: "chicago" | "mla" | "apa", entries: Entry[], leftOut: number, today = new Date()): string {
  const groups = researchGroups(entries);
  const n = groups.reduce((t, g) => t + g.entries.length, 0);
  const out = ["*VISARGA · A RESEARCH BIBLIOGRAPHY*", "", `# ${title}`, "", `> ${HOW_MADE(n, leftOut)}`, ""];
  for (const g of groups) {
    out.push(`## ${g.heading}`, "");
    for (const e of g.entries) out.push(`${markdownOf(cite(e.src, style))}${e.matchedBy === "subject" ? " †" : ""}`, "");
  }
  out.push("---", `${title} · compiled on Visarga, ${today.toISOString().slice(0, 10)}`, "");
  return out.join("\n");
}
export const bearsOnTitle = (e: Entry) => e.linked.map((l) => metaOf(l.slug)?.title ?? l.slug).join("; ");
