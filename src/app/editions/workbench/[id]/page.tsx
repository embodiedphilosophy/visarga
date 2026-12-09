import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { currentViewer } from "../../../../lib/access";
import { getProject, readiness } from "../../../../lib/editions/workbench";
import { StepBar } from "../../../../components/editions/StepBar";
import { witnessAction } from "../actions";

export const metadata: Metadata = { title: "Project" };
export const dynamic = "force-dynamic";
const STATUS = { none: "None", "in progress": "In progress", reviewed: "Reviewed" } as const;

export default async function ProjectPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ taken?: string }> }) {
  const { id } = await params;
  const viewer = await currentViewer();
  if (!viewer || !/^\d+$/.test(id)) notFound();
  const p = await getProject(Number(id), viewer.id);
  if (!p) notFound();
  const sp = await searchParams;
  const r = readiness(p.witnesses.map((w) => ({ id: w.id, siglum: w.siglum, status: w.status, hasText: w.lines > 0 })));
  return (
    <div className="wb">
      <p className="eye"><Link href="/editions/workbench">Workbench</Link> / {p.title}</p>
      <h1 className="h2">{p.title}</h1>
      <StepBar project={p.id} current={0} />
      <div className="wb-grid">
        <section aria-label="Witnesses">
          {sp.taken && <p className="ed-prov">That siglum is already used in this project, or empty.</p>}
          {p.witnesses.length === 0 ? <p>No witnesses yet. <Link href={p.work ? `/editions/search?q=${encodeURIComponent(p.work.title)}` : "/editions"}>Find witnesses</Link> and use “Add to project” on a record.</p> : (
            <table className="wb-table" id="transcribe">
              <thead><tr><th>Siglum</th><th>Witness</th><th>Script · material</th><th>Images</th><th>Transcription</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>{p.witnesses.map((w) => (
                <tr key={w.id}>
                  <td>
                    <form action={witnessAction} className="wb-sig">
                      <input type="hidden" name="project" value={p.id} /><input type="hidden" name="pw" value={w.id} /><input type="hidden" name="op" value="siglum" />
                      <input name="siglum" defaultValue={w.siglum} maxLength={8} aria-label={`Siglum for ${w.shelfmark}`} className="wb-sig__in" />
                    </form>
                  </td>
                  <td><Link href={`/editions/witness/${w.witnessId}`}>{w.repository}, {w.shelfmark}</Link></td>
                  <td>{[w.script, w.material].filter(Boolean).join(" · ") || "—"}</td>
                  <td>{w.images ? <span className="ed-tag ed-tag--images">Images</span> : "no images"}</td>
                  <td>{STATUS[w.status]}{w.lines > 0 && ` · ${w.lines} lines`}</td>
                  <td>
                    <Link href={`/editions/workbench/${p.id}/transcribe/${w.id}`}>{w.status === "none" ? "Transcribe" : "Open"}</Link>{" "}
                    <form action={witnessAction} style={{ display: "inline" }}><input type="hidden" name="project" value={p.id} /><input type="hidden" name="pw" value={w.id} /><input type="hidden" name="op" value="remove" /><button type="submit" className="linklike">Remove</button></form>
                  </td>
                </tr>
              ))}</tbody>
            </table>
          )}
          <p className="meta">Sigla belong to this project. Change one and press Enter.</p>
        </section>
        <aside aria-label="Before you can collate">
          <div className="ed-work">
            <h2 className="h3">Before you can collate</h2>
            <p>{r.ready} of {r.total} witnesses ready</p>
            <progress value={r.ready} max={Math.max(r.total, 1)} aria-label="Witnesses ready" />
            {!r.canCollate && p.witnesses.filter((w) => w.lines > 0).length >= 2 && <p><Link href={`/editions/workbench/${p.id}/collate`}>Collate what is transcribed so far</Link></p>}
            {r.missing.length > 0 && <ul className="plain-list">{r.missing.map((m) => <li key={m}>{m}</li>)}</ul>}
            {r.canCollate && <p><strong>Ready.</strong> <Link href={`/editions/workbench/${p.id}/collate`}>Collate the witnesses</Link>.</p>}
          </div>
          <div className="wb-lesson"><p className="eye">School · Module 4</p><h2 className="h3">Diplomatic transcription</h2><p>Transcribe exactly as the scribe wrote.</p><Link href="/editions/school/creating-critical-editions/module-4">Open the lesson →</Link></div>
        </aside>
      </div>
    </div>
  );
}
