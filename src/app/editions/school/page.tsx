import type { Metadata } from "next";
import Link from "next/link";
import { modules } from "../../../lib/editions/school";
import { SLUG, course } from "../../../lib/editions/rsas";

export const metadata: Metadata = { title: "School of Editing" };

export default function School() {
  return (
    <div className="wrap page">
      <p className="eye">Visarga Editions · School of Editing</p>
      <h1 className="h1">Creating critical editions</h1>
      <p className="lead">Ten modules that follow the Workbench step by step. The first is free; the others come with membership. Each lesson opens beside the step you are working on.</p>
      <ol className="plain-list">
        {modules().map((m) => (
          <li key={m.n}><Link href={`/editions/school/${m.n}`}><strong>{m.n}. {m.title}</strong></Link>{m.free && <> <span className="ed-tag ed-tag--images">Free</span></>}{m.aim && <><br /><span className="meta">{m.aim}</span></>}</li>
        ))}
      </ol>
      <p className="meta">Lessons are written by the editors and added one at a time.</p>
      <h2 className="h2">Reading South Asian Scripts</h2>
      <p className="lead">{course().overview}</p>
      <p><Link href={`/editions/school/${SLUG}`} className="btn btn-indigo">Open the course</Link></p>
    </div>
  );
}
