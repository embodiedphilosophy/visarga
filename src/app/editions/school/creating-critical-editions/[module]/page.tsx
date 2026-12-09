import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { currentViewer } from "../../../../../lib/access";
import { SCHOOL_SLUG, canOpen, figures, lesson, moduleByNumber, modules } from "../../../../../lib/editions/school";
import { doneModules } from "../../../../../lib/editions/school-progress";
import { parseModule, showPlaceholders } from "../../../../../lib/editions/rsas";
import { SITE } from "../../../../../lib/site";
import { CourseNav } from "../../../../../components/editions/CourseNav";
import { LessonBody } from "../../../../../components/editions/Lesson";
import { markLesson } from "../../actions";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ module: string }> }): Promise<Metadata> {
  const m = moduleByNumber(parseModule((await params).module) ?? NaN);
  return { title: m ? `Module ${m.n}: ${m.title}` : "School of Editing" };
}

/** Pull "Title." out of "**Title.** rest" for the exercise card. */
const split = (s: string) => { const m = /^\*\*(.+?)\*\*\s*(.*)$/s.exec(s); return m ? { head: m[1], rest: m[2] } : { head: "", rest: s }; };
const plain = (s: string) => s.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(.+?)\*/g, "$1").replace(/`(.+?)`/g, "$1");

export default async function Module({ params }: { params: Promise<{ module: string }> }) {
  const n = parseModule((await params).module) ?? NaN;
  const m = Number.isInteger(n) ? moduleByNumber(n) : null;
  if (!m) notFound();
  const viewer = await currentViewer();
  const open = canOpen(m, !!viewer?.isMember);
  const L = open ? lesson(m.n) : null;
  const meta = lesson(m.n);
  const done = viewer && process.env.DATABASE_URL ? await doneModules(viewer.id, SCHOOL_SLUG).catch(() => []) : [];
  const items = modules().map((x) => ({ n: x.n, title: x.title, free: x.free, href: `/editions/school/${SCHOOL_SLUG}/module-${x.n}` }));
  const ex = L ? split(L.exercise) : null;
  const staging = showPlaceholders();
  return (
    <div className="rs">
      <div className="rs-grid">
        <CourseNav items={items} current={m.n} done={done} signedIn={!!viewer} crumb={<><Link href="/editions/school">School</Link> / <Link href={`/editions/school/${SCHOOL_SLUG}`}>Creating Critical Editions</Link></>} />
        <div className="rs-main">
          <p className="eye">Module {m.n}</p>
          <h1>{m.title}</h1>
          {(meta?.standfirst ?? m.aim) && <p className="lead">{meta?.standfirst ?? m.aim}</p>}
          {!open ? (
            <div className="rs-cols"><div>
              <p className="rs-text">Modules 2–10 come with membership.</p>
              <p className="joinband__actions"><Link href="/join" className="btn btn-gold">Join · ${SITE.prices.memberYear} a year</Link>{!viewer && <Link href="/account" className="btn btn-outline">Sign in</Link>}</p>
            </div></div>
          ) : !L ? (
            <div className="rs-cols"><div><p className="rs-text">This lesson has not been published yet.</p></div></div>
          ) : (
            <div className="rs-cols">
              <div className="rs-col">
                {staging && <div className="rs-video rs-video--soon" role="note"><span className="rs-video__cap">Video not recorded yet · lesson text below</span></div>}
                <LessonBody md={L.lesson} figures={figures().filter((f) => f.id.startsWith(`${m.n}.`))} staging={staging} />
                {viewer && (
                  <form action={markLesson} className="rs-finish">
                    <input type="hidden" name="module" value={m.n} />
                    {done.includes(m.n) ? <><input type="hidden" name="done" value="0" /><button type="submit" className="btn btn-outline">✓ Finished · mark as not finished</button></> : <><input type="hidden" name="done" value="1" /><button type="submit" className="btn btn-indigo">Mark module as finished</button></>}
                  </form>
                )}
                {!viewer && <p className="meta"><Link href="/account">Sign in</Link> to keep track of the modules you finish.</p>}
                <p className="rs-pager">{m.n > 1 && <Link href={`/editions/school/${SCHOOL_SLUG}/module-${m.n - 1}`}>← Module {m.n - 1}</Link>}{m.n < 10 && <Link href={`/editions/school/${SCHOOL_SLUG}/module-${m.n + 1}`}>Module {m.n + 1} →</Link>}</p>
              </div>
              <aside aria-label="Worked example, key terms and exercise">
                <div className="ed-work rs-card">
                  <p className="eye">Worked example</p>
                  <p className="rs-card__t">{plain(L.workedExample)}</p>
                </div>
                <div className="ed-work rs-card">
                  <p className="eye">Key terms</p>
                  <dl className="rs-terms">{L.keyTerms.split(/\n+/).filter(Boolean).map((t, i) => { const s = split(t.replace(/^- /, "")); return <div key={i}><dt>{s.head.replace(/:$/, "")}</dt><dd>{plain(s.rest)}</dd></div>; })}</dl>
                </div>
                <div className="rs-ex">
                  <p className="eye">{L.exerciseLabel}</p>
                  <h2>{ex?.head || L.exerciseLabel}</h2>
                  <p>{plain(ex?.rest ?? "")}</p>
                  <p><Link href="/editions/workbench" className="btn btn-gold">Open the Workbench</Link></p>
                </div>
                <p className="meta">Modules 2–10 come with membership.</p>
              </aside>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
