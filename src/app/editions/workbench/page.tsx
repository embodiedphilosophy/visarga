import type { Metadata } from "next";
import Link from "next/link";
import { currentViewer } from "../../../lib/access";
import { FREE_PROJECTS, listProjects } from "../../../lib/editions/workbench";
import { SITE } from "../../../lib/site";
import { startProject } from "./actions";

export const metadata: Metadata = { title: "Workbench" };
export const dynamic = "force-dynamic";

export default async function Workbench({ searchParams }: { searchParams: Promise<{ limit?: string }> }) {
  const viewer = await currentViewer();
  const sp = await searchParams;
  if (!viewer) {
    return (
      <div className="wrap page">
        <p className="eye">Visarga Editions · Workbench</p>
        <h1 className="h1">Make an edition</h1>
        <p className="lead">Gather the witnesses of a work, transcribe them, and prepare them for collation. The Finder and the tools are free; sign in to keep your projects.</p>
        <p><Link href="/account" className="btn btn-indigo">Sign in</Link> <Link href="/editions" className="btn btn-outline">Find witnesses first</Link></p>
      </div>
    );
  }
  const projects = await listProjects(viewer.id);
  const atLimit = !viewer.isMember && projects.length >= FREE_PROJECTS;
  return (
    <div className="wrap page">
      <p className="eye">Visarga Editions · Workbench</p>
      <h1 className="h1">Your edition projects</h1>
      <p className="lead">A project is a set of witnesses of one work. Add witnesses from the Finder, give each a siglum, transcribe them, and the project shows what is missing before it can be collated.</p>
      {(sp.limit || atLimit) && <p className="ed-prov">The free plan keeps {FREE_PROJECTS} projects. Your projects stay open; <Link href="/join">join for ${SITE.prices.memberYear} a year</Link> to start more.</p>}
      {projects.length > 0 && (
        <table className="wb-table">
          <thead><tr><th>Project</th><th>Work</th><th>Witnesses</th><th><span className="sr-only">Open</span></th></tr></thead>
          <tbody>{projects.map((p) => <tr key={p.id}><td><Link href={`/editions/workbench/${p.id}`}>{p.title}</Link></td><td>{p.workTitle ?? "—"}</td><td>{p.witnesses}</td><td><Link href={`/editions/workbench/${p.id}`}>Open</Link></td></tr>)}</tbody>
        </table>
      )}
      {!atLimit && (
        <form action={startProject} className="ed-form">
          <label>Name a new project<input name="title" maxLength={200} placeholder="Spandakārikā 1.1–1.10" /></label>
          <p><button type="submit" className="btn btn-indigo">Start project</button> <Link href="/editions" className="btn btn-outline">Find witnesses</Link></p>
        </form>
      )}
    </div>
  );
}
