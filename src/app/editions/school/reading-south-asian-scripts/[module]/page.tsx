import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { currentViewer } from "../../../../../lib/access";
import { SITE } from "../../../../../lib/site";
import { SLUG, course, handoutsOf, moduleByNumber, parseModule, showPlaceholders, workedImage } from "../../../../../lib/editions/rsas";
import { canOpenModule } from "../../../../../lib/editions/rsas-access";
import { doneModules } from "../../../../../lib/editions/school-progress";
import { courseBySlug, handoutMeta } from "../../../../../lib/editions/courses";
import { ScriptText } from "../../../../../components/editions/school/parts";
import { CourseNav } from "../../../../../components/editions/CourseNav";
import { markModule } from "../actions";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ module: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const n = parseModule((await params).module);
  const m = n ? moduleByNumber(n) : null;
  return { title: m ? `Module ${m.number}: ${m.title}` : "Reading South Asian Scripts" };
}

export default async function RModulePage({ params }: P) {
  const n = parseModule((await params).module);
  const m = n ? moduleByNumber(n) : null;
  if (!m) notFound();
  const c = course();
  const viewer = await currentViewer();
  const open = canOpenModule(m.free, !!viewer?.isMember);
  const done = viewer ? await doneModules(viewer.id, SLUG) : [];
  const staging = showPlaceholders();
  const hasLesson = m.lesson.paragraphs.length > 0;
  const worked = workedImage(m);
  const handouts = open ? handoutsOf(m) : [];
  const tile = courseBySlug(SLUG)?.modules.find((x) => x.n === m.number);
  const items = c.modules.map((x) => ({ n: x.number, title: x.title, free: x.free, href: `/editions/school/${SLUG}/module-${x.number}` }));
  return (
    <div className="rs">
      <div className="rs-grid">
        <CourseNav items={items} current={m.number} done={done} signedIn={!!viewer} crumb={<><Link href="/editions/school">School</Link> / {c.title}</>} />
        <div className="rs-main">
          <p className="eye">Module {m.number}</p>
          <h1>{m.title}</h1>
          <p className="lead">{m.subtitle}</p>
          {!open ? (
            <div className="rs-cols"><div>
              <p className="rs-text">{c.membershipNote}</p>
              <p className="joinband__actions"><Link href="/join" className="btn btn-gold">Join · ${SITE.prices.memberYear} a year</Link>{!viewer && <Link href="/account" className="btn btn-outline">Sign in</Link>}</p>
            </div></div>
          ) : (
            <div className="rs-cols">
              <div className="rs-col">
                {m.lesson.video.src ? (
                  <figure className="rs-video"><video controls preload="metadata" src={m.lesson.video.src} /><figcaption className="rs-video__cap">{m.lesson.video.caption}</figcaption></figure>
                ) : staging && <div className="rs-video rs-video--soon" role="note"><span className="rs-video__cap">{m.lesson.video.caption}</span></div>}
                {hasLesson ? m.lesson.paragraphs.map((p, i) => <p key={i} className="rs-text">{p}</p>)
                  : staging ? <p className="rs-text rs-staging">{m.lesson.placeholder}</p>
                  : <p className="rs-text">This lesson is being prepared.</p>}
                {handouts.length > 0 && (
                  <section aria-label="Handouts to print" className="rs-handouts">
                    <p className="eye">Handouts to print</p>
                    <ul>{handouts.map((h) => {
                      const meta = handoutMeta(h.id);
                      return (
                      <li key={h.id}><a href={h.href} target="_blank" rel="noopener">
                        <span className="rs-handouts__tile"><ScriptText script={tile?.script ?? null}>{tile?.glyph ?? m.number}</ScriptText></span>
                        <span><b>{meta?.t ?? h.title}</b>{meta && <small>{meta.l}</small>}</span><span className="rs-handouts__pdf">PDF</span>
                      </a></li>);
                    })}</ul>
                  </section>
                )}
                {viewer && (
                  <form action={markModule} className="rs-finish">
                    <input type="hidden" name="module" value={m.number} />
                    {done.includes(m.number) ? <><input type="hidden" name="done" value="0" /><button type="submit" className="btn btn-outline">✓ Finished · mark as not finished</button></> : <><input type="hidden" name="done" value="1" /><button type="submit" className="btn btn-indigo">Mark module as finished</button></>}
                  </form>
                )}
                {!viewer && <p className="meta"><Link href="/account">Sign in</Link> to keep track of the modules you finish.</p>}
              </div>
              <aside aria-label="Worked example and exercise">
                <div className="ed-work rs-card">
                  <p className="eye">Worked example</p>
                  <p className="rs-card__t">{m.workedExample.title}</p>
                  {worked && (m.workedExample.imageIsStandIn ? !!m.workedExample.note || staging : true) && /* eslint-disable-next-line @next/next/no-img-element */ <img src={worked} alt={m.workedExample.title} loading="lazy" className="rs-worked" />}
                  {m.workedExample.note && <p className="meta">{m.workedExample.note}</p>}
                </div>
                <div className="rs-ex">
                  <p className="eye">Exercise</p>
                  <h2>{m.exercise.title}</h2>
                  <p>{m.exercise.description}</p>
                  <p><span className="btn btn-gold" aria-disabled="true" title="The Workbench exercises are not built yet">{m.exercise.button} · coming soon</span></p>
                </div>
                <p className="meta">{c.membershipNote}</p>
              </aside>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
