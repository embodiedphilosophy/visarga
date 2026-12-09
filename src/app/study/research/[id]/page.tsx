import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { canAccess, currentViewer } from "../../../../lib/access";
import { ToolsGate } from "../../../../components/study/ToolsGate";
import { cite, plain } from "../../../../lib/bibliography";
import { getBibliography } from "../../../../lib/bibliography";
import { bearsOnTitle, researchGroups, type LeftOut } from "../../../../lib/research";
import { withSql } from "../../../../lib/sql";
import { saveSelection, turnIntoAnnotated } from "../actions";

export const metadata: Metadata = { title: "Review your research bibliography" };
export const dynamic = "force-dynamic";

const TAG = { visarga: ["On Visarga", "ed-tag ed-tag--images"], verified: ["Verified", "ed-tag ed-tag--images"], subject: ["Subject match †", "ed-tag ed-tag--closed"], manual: ["Entered by you", "ed-tag"] } as const;

export default async function ResearchReview({ params }: { params: Promise<{ id: string }> }) {
  const viewer = await currentViewer();
  if (!viewer || !canAccess(viewer, "study:tools")) return <ToolsGate tool="research" viewer={viewer} />;
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const b = await getBibliography(Number(id), viewer.id, "research");
  if (!b) notFound();
  const qid = Number(b.raw.queryId);
  const leftOut: LeftOut[] = qid ? (((await withSql((sql) => sql.unsafe("select left_out from research_queries where id = $1", [qid]))) as unknown as { left_out: LeftOut[] }[])[0]?.left_out ?? []) : [];
  const groups = researchGroups(b.entries.map((e) => ({ ...e, included: true })));
  const on = new Set(b.entries.filter((e) => e.included).map((e) => e.id));
  const n = on.size;
  return (
    <div className="wrap page">
      <p className="eye">Study · Research bibliography</p>
      <h1 className="h1">{b.title}</h1>
      <ol className="steps" aria-label="Steps"><li>Set the theme</li><li className="is-on">Review the draft</li><li>Make the document</li></ol>
      <p className="ed-prov"><strong>Draft</strong> · {b.entries.length} entries, all checked against a catalogue record. {leftOut.length} left out.</p>
      <form action={saveSelection}>
        <input type="hidden" name="id" value={b.id} />
        {b.entries.map((e) => <input key={e.id} type="hidden" name="all" value={e.id} />)}
        {groups.length === 0 && <p>Nothing was found for this theme in the catalogues. Try a shorter or more specific word, or add a language.</p>}
        {groups.map((g) => (
          <section key={g.heading} aria-label={g.heading}>
            <h2 className="h3">{g.heading} <span className="meta">· {g.entries.length}</span></h2>
            <ul className="anth__items" style={{ listStyle: "none", paddingLeft: 0 }}>
              {g.entries.map((e) => {
                const [label, cls] = TAG[e.matchedBy];
                return (
                  <li key={e.id}>
                    <label className="anth__opt"><input type="checkbox" name="on" value={e.id} defaultChecked={on.has(e.id)} /> <span className={cls}>{label}</span></label>
                    <p style={{ margin: "4px 0 2px", paddingLeft: "1.5em", textIndent: "-1.5em" }}>{plain(cite(e.src, b.style))}{e.src.kind === "translation" && e.matchedBy === "visarga" ? "" : ""}</p>
                    {e.why && <p className="meta">Why it&rsquo;s here: {e.why}</p>}
                    {e.linked.length > 0 && <p className="meta">↳ {bearsOnTitle(e)}</p>}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        {b.entries.length > 0 && <p><button type="submit" className="btn btn-outline">Save my selection ({n} ticked)</button></p>}
      </form>
      {leftOut.length > 0 && (
        <details className="ed-prov">
          <summary>Left out: {leftOut.length} entries we couldn&rsquo;t verify</summary>
          <ul>{leftOut.slice(0, 80).map((l, i) => <li key={i}>{l.title.slice(0, 140)} <span className="meta">· {l.reason}</span></li>)}</ul>
        </details>
      )}
      <p className="meta"><strong>What it can&rsquo;t do:</strong> recent articles, scholarship in other languages and manuscripts may be missing. † marks entries found on subject headings alone: read them before you cite them.</p>
      <p className="joinband__actions">
        {n > 0 && <a href={`/study/research/${b.id}/download?format=docx`} className="btn btn-gold">Make the document (Word)</a>}
        {n > 0 && <a href={`/study/research/${b.id}/download?format=md`} className="btn btn-outline">Markdown</a>}
        {n > 0 && <a href={`/study/research/${b.id}/download?format=bib`} className="btn btn-outline">BibTeX</a>}
        {n > 0 && <a href={`/study/research/${b.id}/download?format=ris`} className="btn btn-outline">RIS</a>}
      </p>
      <form action={turnIntoAnnotated}><input type="hidden" name="id" value={b.id} /><button type="submit" className="btn btn-outline">Turn the ticked entries into an annotated bibliography</button></form>
      <p><Link href="/study/research">Make another</Link> · <Link href="/study/documents?tab=research">Your documents</Link></p>
    </div>
  );
}
