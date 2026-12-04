import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { currentViewer } from "../../../../../lib/access";
import { getDraft } from "../../../../../lib/drafts";
import { parseStandard } from "../../../../../import/standard";
import { stdKeys } from "../../../../../components/reader/standard";
import { deleteDraftAction, publishAction } from "../../../actions";

export const metadata: Metadata = { title: "Draft", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function DraftPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const v = await currentViewer();
  if (!v?.isEditor) notFound();
  const { id } = await params;
  const d = await getDraft(Number(id));
  if (!d) notFound();
  const sp = await searchParams;
  const ok = d.report.issues.length === 0 && d.report.parsed;
  let first = "";
  let count = 0;
  let divisions: string[] = [];
  let front: string[] = [];
  if (d.report.parsed) {
    try {
      const std = parseStandard(d.markdown, d.unit);
      const keys = stdKeys(std);
      first = std.units.length ? String(std.units[0].n) : keys[0];
      count = std.units.length;
      divisions = std.divisions.map((x) => `${x.title} (${x.from}–${x.to})`);
      front = keys.filter((k) => k.startsWith("front/") || k.startsWith("back/"));
    } catch { /* the report already says what is wrong */ }
  }
  return (
    <div className="wrap page desk">
      <p className="eye"><Link href="/desk">Desk</Link> · Draft {d.id}</p>
      <h1 className="h1">{d.title}</h1>
      <p className="meta">For <strong>{d.text_slug}</strong> · uploaded by {d.created_by} · {(d.report.bytes / 1024).toFixed(0)} KB</p>
      {sp.error && <p role="alert" className="notice">{sp.error}</p>}

      <h2 className="h2">What the importer found</h2>
      {d.report.summary ? <p>{d.report.summary}.</p> : <p>The manuscript could not be read.</p>}
      {divisions.length > 0 && <ul className="plain-list">{divisions.map((x) => <li key={x}>{x}</li>)}</ul>}
      {front.length > 0 && <p className="meta">Pages from front and back matter: {front.join(", ")}. The title page and copyright page are not published.</p>}

      <h2 className="h2">{ok ? "No problems found" : `${d.report.issues.length} problem${d.report.issues.length === 1 ? "" : "s"} to fix`}</h2>
      {d.report.issues.length > 0 && (
        <ul className="plain-list">{d.report.issues.map((i, k) => <li key={k}>line {i.line}: {i.message}</li>)}</ul>
      )}
      {!ok && <p className="meta">Fix these in your file and upload it again. A draft that has problems cannot be published.</p>}

      {first && (
        <p><Link className="btn btn-outline" href={`/desk/drafts/${d.id}/preview/${first}`}>Preview on the site’s pages ({count} {d.unit.toLowerCase()}s)</Link></p>
      )}

      <form action={publishAction} className="deskform">
        <input type="hidden" name="id" value={d.id} />
        <label>Version label
          <input name="version" defaultValue="v0.1" maxLength={20} />
        </label>
        <button className="btn btn-gold" disabled={!ok}>Publish as {d.text_slug}</button>
        <p className="meta">Publishing makes the text readable by everyone at /t/{d.text_slug}. The reading, loci and commentary follow the same open and members’ rules as every other text. Publishing again replaces the previous version.</p>
      </form>
      <form action={deleteDraftAction}><input type="hidden" name="id" value={d.id} /><button className="linklike">Delete this draft</button></form>
    </div>
  );
}
