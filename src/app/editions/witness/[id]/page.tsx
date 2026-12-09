import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { showsImages, witnessRecord } from "../../../../lib/editions/finder";
import { IiifViewer } from "../../../../components/editions/IiifViewer";
import { safeManifest } from "../../../../lib/editions/iiif";
import { reportCorrection } from "../../actions";
import { currentViewer } from "../../../../lib/access";
import { listProjects } from "../../../../lib/editions/workbench";
import { addToProject } from "../../workbench/actions";
import { Tags } from "../../../../components/editions/Tags";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ id: string }>; searchParams: Promise<{ reported?: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const w = /^\d+$/.test((await params).id) ? await witnessRecord(Number((await params).id)) : null;
  return { title: w ? `${w.repository}, ${w.shelfmark}` : "Witness" };
}

export default async function Witness({ params, searchParams }: P) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const w = await witnessRecord(Number(id));
  if (!w) notFound();
  const sp = await searchParams;
  const viewer = await currentViewer();
  const projects = viewer ? await listProjects(viewer.id) : [];
  const images = showsImages(w);
  const cite = `${w.repository}, ${w.shelfmark}. ${w.work.title} (${w.work.panditId}). Visarga Editions, witness ${w.id}.`;
  return (
    <div className="ed-record">
      <section aria-label="Images">
        <div className="ed-viewer">
          {images && (w.leaves?.length || safeManifest(w.manifestUrl))
            ? <IiifViewer manifest={safeManifest(w.manifestUrl) ?? undefined} leaves={w.leaves?.length ? w.leaves : undefined} />
            : <p>{w.tier === "closed" ? "This library does not allow its images to be shown. The existence of the manuscript is recorded here." : w.tier === "images_on_request" ? "Images are available from the library on request." : "No images are online for this witness."}</p>}
        </div>
        {w.rights && <p className="meta">{w.rights}</p>}
      </section>
      <section aria-label="Record">
        <p className="eye"><Link href={`/editions/search?q=${encodeURIComponent(w.work.title)}`}>{w.work.title}</Link> · {w.work.panditId}</p>
        <h1 className="h2"><span className="ed-mark">{w.shelfmark}</span></h1>
        <p><Tags w={w} /></p>
        <dl className="ed-facts">
          <dt>Repository</dt><dd>{w.repositoryUrl ? <a href={w.repositoryUrl}>{w.repository}</a> : w.repository}{w.repositoryPlace && `, ${w.repositoryPlace}`}</dd>
          {w.script && <><dt>Script</dt><dd>{w.script}</dd></>}
          {w.material && <><dt>Material</dt><dd>{w.material}</dd></>}
          {w.dateText && <><dt>Date</dt><dd>{w.dateText}</dd></>}
          {w.folios && <><dt>Folios</dt><dd>{w.folios}</dd></>}
          {w.size && <><dt>Size</dt><dd>{w.size}</dd></>}
        </dl>
        {w.provenanceNote && <aside className="ed-prov"><strong>Provenance.</strong> {w.provenanceNote}</aside>}
        {w.sources.length > 0 && (
          <>
            <h2 className="h3">Source</h2>
            <ul className="plain-list">{w.sources.map((s, i) => <li key={i}>{s.url ? <a href={s.url}>{s.catalogue}</a> : s.catalogue}{s.page && `, ${s.page}`}</li>)}</ul>
          </>
        )}
        <h2 className="h3">Cite this record</h2>
        <p className="ed-mark">{cite}</p>
        {viewer ? (
          <form action={addToProject} className="ed-form">
            <input type="hidden" name="witness" value={w.id} /><input type="hidden" name="title" value={w.work.title} />
            <label>Add to project
              <select name="project" defaultValue={projects[0]?.id ?? ""}>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                <option value="">A new project for {w.work.title}</option>
              </select>
            </label>
            <p><button type="submit" className="btn btn-indigo">Add to project</button></p>
          </form>
        ) : <p><Link href="/account" className="btn btn-outline">Sign in to add to a project</Link></p>}
        <details>
          <summary>Report a correction</summary>
          {sp.reported ? <p>Thank you. We will check it against the catalogue.</p> : (
            <form action={reportCorrection} className="ed-form">
              <input type="hidden" name="witness" value={w.id} />
              <label>What is wrong?<textarea name="message" required maxLength={2000} /></label>
              <p><button type="submit" className="btn btn-indigo">Send</button></p>
            </form>
          )}
        </details>
      </section>
    </div>
  );
}
