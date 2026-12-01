import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { currentViewer } from "../../lib/access";
import { allTexts, collections } from "../../lib/corpus";
import { LIVE_SLUGS } from "../../lib/keys";
import { dbReady, listDrafts, listPublished } from "../../lib/drafts";
import { publishedSlugs } from "../../lib/dbtexts";
import { deleteDraftAction, unpublishAction, uploadDraft } from "./actions";

export const metadata: Metadata = { title: "Desk", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function DeskPage({ searchParams }: { searchParams: Promise<{ error?: string; published?: string }> }) {
  const v = await currentViewer();
  if (!v?.isEditor) notFound();
  const sp = await searchParams;
  const [drafts, published] = await Promise.all([listDrafts(), listPublished()]);
  const cols = collections();
  const candidates = allTexts().filter((t) => !(LIVE_SLUGS as string[]).includes(t.slug));
  void publishedSlugs;
  return (
    <div className="wrap page desk">
      <p className="eye">Desk</p>
      <h1 className="h1">Add a text</h1>
      <p className="lead">Upload a translator’s manuscript in the standard layout. It is checked, you see exactly what the importer found, preview it on the site’s own pages, and publish it as a numbered version.</p>
      {sp.error && <p role="alert" className="notice">{sp.error}</p>}
      {sp.published && <p role="status" className="notice">Published. It is live at <Link href={`/t/${sp.published}`}>/t/{sp.published}</Link>.</p>}
      {!dbReady() && <p className="notice">The database is not connected, so uploads are switched off.</p>}

      <form action={uploadDraft} className="deskform" encType="multipart/form-data">
        <label>Which text is this?
          <select name="slug" required defaultValue="">
            <option value="" disabled>Choose a text…</option>
            {cols.map((c) => (
              <optgroup key={c.number} label={c.title}>
                {candidates.filter((t) => t.collectionNumber === c.number).map((t) => <option key={t.slug} value={t.slug}>{t.englishTitle ?? t.titleIast}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <label>What is one unit called?
          <select name="unit" defaultValue="Sūtra">
            {["Sūtra", "Kārikā", "Gāthā", "Section", "Paragraph", "Verse"].map((u) => <option key={u}>{u}</option>)}
          </select>
        </label>
        <label>Manuscript file (.md)
          <input type="file" name="file" accept=".md,.markdown,.txt,text/markdown,text/plain" />
        </label>
        <label>…or paste it here
          <textarea name="pasted" rows={6} placeholder="# Title — Edition 0.1 manuscript" />
        </label>
        <button className="btn btn-indigo" disabled={!dbReady()}>Check the manuscript</button>
        <p className="meta"><a href="/templates/visarga-translation-template.md" download>Download the template</a> · The layout is described in <code>docs/text-layout</code>.</p>
      </form>

      <h2 className="h2">Drafts</h2>
      {drafts.length === 0 ? <p className="meta">No drafts yet.</p> : (
        <ul className="plain-list">
          {drafts.map((d) => (
            <li key={d.id}>
              <Link href={`/desk/drafts/${d.id}`}>{d.title}</Link> · {d.text_slug} · {d.report.issues.length ? `${d.report.issues.length} problem${d.report.issues.length === 1 ? "" : "s"}` : "ready"} · {new Date(d.created_at).toLocaleDateString("en-GB")}
              <form action={deleteDraftAction} className="inline"><input type="hidden" name="id" value={d.id} /><button className="linklike">delete</button></form>
            </li>
          ))}
        </ul>
      )}

      <h2 className="h2">Published from uploads</h2>
      {published.length === 0 ? <p className="meta">None yet.</p> : (
        <ul className="plain-list">
          {published.map((p) => (
            <li key={p.text_slug}>
              <Link href={`/t/${p.text_slug}`}>{p.title}</Link> · {p.version} · {new Date(p.published_at).toLocaleDateString("en-GB")}
              <form action={unpublishAction} className="inline"><input type="hidden" name="slug" value={p.text_slug} /><button className="linklike">unpublish</button></form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
