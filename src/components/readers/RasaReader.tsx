import Link from "next/link";
import { notFound } from "next/navigation";
import { RASA, RASA_SOURCE, RASA_TITLE, rasaCitation, rasaFront, rasaPart, rasaParts, rasaSection, rasaSections, rasaUnverified } from "../../lib/rasa";
import { SITE } from "../../lib/site";
import { canAccess, currentViewer } from "../../lib/access";
import { isConfigured } from "../../lib/waitlist";
import { MembersPanel } from "../MembersPanel";
import { WaitlistForm } from "../WaitlistForm";
import { CopyButton } from "../CopyButton";

function Contents({ current }: { current: string }) {
  const cur = current === "introduction" ? null : rasaSection(Number(current));
  return (
    <nav aria-label="Contents" className="toc toc--parts">
      <p className="eye">Contents</p>
      <p className={current === "introduction" ? "toc__intro is-current" : "toc__intro"}><Link href={`/t/${RASA}/introduction`}>Note and introduction</Link></p>
      {rasaParts().map((p) => (
        <details key={p.n} open={cur?.part === p.n} className="toc__part">
          <summary><span className="toc__pn">Part {p.n}</span> {p.title}</summary>
          <ol>
            {rasaSections().filter((s) => s.part === p.n).map((s) => (
              <li key={s.n} className={current === String(s.n) ? "is-current" : ""}>
                <span className="toc__n">§{s.n}</span><Link href={`/t/${RASA}/${s.n}`}>{s.title}</Link>
              </li>
            ))}
          </ol>
        </details>
      ))}
    </nav>
  );
}

function Sources() {
  return (
    <aside className="sources">
      <p className="sources__h">Sources and licences</p>
      <p>Sanskrit: as printed in the {RASA_SOURCE}.</p>
      <p>Translation, notes and introduction: the Visarga editors, CC BY-SA 4.0.</p>
      <p><Link href="/method">Our method</Link></p>
    </aside>
  );
}

export async function RasaReader({ segment }: { segment: string }) {
  if (segment === "introduction") {
    return (
      <div className="wrap reader">
        <div className="reader__bar"><span>Note and introduction</span><Link href={`/t/${RASA}/1`}>§1 ›</Link></div>
        <div className="reader__grid">
          <article className="reader__main">
            <p className="eye">Abhinavabhāratī · Nāṭyaśāstra 6</p>
            <h1 className="rasa-title">{RASA_TITLE}</h1>
            <p className="meta">A complete translation of the rasa-sūtra section, with the commentary on Bharata’s verses 32–33 still in preparation.</p>
            {rasaFront().map((f, i) => (
              <section key={i} className="rasa-front">
                {f.heading && (f.paragraphs.length === 0 ? <h2 className="h2">{f.heading}</h2> : <h3 className="h3">{f.heading}</h3>)}
                {f.paragraphs.map((p, j) => <p key={j} className="commentary-p">{p}</p>)}
              </section>
            ))}
            <h2 className="h3">The seven parts</h2>
            <ol className="parts-list">
              {rasaParts().map((p) => (
                <li key={p.n}><Link href={`/t/${RASA}/${p.sections[0]}`}>{p.title}</Link> <span className="meta">{p.pages} · §{p.sections[0]}–§{p.sections[1]}</span></li>
              ))}
            </ol>
          </article>
          <aside className="reader__side"><Contents current="introduction" /><Sources /></aside>
        </div>
      </div>
    );
  }

  const n = Number(segment);
  const s = Number.isInteger(n) ? rasaSection(n) : undefined;
  if (!s) notFound();
  const part = rasaPart(s.part);
  const opensPart = part.sections[0] === s.n;
  const unchecked = rasaUnverified().includes(s.n);
  const cite = rasaCitation(s.n);
  const viewer = await currentViewer();
  const member = canAccess(viewer, "study:editorial-reading");
  const open = isConfigured();

  return (
    <div className="wrap reader">
      <div className="reader__bar">
        <span>
          <Link href={s.n === 1 ? `/t/${RASA}/introduction` : `/t/${RASA}/${s.n - 1}`}>‹ {s.n === 1 ? "Introduction" : `§${s.n - 1}`}</Link>
          {" · "}<strong>§{s.n} of 60</strong>{" · "}
          {s.n < 60 ? <Link href={`/t/${RASA}/${s.n + 1}`}>§{s.n + 1} ›</Link> : <span className="muted">end of this translation</span>}
        </span>
        <span>{SITE.version} · working draft · <a href="#cite">cite</a></span>
      </div>
      <div className="reader__grid">
        <article className="reader__main">
          {opensPart && (
            <header className="part-head">
              <p className="eye">Part {part.n} · {part.pages}</p>
              <h2 className="h2">{part.title}</h2>
              <p className="lead">{part.description}</p>
              {part.bharata && (
                <section className="bharata" aria-label="Bharata’s text">
                  <p className="eye">{part.bharata.label}</p>
                  <p className="rasa-deva" lang="sa">{part.bharata.devanagari}</p>
                  <p className="iast" lang="sa-Latn">{part.bharata.iast}</p>
                  <p className="rasa-en">{part.bharata.translation}</p>
                  {part.bharata.notes.map((t, i) => <p key={i} className="tnote"><span className="eye">Note</span> {t}</p>)}
                </section>
              )}
            </header>
          )}
          <p className="eye">Abhinavabhāratī · §{s.n} · {s.pages}</p>
          <h1 className="rasa-title">{s.title}</h1>
          <div className="rasa-sa">
            {s.devanagari.map((d, i) => <p key={i} className="rasa-deva" lang="sa">{d}</p>)}
            {s.iast.map((t, i) => <p key={i} className="iast" lang="sa-Latn">{t}</p>)}
            {unchecked && <p className="meta">The Devanāgarī in this section has not yet been checked against the transliteration.</p>}
          </div>
          <hr />
          <div className="rasa-tr">
            {s.translation.map((t, i) => <p key={i} className="rasa-en">{t}</p>)}
          </div>
          {s.notes.map((t, i) => <p key={i} className="tnote"><span className="eye">Note</span> {t}</p>)}
          <h2 className="h2 studying">Studying this section</h2>
          <p className="meta studying__sub">The text and translator’s notes above are open to everyone; the study layer is for members.</p>
          <MembersPanel title="Word by word" preview={false}>
            {member ? <p>Word-by-word analysis for this section will appear here as it is prepared.</p> : <p className="meta">Each key term parsed and glossed, section by section. In preparation. Members will find it here as it arrives.</p>}
          </MembersPanel>
          <MembersPanel title="Why this rendering" preview={false}>
            {member ? <p>The reasons behind the rendering of each key term in this section will appear here as they are prepared.</p> : <p className="meta">The reasons behind each choice of English term. In preparation. Members will find it here as it arrives.</p>}
          </MembersPanel>
          <MembersPanel title="Editorial reading" preview={false}>
            {member ? <p>The editors’ reading of this section will appear here as it is prepared.</p> : <p className="meta">A short essay on what the section argues and why it matters. In preparation. Members will find it here as it arrives.</p>}
          </MembersPanel>
          <div className="joinband">
            <p>Read the full study of the Rasa-sūtra</p>
            <p className="joinband__actions">
              <Link href="/join" className="btn btn-gold">Join · ${SITE.prices.memberYear} a year</Link>
              <Link href="/join#reduced" className="joinband__alt">Reduced rate ${SITE.prices.reducedMonth} a month</Link>
            </p>
          </div>
          {s.n === 60 && <p className="notice">The commentary on Bharata’s two concluding verses (vv. 32–33, pp. 681–686) is in preparation.</p>}
        </article>
        <aside className="reader__side">
          <Contents current={String(s.n)} />
          <div id="cite" className="citebox">
            <p className="eye">Cite this section</p>
            <p>{cite}</p>
            <p className="meta">Permanent link to this version · <CopyButton text={cite} /></p>
          </div>
          <Sources />
          <div className="weekbox">
            <p>Get the weekly verse, free.</p>
            <WaitlistForm list="weekly-verse" button="Send it to me" open={open} note="The weekly verse opens soon." />
          </div>
        </aside>
      </div>
    </div>
  );
}
