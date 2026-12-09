import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { currentViewer } from "../../../../../lib/access";
import { collate, readingsAt } from "../../../../../lib/editions/collate";
import { editedText, loadChoices, needsChoice, progress, stateOf } from "../../../../../lib/editions/readings";
import { getProject, projectTexts } from "../../../../../lib/editions/workbench";
import { StepBar } from "../../../../../components/editions/StepBar";
import { chooseReading } from "../../actions";

export const metadata: Metadata = { title: "Readings" };
export const dynamic = "force-dynamic";
const PAGE = 15;

export default async function Readings({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ base?: string; from?: string }> }) {
  const { id } = await params;
  const viewer = await currentViewer();
  if (!viewer || !/^\d+$/.test(id)) notFound();
  const p = await getProject(Number(id), viewer.id);
  if (!p) notFound();
  const sp = await searchParams;
  const c = collate(await projectTexts(p.id, viewer.id), sp.base);
  const saved = c ? await loadChoices(p.id, viewer.id, c.base) : [];
  const loci = c ? c.columns.filter(needsChoice) : [];
  const pr = c ? progress(c, saved) : null;
  const from = Math.max(0, Math.floor(Number(sp.from) || 0));
  const by = new Map(saved.map((s) => [s.position, s]));
  return (
    <div className="wb">
      <p className="eye"><Link href="/editions/workbench">Workbench</Link> / <Link href={`/editions/workbench/${p.id}`}>{p.title}</Link> / Readings</p>
      <h1 className="h2">Readings</h1>
      <StepBar project={p.id} current={4} />
      {!c || !pr ? <p>Choosing readings needs a collation: at least two witnesses with a transcription. <Link href={`/editions/workbench/${p.id}`}>Back to the project</Link>.</p> : (
        <>
          <p>{pr.chosen} of {pr.total} places decided{pr.stale > 0 && <> · {pr.stale} to look at again because the collation changed</>}. <progress value={pr.chosen} max={Math.max(pr.total, 1)} aria-label="Places decided" /></p>
          <div className="wb-edited" aria-label="The edited text so far">
            <p className="eye">Edited text so far · against base {c.base}</p>
            <p lang="sa" className="wb-edited__text">{editedText(c, saved).map((w, i) => <span key={i} className={`e-${w.state}`}>{w.text} </span>)}</p>
            <p className="meta">Gold: not yet decided (the base word is shown only as a placeholder). Choices belong to you; nothing is chosen automatically.</p>
          </div>
          {loci.length === 0 && <p>The witnesses differ only in orthography, so there is nothing to choose.</p>}
          {loci.slice(from, from + PAGE).map((col) => {
            const readings = readingsAt(col, true);
            const s = by.get(col.index);
            const st = stateOf(col, s);
            return (
              <form key={col.index} id={`l${col.index}`} action={chooseReading} className={`ed-work wb-locus is-${st}`}>
                <input type="hidden" name="project" value={p.id} /><input type="hidden" name="base" value={c.base} />
                <input type="hidden" name="position" value={col.index} /><input type="hidden" name="baseWord" value={col.base ?? ""} /><input type="hidden" name="from" value={from} />
                <h2 className="h3">{col.label === "+" ? "An addition" : `Word ${col.label}`} <span className="meta">{st === "chosen" ? "decided" : st === "stale" ? "check again" : "open"}</span></h2>
                {readings.map((r) => (
                  <label key={r.text} className="wb-opt">
                    <input type="radio" name="chosen" value={r.text} defaultChecked={st === "chosen" && s?.chosen === r.text} required />
                    <span lang="sa" className={`k-${r.kind}`}>{r.text}</span> <span className="sig">{r.sigla.join(" ")}</span>
                  </label>
                ))}
                <label>Why this reading (kept for the apparatus)<input name="note" defaultValue={st === "chosen" ? s?.note : ""} maxLength={2000} /></label>
                <p><button type="submit" className="btn btn-indigo">Choose</button></p>
              </form>
            );
          })}
          <p>
            {from > 0 && <Link href={`/editions/workbench/${p.id}/readings?base=${c.base}&from=${Math.max(0, from - PAGE)}`}>‹ Previous</Link>}{from > 0 && from + PAGE < loci.length && " · "}
            {from + PAGE < loci.length && <Link href={`/editions/workbench/${p.id}/readings?base=${c.base}&from=${from + PAGE}`}>Next ›</Link>}
          </p>
          <p className="meta">Your choices and notes feed the <Link href={`/editions/workbench/${p.id}/apparatus`}>apparatus</Link>. The <Link href={`/editions/workbench/${p.id}/stemma`}>stemma</Link> can help you judge between readings.</p>
        </>
      )}
    </div>
  );
}
