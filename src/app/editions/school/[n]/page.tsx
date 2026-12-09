import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { currentViewer } from "../../../../lib/access";
import { canOpen, lessonText, moduleByNumber, modules } from "../../../../lib/editions/school";
import { SITE } from "../../../../lib/site";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ n: string }> }): Promise<Metadata> {
  const m = moduleByNumber(Number((await params).n));
  return { title: m ? `Module ${m.n}: ${m.title}` : "School of Editing" };
}

export default async function Module({ params }: { params: Promise<{ n: string }> }) {
  const n = Number((await params).n);
  const m = Number.isInteger(n) ? moduleByNumber(n) : null;
  if (!m) notFound();
  const viewer = await currentViewer();
  const open = canOpen(m, !!viewer?.isMember);
  const lesson = open ? lessonText(m.n) : null;
  const all = modules();
  return (
    <div className="wrap page wb-school">
      <aside aria-label="Modules">
        <p className="eye"><Link href="/editions/school">School of Editing</Link></p>
        <ol className="plain-list">{all.map((x) => <li key={x.n}>{x.n === m.n ? <strong>{x.n}. {x.title}</strong> : <Link href={`/editions/school/${x.n}`}>{x.n}. {x.title}</Link>}{x.free && " (free)"}</li>)}</ol>
      </aside>
      <main>
        <p className="eye">Module {m.n}</p>
        <h1 className="h1">{m.title}</h1>
        {m.aim && <p className="lead">{m.aim}</p>}
        {!open ? (
          <>
            <p>Modules 2–10 come with membership.</p>
            <p className="joinband__actions"><Link href="/join" className="btn btn-gold">Join · ${SITE.prices.memberYear} a year</Link>{!viewer && <Link href="/account" className="btn btn-outline">Sign in</Link>}</p>
          </>
        ) : lesson ? (
          lesson.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)
        ) : (
          <p>This lesson is being written by the editors and has not been published yet. When it is, it will appear here and beside the matching step in the <Link href="/editions/workbench">Workbench</Link>.</p>
        )}
        <p><Link href="/editions/workbench" className="btn btn-outline">Back to the Workbench</Link></p>
      </main>
    </div>
  );
}
