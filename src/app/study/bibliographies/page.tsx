import type { Metadata } from "next";
import Link from "next/link";
import { canAccess, currentViewer } from "../../../lib/access";
import { ToolsGate } from "../../../components/study/ToolsGate";
import { myBibliographies } from "../../../lib/bibliography";
import { newBibliography } from "./actions";

export const metadata: Metadata = { title: "Annotated bibliography" };
export const dynamic = "force-dynamic";

export default async function Bibliographies() {
  const viewer = await currentViewer();
  if (!viewer || !canAccess(viewer, "study:tools")) return <ToolsGate tool="annotated" viewer={viewer} />;
  const mine = await myBibliographies(viewer.id);
  return (
    <div className="wrap page">
      <p className="eye">Study · Annotated bibliography</p>
      <h1 className="h1">Annotated bibliography</h1>
      <p className="lead">A list of sources with a note on each. Add the Visarga texts, paste BibTeX, or type a source in; then write your notes and download it.</p>
      <form action={newBibliography} className="anth__form">
        <label>Title<input name="title" className="anth__wide" maxLength={200} placeholder="Spanda: a reading list" /></label>
        <p><button type="submit" className="btn btn-gold">Start a bibliography</button></p>
      </form>
      {mine.length > 0 && (
        <>
          <h2 className="h3">Your bibliographies</h2>
          <ul className="plain-list">{mine.map((m) => <li key={m.id}><Link href={`/study/bibliographies/${m.id}`}>{m.title}</Link> <span className="meta">· {m.n} source{m.n === 1 ? "" : "s"}</span></li>)}</ul>
        </>
      )}
    </div>
  );
}
