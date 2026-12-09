import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { currentViewer } from "../../../../../lib/access";
import { SITE } from "../../../../../lib/site";
import { SLUG, course, handoutsOf, lessonImages, moduleByNumber, parseModule, showPlaceholders, workedImage } from "../../../../../lib/editions/rsas";
import { canOpenModule } from "../../../../../lib/editions/rsas-access";
import { doneModules } from "../../../../../lib/editions/school-progress";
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
  const pics = open ? lessonImages(m.number) : [];
  const handouts = open ? handoutsOf(m) : [];
  return (
    <div className="rs">
      <p className="eye"><Link href="/editions/school">School</Link> / <Link href={`/editions/school/${SLUG}`}>{c.title}</Link></p>
      <div className="rs-grid">
        <CourseNav modules={c.modules} current={m.number} done={done} signedIn={!!viewer} />
        <main>
          <p className="eye">Module {m.number}</p>
          <h1 className="h1">{m.title}</h1>
          <p className="lead">{m.subtitle}</p>
          {!open ? (
            <>
              <p>{c.membershipNote}</p>
              <p className="joinband__actions"><Link href="/join" className="btn btn-gold">Join · ${SITE.prices.memberYear} a year</Link>{!viewer && <Link href="/account" className="btn btn-outline">Sign in</Link>}</p>
            </>
          ) : (
            <>
              {m.lesson.video.src ? (
                <figure className="rs-video"><video controls preload="metadata" src={m.lesson.video.src} /><figcaption>{m.lesson.video.caption}</figcaption></figure>
              ) : staging && <div className="rs-video rs-video--soon" role="note">Video not recorded yet · {m.lesson.video.caption}</div>}
              {hasLesson ? m.lesson.paragraphs.map((p, i) => <p key={i} className="rs-text">{p}</p>)
                : staging ? <p className="rs-text rs-staging">{m.lesson.placeholder}</p>
                : <p className="rs-text">This lesson is being prepared.</p>}
              {pics.length > 0 && (
                <section aria-label="Lesson images">
                  {pics.map((p) => (
                    <figure key={p.id} className="rs-fig">
                      <a href={p.src}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={p.src} alt={p.title} loading="lazy" /></a>
                      <figcaption>{p.title}</figcaption>
                    </figure>
                  ))}
                </section>
              )}
              {handouts.length > 0 && (
                <section aria-label="Handouts to print">
                  <h2 className="h3">Handouts to print</h2>
                  <ul className="plain-list">{handouts.map((h) => <li key={h.id}><a href={h.href}>{h.title}</a> <span className="meta">PDF</span></li>)}</ul>
                </section>
              )}
              {viewer && (
                <form action={markModule} className="ed-form">
                  <input type="hidden" name="module" value={m.number} />
                  {done.includes(m.number) ? <><input type="hidden" name="done" value="0" /><button type="submit" className="btn btn-outline">✓ Finished · mark as not finished</button></> : <><input type="hidden" name="done" value="1" /><button type="submit" className="btn btn-indigo">Mark module as finished</button></>}
                </form>
              )}
              {!viewer && <p className="meta"><Link href="/account">Sign in</Link> to keep track of the modules you finish.</p>}
            </>
          )}
        </main>
        {open && (
          <aside aria-label="Worked example and exercise">
            <div className="ed-work">
              <p className="eye">Worked example</p>
              <h2 className="h3">{m.workedExample.title}</h2>
              {worked && (m.workedExample.imageIsStandIn ? !!m.workedExample.note || staging : true) && /* eslint-disable-next-line @next/next/no-img-element */ <img src={worked} alt={m.workedExample.title} loading="lazy" className="rs-worked" />}
              {m.workedExample.note && <p className="meta">{m.workedExample.note}</p>}
            </div>
            <div className="wb-lesson">
              <p className="eye">Exercise</p>
              <h2 className="h3">{m.exercise.title}</h2>
              <p>{m.exercise.description}</p>
              <p><span className="btn btn-gold" aria-disabled="true" title="The Workbench exercises are not built yet">{m.exercise.button} · coming soon</span></p>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
