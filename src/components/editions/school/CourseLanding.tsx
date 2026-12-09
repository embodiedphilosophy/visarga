import Link from "next/link";
import { notFound } from "next/navigation";
import { currentViewer } from "../../../lib/access";
import { courseBySlug } from "../../../lib/editions/courses";
import { doneModules } from "../../../lib/editions/school-progress";
import { Footer, MembershipBand, ModuleTiles, ProgressBar } from "./parts";

/** One landing page for both courses: hero, four facts, ten module tiles, the course-wide map. */
export async function CourseLanding({ slug }: { slug: string }) {
  const c = courseBySlug(slug);
  if (!c) notFound();
  const v = await currentViewer();
  const done = v && process.env.DATABASE_URL ? await doneModules(v.id, slug).catch(() => []) : [];
  const next = c.modules.find((m) => !done.includes(m.n));
  const started = done.length > 0 && next;
  const member = !!v?.isMember;
  const other = courseBySlug(slug === "reading-south-asian-scripts" ? "creating-critical-editions" : "reading-south-asian-scripts");
  return (
    <div className="sc">
      <section className={`sc-hero${c.leadImage ? "" : " sc-hero--solo"}`}>
        <div>
          <p className="sc-crumb"><Link href="/editions/school">School</Link> / {c.title}</p>
          <p className="sc-eye">{c.kicker}</p>
          <h1>{c.title}</h1>
          <p className="sc-lead">{c.landingSummary}</p>
          <p className="sc-acts">
            <Link href={c.modules[0].href} className="sc-btn sc-btn--solid">Start Module 1, free</Link>
            {started && <Link href={next!.href} className="sc-btn sc-btn--line">Continue Module {next!.n}</Link>}
          </p>
          {v && <ProgressBar done={done.length} total={c.modules.length} label={`${done.length} of ${c.modules.length} modules done`} />}
        </div>
        {c.leadImage && <figure className="sc-hero__img">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={c.leadImage} alt="The family of Brāhmī scripts" /><figcaption>Every script in the course descends from Brāhmī. From Module 1.</figcaption></figure>}
      </section>
      {c.columns.length > 0 && (
        <section className="sc-facts" aria-label="About the course">{c.columns.map((x) => <div key={x.h}><p className="sc-eye">{x.h}</p><p>{x.t}</p></div>)}</section>
      )}
      <section aria-label="Modules">
        <div className="sc-sec"><h2>Ten modules</h2><p className="sc-note">Module 1 is free · Modules 2–10 with membership</p></div>
        <ModuleTiles modules={c.modules} done={done} locked={!member} />
      </section>
      {c.goes && (
        <section className="sc-goes">
          {c.secondImage && <figure>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={c.secondImage} alt="Where the scripts were written" loading="lazy" /></figure>}
          <div>
            <p className="sc-eye">{c.goes.h}</p>
            <h2>{c.goes.title}</h2>
            {c.goes.paras.map((p, i) => p.includes("{link}") ? <p key={i}>{p.split("{link}")[0]}{other && <Link href={other.href}>{other.title}</Link>}{p.split("{link}")[1]}</p> : <p key={i}>{p}</p>)}
          </div>
        </section>
      )}
      {!member && <MembershipBand text={c.membershipNote === "" ? "" : "Module 1 is free. Membership opens every other module, its exercises and the AI tutor."} />}
      <Footer />
    </div>
  );
}
