import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { canAccess, currentViewer } from "../../../../lib/access";
import { ToolsGate } from "../../../../components/study/ToolsGate";
import { cite, getBibliography, KIND_LABEL, plain, visargaCatalogue } from "../../../../lib/bibliography";
import { metaOf } from "../../../../components/reader/models";
import { addToBibliography, entryAction, saveBibliography } from "../actions";

export const metadata: Metadata = { title: "Your bibliography" };
export const dynamic = "force-dynamic";

export default async function Bibliography({ params }: { params: Promise<{ id: string }> }) {
  const viewer = await currentViewer();
  if (!viewer || !canAccess(viewer, "study:tools")) return <ToolsGate tool="annotated" viewer={viewer} />;
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const b = await getBibliography(Number(id), viewer.id);
  if (!b) notFound();
  const have = new Set(b.entries.flatMap((e) => e.linked.map((l) => l.slug)));
  const cat = visargaCatalogue().filter((c) => !have.has(c.slug));
  const without = b.entries.filter((e) => !e.annotation.trim()).length;
  const f = (name: string, label: string, ph = "") => <label>{label}<input name={name} className="anth__wide" placeholder={ph} /></label>;
  return (
    <div className="wrap page">
      <p className="eye">Study · Annotated bibliography</p>
      <h1 className="h1">{b.title}</h1>
      <ol className="steps" aria-label="Steps"><li className="is-on">Add sources</li><li className="is-on">Annotate</li><li>Make the document</li></ol>

      <h2 className="h3">Sources <span className="meta">· {b.entries.length}{without > 0 && ` · ${without} without a note`}</span></h2>
      {b.entries.length === 0 && <p>No sources yet. Add some below.</p>}
      <ol className="anth__items">
        {b.entries.map((e) => (
          <li key={e.id}>
            <p className="eye">{KIND_LABEL[e.src.kind]}{e.mine && " · Entered by you"}</p>
            <p style={{ paddingLeft: "1.5em", textIndent: "-1.5em" }}>{plain(cite(e.src, b.style))}</p>
            {e.linked.length > 0 && <p className="meta">↳ Bears on: {e.linked.map((l) => metaOf(l.slug)?.title ?? l.slug).join("; ")}</p>}
            <form action={entryAction} className="anth__form">
              <input type="hidden" name="id" value={b.id} /><input type="hidden" name="entry" value={e.id} />
              <label>Your note<textarea name="annotation" defaultValue={e.annotation} maxLength={4000} className="anth__wide" placeholder="+ Write an annotation" /></label>
              <p className="anth__row">
                <button type="submit" name="op" value="note" className="btn btn-outline">Save note</button>
                <button type="submit" name="op" value="up" className="btn btn-outline" aria-label="Move up">↑</button>
                <button type="submit" name="op" value="down" className="btn btn-outline" aria-label="Move down">↓</button>
                <button type="submit" name="op" value="remove" className="btn btn-outline">Remove</button>
              </p>
            </form>
          </li>
        ))}
      </ol>

      <h2 className="h3">Add a source</h2>
      <details open={b.entries.length === 0}>
        <summary>A Visarga text</summary>
        <form action={addToBibliography} className="anth__form">
          <input type="hidden" name="id" value={b.id} /><input type="hidden" name="how" value="visarga" />
          <label>Text<select name="slug" className="anth__wide">{cat.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}</select></label>
          <p><button type="submit" className="btn btn-outline">Add the translation</button></p>
        </form>
      </details>
      <details>
        <summary>Paste BibTeX</summary>
        <form action={addToBibliography} className="anth__form">
          <input type="hidden" name="id" value={b.id} /><input type="hidden" name="how" value="bibtex" />
          <label>BibTeX entries<textarea name="bibtex" className="anth__wide" style={{ minHeight: 140 }} placeholder="@book{key, author = {…}, title = {…}, year = {…}}" /></label>
          <p><button type="submit" className="btn btn-outline">Add</button></p>
        </form>
      </details>
      <details>
        <summary>Type one in</summary>
        <form action={addToBibliography} className="anth__form">
          <input type="hidden" name="id" value={b.id} /><input type="hidden" name="how" value="manual" />
          <label>Kind<select name="kind" className="anth__wide" defaultValue="study"><option value="edition">Edition</option><option value="translation">Translation</option><option value="study">Study</option></select></label>
          {f("authors", "Authors (Family, Given; next author after a semicolon)", "Dyczkowski, Mark S. G.; Padoux, André")}
          {f("title", "Title")}
          {f("container", "Journal or book it appears in (if any)")}
          {f("volume", "Volume")}{f("pages", "Pages")}{f("year", "Year")}{f("publisher", "Publisher")}{f("place", "Place")}{f("doi", "DOI")}{f("url", "Web address")}
          <p className="meta">What you type is kept as you typed it and marked &ldquo;Entered by you&rdquo;.</p>
          <p><button type="submit" className="btn btn-outline">Add</button></p>
        </form>
      </details>

      <h2 className="h3">Make the document</h2>
      <form action={saveBibliography} className="anth__form">
        <input type="hidden" name="id" value={b.id} />
        <label>Title<input name="title" defaultValue={b.title} maxLength={200} className="anth__wide" /></label>
        <label>Introduction (optional)<textarea name="intro" defaultValue={b.intro} maxLength={4000} className="anth__wide" /></label>
        <label>Citation style<select name="style" defaultValue={b.style} className="anth__wide"><option value="chicago">Chicago</option><option value="mla">MLA</option><option value="apa">APA</option></select></label>
        <label>Arrange<select name="arrangement" defaultValue={b.arrangement} className="anth__wide"><option value="kind">By kind (editions, translations, studies), A–Z</option><option value="author">A–Z by author</option><option value="date">By date</option><option value="own">In my own order</option></select></label>
        <label className="anth__opt"><input type="checkbox" name="showBearsOn" defaultChecked={b.options.showBearsOn} /> Show which Visarga texts each source bears on</label>
        <label className="anth__opt"><input type="checkbox" name="includeUnannotated" defaultChecked={b.options.includeUnannotated} /> Include sources without a note</label>
        <p><button type="submit" className="btn btn-outline">Save title and options</button></p>
      </form>
      <p className="joinband__actions">
        {b.entries.length > 0 && <a href={`/study/bibliographies/${b.id}/download?format=docx`} className="btn btn-gold">Word</a>}
        {b.entries.length > 0 && <a href={`/study/bibliographies/${b.id}/download?format=md`} className="btn btn-outline">Markdown</a>}
        {b.entries.length > 0 && <a href={`/study/bibliographies/${b.id}/download?format=bib`} className="btn btn-outline">BibTeX</a>}
        {b.entries.length > 0 && <a href={`/study/bibliographies/${b.id}/download?format=ris`} className="btn btn-outline">RIS (Zotero, EndNote)</a>}
        <Link href="/study/documents?tab=annotated" className="btn btn-outline">Your documents</Link>
      </p>
    </div>
  );
}
