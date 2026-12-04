import type { Metadata } from "next";
import Link from "next/link";
import { allTexts, collections } from "../../../../lib/corpus";
import { LIVE_SLUGS } from "../../../../lib/keys";
import { dbReady, listDrafts, listPublished } from "../../../../lib/drafts";
import { deleteDraftAction, unpublishAction, uploadDraft } from "../../actions";

export const metadata: Metadata = { title: "Add a text" };

export default async function AddText({ searchParams }: { searchParams: Promise<{ error?: string; published?: string }> }) {
  const sp = await searchParams;
  const [drafts, published] = await Promise.all([listDrafts(), listPublished()]);
  const cols = collections();
  const candidates = allTexts().filter((t) => !(LIVE_SLUGS as string[]).includes(t.slug));
  return (
    <>
      <p className="deskeye">Texts</p>
      <h1>Add a text</h1>
      <ol className="deskstep" aria-label="Steps">
        <li className="is-now">1 Upload</li><li>2 Check</li><li>3 Preview</li><li>4 Publish as v0.x</li>
      </ol>
      <p className="desklead">Upload a translator’s manuscript in the standard layout. It is checked, you see exactly what the importer found, preview it on the site’s own pages, and publish it as a numbered version.</p>
      {sp.error && <p role="alert" className="deskcheck deskcheck--bad">{sp.error}</p>}
      {sp.published && <p role="status" className="deskcheck deskcheck--ok">Published. It is live at <Link href={`/t/${sp.published}`}>/t/{sp.published}</Link>.</p>}
      {!dbReady() && <p className="deskcheck deskcheck--bad">The database is not connected, so uploads are switched off.</p>}
      <div className="deskgrid">
        <form action={uploadDraft} className="deskcard deskform" encType="multipart/form-data">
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
            <select name="unit" defaultValue="Sūtra">{["Sūtra", "Kārikā", "Gāthā", "Section", "Paragraph", "Verse"].map((u) => <option key={u}>{u}</option>)}</select>
          </label>
          <label>Manuscript file (.md)
            <input type="file" name="file" accept=".md,.markdown,.txt,text/markdown,text/plain" />
          </label>
          <label>…or paste it here
            <textarea name="pasted" rows={6} placeholder="# Title — Edition 0.1 manuscript" />
          </label>
          <button className="deskbtn deskbtn--primary" disabled={!dbReady()}>Check the manuscript</button>
        </form>
        <aside className="deskcard">
          <h2>Accepted now</h2>
          <p>Markdown in the standard layout. <a href="/templates/visarga-translation-template.md" download>Download the template</a>.</p>
          <p><span className="desktag desktag--later">Word and PDF · later</span></p>
          <p className="deskmeta">The layout is described in <code>docs/text-layout</code>.</p>
        </aside>
      </div>
      <h2>Drafts</h2>
      {drafts.length === 0 ? <p className="deskmeta">No drafts yet.</p> : (
        <table className="desktable"><thead><tr><th>Draft</th><th>Text</th><th>Check</th><th>Uploaded</th><th /></tr></thead><tbody>
          {drafts.map((d) => (
            <tr key={d.id}>
              <td><Link href={`/desk/drafts/${d.id}`}>{d.title}</Link></td><td>{d.text_slug}</td>
              <td>{d.report.issues.length ? <span className="desktag desktag--bad">{d.report.issues.length} to fix</span> : <span className="desktag desktag--ok">Ready</span>}</td>
              <td>{new Date(d.created_at).toLocaleDateString("en-GB")}</td>
              <td><form action={deleteDraftAction}><input type="hidden" name="id" value={d.id} /><button className="deskbtn">Delete</button></form></td>
            </tr>
          ))}
        </tbody></table>
      )}
      <h2 style={{ marginTop: 32 }}>Published from uploads</h2>
      {published.length === 0 ? <p className="deskmeta">None yet.</p> : (
        <table className="desktable"><thead><tr><th>Text</th><th>Version</th><th>Published</th><th /></tr></thead><tbody>
          {published.map((p) => (
            <tr key={p.text_slug}>
              <td><Link href={`/t/${p.text_slug}`}>{p.title}</Link></td><td>{p.version}</td><td>{new Date(p.published_at).toLocaleDateString("en-GB")}</td>
              <td><form action={unpublishAction}><input type="hidden" name="slug" value={p.text_slug} /><button className="deskbtn">Unpublish</button></form></td>
            </tr>
          ))}
        </tbody></table>
      )}
    </>
  );
}
