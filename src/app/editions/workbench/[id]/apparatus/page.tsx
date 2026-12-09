import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { currentViewer } from "../../../../../lib/access";
import { checks, entries, line, type Form } from "../../../../../lib/editions/apparatus";
import { collate } from "../../../../../lib/editions/collate";
import { editedText, loadChoices } from "../../../../../lib/editions/readings";
import { getProject, projectTexts } from "../../../../../lib/editions/workbench";
import { StepBar } from "../../../../../components/editions/StepBar";

export const metadata: Metadata = { title: "Apparatus" };
export const dynamic = "force-dynamic";

export default async function Apparatus({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ form?: string; base?: string }> }) {
  const { id } = await params;
  const viewer = await currentViewer();
  if (!viewer || !/^\d+$/.test(id)) notFound();
  const p = await getProject(Number(id), viewer.id);
  if (!p) notFound();
  const sp = await searchParams;
  const form: Form = sp.form === "positive" ? "positive" : "negative";
  const c = collate(await projectTexts(p.id, viewer.id), sp.base);
  const saved = c ? await loadChoices(p.id, viewer.id, c.base) : [];
  const ck = c ? checks(c, saved) : null;
  const es = c ? entries(c, saved) : [];
  const other: Form = form === "negative" ? "positive" : "negative";
  const q = (f: Form) => `/editions/workbench/${p.id}/apparatus?form=${f}${sp.base ? `&base=${encodeURIComponent(sp.base)}` : ""}`;
  return (
    <div className="wb">
      <p className="eye"><Link href="/editions/workbench">Workbench</Link> / <Link href={`/editions/workbench/${p.id}`}>{p.title}</Link> / Apparatus</p>
      <h1 className="h2">Apparatus</h1>
      <StepBar project={p.id} current={5} />
      {!c || !ck ? <p>The apparatus needs a collation and your readings. <Link href={`/editions/workbench/${p.id}`}>Back to the project</Link>.</p> : (
        <div className="wb-grid">
          <section aria-label="Page preview" className="wb-page">
            <p className="eye">{p.title}</p>
            <p lang="sa" className="wb-page__text">{editedText(c, saved).map((w, i) => <span key={i} className={w.state === "open" || w.state === "stale" ? "e-open" : undefined}>{w.text} </span>)}</p>
            <hr />
            {es.length === 0 ? <p className="meta">No readings chosen yet. <Link href={`/editions/workbench/${p.id}/readings`}>Choose readings</Link>.</p> : (
              <ol className="wb-app" lang="sa">{es.map((e) => <li key={e.position}><span className="meta">{e.label}</span> {line(e, form)}</li>)}</ol>
            )}
            <hr />
            <p className="meta"><strong>Sigla.</strong> {p.witnesses.map((w) => `${w.siglum}: ${w.repository}, ${w.shelfmark}`).join("; ")}</p>
            <p className="meta">Orthographic variants (nasals and anusvāra, b/v, doubling after r) are not listed here; they belong in the introduction.</p>
          </section>
          <aside aria-label="Form and checks">
            <div className="ed-work">
              <h2 className="h3">Form</h2>
              <p><strong>{form === "negative" ? "Negative" : "Positive"}</strong> · <Link href={q(other)}>{other === "negative" ? "Negative" : "Positive"} instead</Link></p>
              <p className="meta">Negative lists only the witnesses that differ from the lemma. Positive also names those that have it. Conventions: lemma ] variants sigla; om. omitted; add. added.</p>
            </div>
            <div className="ed-work">
              <h2 className="h3">Checks before export</h2>
              <ul className="plain-list">
                <li>{ck.open === 0 ? "✓ Every place has a reading" : <><span className="k-subst">{ck.open} place{ck.open === 1 ? "" : "s"} without a reading</span> · <Link href={`/editions/workbench/${p.id}/readings`}>decide</Link></>}</li>
                {ck.stale > 0 && <li><span className="k-subst">{ck.stale} to look at again</span></li>}
                <li>{ck.noNote === 0 ? "✓ Every choice has a note" : <span className="k-subst">{ck.noNote} choice{ck.noNote === 1 ? " has" : "s have"} no note</span>} <span className="meta">(a warning only)</span></li>
                <li>✓ Every siglum is listed</li>
              </ul>
              <h2 className="h3">Export</h2>
              {ck.ready ? <p><a className="btn btn-indigo" href={`/editions/workbench/${p.id}/apparatus/tei${sp.base ? `?base=${encodeURIComponent(sp.base)}` : ""}`}>TEI XML</a></p> : <p className="meta">Export opens when every place has a reading.</p>}
              <p className="meta">A web edition and LaTeX in Visarga house style are still to be built.</p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
