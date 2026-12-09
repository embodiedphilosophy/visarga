import type { Metadata } from "next";
import Link from "next/link";
import { currentViewer } from "../../../lib/access";
import { courses, schoolText } from "../../../lib/editions/courses";
import { doneModules } from "../../../lib/editions/school-progress";
import { Footer, MembershipBand, ModuleRows, ProgressBar, ScriptText } from "../../../components/editions/school/parts";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "The School" };

function Art({ kind }: { kind: "lines" | "scripts" }) {
  if (kind === "lines") return <div className="sc-art sc-art--lines" aria-hidden="true">{[100, 86, 94, 70, 100, 80, 0, 90, 74, 52].map((w, i) => w === 0 ? <hr key={i} /> : <i key={i} className={i > 6 ? "g" : ""} style={{ width: `${w}%` }} />)}</div>;
  const g: [string, string, boolean][] = [["+", "dev", true], ["𑀓", "bra", false], ["क", "dev", true], ["क", "dev", false], ["क", "dev", true], ["क", "dev", false], ["𑌕", "gra", true], ["ക", "mal", false]];
  return <div className="sc-art sc-art--scripts" aria-hidden="true">{g.map(([c, s, gold], i) => <ScriptText key={i} script={s}><b className={gold ? "g" : ""}>{c}</b></ScriptText>)}</div>;
}

export default async function SchoolHome() {
  const v = await currentViewer();
  const all = courses();
  const progress = new Map<string, number[]>();
  if (v && process.env.DATABASE_URL) for (const c of all) progress.set(c.slug, await doneModules(v.id, c.slug).catch(() => []));
  // "Continue" is the first unfinished module of the course the learner has done most in (and not finished).
  const resume = all.map((c) => ({ c, d: progress.get(c.slug) ?? [] })).filter((x) => x.d.length > 0 && x.d.length < x.c.modules.length).sort((a, b) => b.d.length - a.d.length)[0];
  const next = resume ? resume.c.modules.find((m) => !resume.d.includes(m.n)) : null;
  const [first, second] = [all[0], all[1]];
  return (
    <div className="sc">
      <header className="sc-head">
        <p className="sc-eye">Visarga Editions · School</p>
        <h1>{schoolText.title}</h1>
        <p className="sc-lead">{schoolText.intro}</p>
      </header>
      {resume && next && (
        <section className="sc-continue" aria-label="Continue">
          <span className="sc-continue__g"><ScriptText script={resume.c.modules.find((m) => m.n === next.n)?.script ?? null}>{next.glyph ?? next.n}</ScriptText></span>
          <div><p className="sc-eye sc-eye--gold">Continue where you left off</p><p className="sc-continue__t">{resume.c.title} · Module {next.n}, {next.title}</p><p className="sc-continue__l">{resume.d.length} of {resume.c.modules.length} modules done · next: the lesson video, then the exercise</p></div>
          <Link href={next.href} className="sc-btn sc-btn--gold">Continue Module {next.n}</Link>
        </section>
      )}
      <section className="sc-cards" aria-label="Courses">
        {all.map((c) => {
          const d = progress.get(c.slug) ?? [];
          const nx = c.modules.find((m) => !d.includes(m.n));
          return (
            <article key={c.slug} className="sc-card">
              <Art kind={c.art} />
              <div className="sc-card__b">
                <p className="sc-eye">{c.kicker}</p>
                <h2>{c.title}</h2>
                <p className="sc-card__s">{c.summary}</p>
                <p className="sc-facts-line">{c.facts.map((f) => <span key={f}>{f}</span>)}</p>
                {v && <ProgressBar done={d.length} total={c.modules.length} label={`${d.length} of ${c.modules.length} modules done`} />}
                <ModuleRows modules={c.modules} done={d} locked={!v?.isMember} />
                <p className="sc-acts">
                  {d.length > 0 && nx ? <Link href={nx.href} className="sc-btn sc-btn--solid">Continue Module {nx.n}</Link> : <Link href={c.modules[0].href} className="sc-btn sc-btn--solid">Start with Module 1, free</Link>}
                  <Link href={c.href} className="sc-btn sc-btn--line">About the course</Link>
                </p>
              </div>
            </article>
          );
        })}
      </section>
      <section className="sc-which">
        <div><p className="sc-eye">Which course first?</p><h2>{schoolText.whichFirst.heading}</h2></div>
        <p>{schoolText.whichFirst.before} <Link href={second.href}>{second.title}</Link>{schoolText.whichFirst.middle} <Link href={first.href}>{first.title}</Link>{schoolText.whichFirst.after}</p>
      </section>
      <section className="sc-how">
        <p className="sc-eye">How a module works</p>
        <div>{schoolText.how.map((h) => (
          <div key={h.title}><span className="sc-icon" aria-hidden="true">{h.icon === "play" ? "▷" : h.icon === "lines" ? "≡" : "▯"}</span><div><h3>{h.title}</h3><p>{h.line}</p></div></div>
        ))}</div>
      </section>
      {!v?.isMember && <MembershipBand text={schoolText.membership} />}
      <Footer />
    </div>
  );
}
