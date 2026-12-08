import type { Metadata } from "next";
import Link from "next/link";
import { canAccess, currentViewer } from "../../lib/access";
import { FIELD_LABEL, allThemes, search, searchableTexts, themesFor, type Field } from "../../lib/search";
import { SITE } from "../../lib/site";

export const metadata: Metadata = { title: "Search the texts" };
export const dynamic = "force-dynamic";

const PREVIEW = 3;
const FIELDS = Object.keys(FIELD_LABEL).filter((f) => f !== "reading") as Field[];

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string; text?: string; field?: string }> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").slice(0, 200);
  const viewer = await currentViewer();
  const member = canAccess(viewer, "study:search");
  const texts = searchableTexts();
  const text = texts.some((t) => t.slug === sp.text) && member ? sp.text : undefined;
  const field = FIELDS.includes(sp.field as Field) && member ? (sp.field as Field) : undefined;
  const run = q.trim() ? search(q, { text, field, includeMembers: member, limit: member ? 80 : PREVIEW }) : null;
  const related = q.trim() && !q.startsWith("theme:") ? themesFor(q) : [];
  const themeName = run?.query.theme?.name;

  return (
    <div className="wrap page search">
      <p className="eye">Study · members</p>
      <h1 className="h1">Search the texts</h1>
      <p className="lead">Find a Sanskrit term, a phrase or a theme across every text, in the Sanskrit, the translation and the commentary. Diacritics, hyphens and word divisions do not matter: <em>svatantra</em> finds <em>svātantrya</em>, and a query in Devanāgarī works.</p>

      <form action="/search" method="get" className="searchform" role="search">
        <label htmlFor="q" className="sr-only">Search</label>
        <input id="q" name="q" type="search" defaultValue={q} placeholder="vimarśa, “wheel of powers”, or a theme" autoComplete="off" />
        <select name="text" defaultValue={text ?? ""} aria-label="Limit to one text" disabled={!member}>
          <option value="">All texts</option>
          {texts.map((t) => <option key={t.slug} value={t.slug}>{t.title}</option>)}
        </select>
        <select name="field" defaultValue={field ?? ""} aria-label="Limit to one kind of text" disabled={!member}>
          <option value="">Everything</option>
          {FIELDS.map((f) => <option key={f} value={f}>{FIELD_LABEL[f]}</option>)}
        </select>
        <button className="btn btn-indigo">Search</button>
      </form>
      {!member && <p className="meta">Filtering by text and by kind of text is for members.</p>}

      {!q.trim() && (
        <section aria-label="Themes">
          <h2 className="h3">Or start from a theme</h2>
          <ul className="theme-list">
            {allThemes().map((t) => (
              <li key={t.slug}><Link href={`/search?q=${encodeURIComponent(`theme:${t.slug}`)}`}><strong>{t.name}</strong></Link><span className="meta"> {t.blurb}</span></li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <p className="meta">A theme: {related.map((t, i) => <span key={t.slug}>{i > 0 && ", "}<Link href={`/search?q=${encodeURIComponent(`theme:${t.slug}`)}`}>{t.name}</Link></span>)}. A theme searches its Sanskrit terms and their English words together.</p>
      )}

      {run && (
        <section aria-live="polite">
          <h2 className="h2">
            {run.total === 0 ? "Nothing found" : `${run.total} page${run.total === 1 ? "" : "s"}`}
            {themeName ? ` for the theme “${themeName}”` : ""}
          </h2>
          {run.query.theme && <p className="meta">{run.query.theme.blurb} Searching: <em>{run.query.theme.terms.join(", ")}</em>; and in English: {run.query.theme.english.join(", ")}.</p>}
          <ol className="results">
            {run.results.map((r) => (
              <li key={`${r.slug}/${r.key}`} className="result">
                <p className="result__h"><Link href={`/t/${r.slug}/${r.key}`}>{r.title} · {r.label}</Link> <span className="meta">{r.fields.map((f) => FIELD_LABEL[f]).join(" · ")}</span></p>
                {r.hits.slice(0, 2).map((h, i) => (
                  <p key={i} className="result__s" lang={h.field === "translation" || h.field === "commentary" || h.field === "notes" || h.field === "reading" ? "en" : "sa-Latn"}>
                    <span className="eye">{FIELD_LABEL[h.field]}</span> {h.before}<mark>{h.hit}</mark>{h.after}
                  </p>
                ))}
              </li>
            ))}
          </ol>
          {!member && run.total > PREVIEW && (
            <div className="joinband">
              <p>{run.total - PREVIEW} more {run.total - PREVIEW === 1 ? "page" : "pages"} for members</p>
              <p className="joinband__actions">
                <Link href="/join" className="btn btn-gold">Join · ${SITE.prices.memberYear} a year</Link>
                <Link href="/account" className="joinband__alt">{viewer ? "Your account" : "Sign in"}</Link>
              </p>
            </div>
          )}
          {member && run.total > run.results.length && <p className="meta">Showing the first {run.results.length}. Narrow the search by text or by kind of text.</p>}
        </section>
      )}
    </div>
  );
}
