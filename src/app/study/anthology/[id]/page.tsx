import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { canAccess, currentViewer } from "../../../../lib/access";
import { ToolsGate } from "../../../../components/study/ToolsGate";
import { getAnthology, staleIn } from "../../../../lib/anthology";
import { loadPassage } from "../../../../lib/passages";
import { metaOf } from "../../../../components/reader/models";
import { itemAction, saveArrangement } from "../actions";

export const metadata: Metadata = { title: "Arrange your anthology" };
export const dynamic = "force-dynamic";

export default async function Arrange({ params }: { params: Promise<{ id: string }> }) {
  const viewer = await currentViewer();
  if (!viewer || !canAccess(viewer, "study:tools")) return <ToolsGate tool="anthology" viewer={viewer} />;
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const a = await getAnthology(Number(id), viewer.id);
  if (!a) notFound();
  const stale = staleIn(a.items);
  const o = a.options;
  const box = (name: string, label: string, on: boolean) => <label className="anth__opt"><input type="checkbox" name={name} defaultChecked={on} /> {label}</label>;
  return (
    <div className="wrap page">
      <p className="eye">Study · Make an anthology</p>
      <h1 className="h1">Arrange</h1>
      <ol className="steps" aria-label="Steps"><li>Find passages</li><li className="is-on">Arrange</li><li>Make the document</li></ol>
      {stale.length > 0 && <p className="ed-prov">{stale.map((s) => metaOf(s)?.title ?? s).join(", ")} {stale.length === 1 ? "has" : "have"} a newer version than the one you chose. The document will cite the version you chose, until you remove and add the passage again.</p>}
      <form action={saveArrangement} className="anth__form">
        <input type="hidden" name="id" value={a.id} />
        <label>Title<input name="title" defaultValue={a.title} maxLength={200} className="anth__wide" /></label>
        <label>A line of introduction (optional)<textarea name="intro" defaultValue={a.intro} maxLength={4000} className="anth__wide" /></label>
        <fieldset><legend>What each passage shows</legend>
          {box("devanagari", "Devanāgarī", o.devanagari)}{box("iast", "IAST", o.iast)}{box("translation", "Visarga translation", o.translation)}{box("notes", "Translator's notes", o.notes)}
          {box("citeVersions", "Cite the exact version of each text", o.citeVersions)}{box("bibtex", "Add a BibTeX list at the end", o.bibtex)}
        </fieldset>
        <p><button type="submit" className="btn btn-outline">Save title and options</button></p>
      </form>
      <h2 className="h3">Passages</h2>
      {a.items.length === 0 && <p>No passages yet. <Link href={`/study/anthology?q=${encodeURIComponent(a.query)}&a=${a.id}`}>Find some.</Link></p>}
      <ol className="anth__items">
        {a.items.map((i) => {
          const p = loadPassage(i.textSlug, i.pageKey);
          return (
            <li key={i.id}>
              <p className="eye">{p ? `${p.textTitle} · ${p.label}` : `${i.textSlug} ${i.pageKey}`}{i.version && <span className="meta"> · {i.version}</span>}</p>
              {p && <p className="meta">{(p.translation[0] ?? p.iast[0] ?? "").slice(0, 220)}</p>}
              {p && !p.hasTranslation && <p className="meta" style={{ color: "var(--rust)" }}>No Visarga translation yet. The document carries the Sanskrit with &ldquo;translation in preparation&rdquo;.</p>}
              <form action={itemAction} className="anth__form">
                <input type="hidden" name="id" value={a.id} /><input type="hidden" name="item" value={i.id} />
                <label>Heading above this passage (optional)<input name="heading" defaultValue={i.heading ?? ""} maxLength={200} className="anth__wide" /></label>
                <label>Your note under this passage (optional)<textarea name="note" defaultValue={i.note ?? ""} maxLength={2000} className="anth__wide" /></label>
                <p className="anth__row">
                  <button type="submit" name="op" value="note" className="btn btn-outline">Save note</button>
                  <button type="submit" name="op" value="up" className="btn btn-outline" aria-label="Move up">↑</button>
                  <button type="submit" name="op" value="down" className="btn btn-outline" aria-label="Move down">↓</button>
                  <button type="submit" name="op" value="remove" className="btn btn-outline">Remove</button>
                </p>
              </form>
            </li>
          );
        })}
      </ol>
      <p className="joinband__actions">
        {a.items.length > 0 && <a href={`/study/anthology/${a.id}/download?format=docx`} className="btn btn-gold">Make the document (Word)</a>}
        {a.items.length > 0 && <a href={`/study/anthology/${a.id}/download?format=md`} className="btn btn-outline">Markdown</a>}
        <Link href="/study/documents" className="btn btn-outline">Your documents</Link>
      </p>
      <p className="meta">PDF is coming. The Word file opens in Word, Pages and Google Docs, and can be saved as a PDF from there.</p>
    </div>
  );
}
