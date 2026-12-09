import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { currentViewer } from "../../../../../../lib/access";
import { getTranscription } from "../../../../../../lib/editions/workbench";
import { showsImages } from "../../../../../../lib/editions/finder";
import { safeManifest } from "../../../../../../lib/editions/iiif";
import { IiifViewer } from "../../../../../../components/editions/IiifViewer";
import { StepBar } from "../../../../../../components/editions/StepBar";
import { saveLines } from "../../../actions";

export const metadata: Metadata = { title: "Transcribe" };
export const dynamic = "force-dynamic";

export default async function Transcribe({ params, searchParams }: { params: Promise<{ id: string; pw: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { id, pw } = await params;
  const viewer = await currentViewer();
  if (!viewer || !/^\d+$/.test(id) || !/^\d+$/.test(pw)) notFound();
  const t = await getTranscription(Number(pw), viewer.id);
  if (!t || t.projectId !== Number(id)) notFound();
  const sp = await searchParams;
  const w = t.witness;
  const images = showsImages({ manifestUrl: w.manifestUrl, leaves: w.leaves, tier: w.images ? "open" : "restricted" });
  return (
    <div className="wb">
      <p className="eye"><Link href="/editions/workbench">Workbench</Link> / <Link href={`/editions/workbench/${t.projectId}`}>Project</Link> / {t.siglum}</p>
      <h1 className="h2"><span className="ed-mark">{t.siglum}</span> {w.repository}, {w.shelfmark}</h1>
      <StepBar project={t.projectId} current={1} />
      <div className="wb-split">
        <section aria-label="Images" className="ed-viewer">
          {images ? <IiifViewer manifest={safeManifest(w.manifestUrl) ?? undefined} leaves={w.leaves?.length ? w.leaves : undefined} /> : <p>No images are online for this witness. Transcribe from a copy you have, or from the library&rsquo;s own site.</p>}
        </section>
        <section aria-label="Transcription">
          <form action={saveLines} className="ed-form">
            <input type="hidden" name="project" value={t.projectId} /><input type="hidden" name="pw" value={t.pwId} />
            <label>Diplomatic transcription, one line of the leaf per line here
              <textarea name="text" defaultValue={t.text} rows={18} spellCheck={false} lang="sa" className="wb-text" />
            </label>
            <p className="meta">Keep the scribe&rsquo;s spellings; do not normalise. Mark a gap as [gap], an unclear reading as [?…?], a correction as ac(…) pc(…). An empty line keeps the line numbers matching the leaf. Changing the text after review needs review again.</p>
            <p>
              <button type="submit" name="op" value="save" className="btn btn-outline">Save</button>{" "}
              <button type="submit" name="op" value="review" className="btn btn-indigo">Save and mark as reviewed</button>
            </p>
            {sp.saved && <p role="status">Saved.</p>}
            {t.reviewed && <p role="status"><span className="ed-tag ed-tag--images">Reviewed</span></p>}
          </form>
        </section>
      </div>
    </div>
  );
}
