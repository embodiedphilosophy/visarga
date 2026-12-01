import Link from "next/link";
import { notFound } from "next/navigation";
import { MM, MM_LICENCE, MM_TITLE, mmCitation, mmClosing, mmGatha, mmGathas, mmOpening, mmOverview, text, verseLines } from "../../lib/mahartha";
import { CopyButton } from "../CopyButton";

const Contents = ({ current }: { current: string }) => (
  <nav aria-label="Contents" className="toc">
    <p className="eye">Contents</p>
    <ol>
      <li className={current === "opening" ? "is-current" : ""}><Link href={`/t/${MM}/opening`}>Opening verses and overview</Link></li>
      {mmGathas().map((g) => (
        <li key={g.n} className={current === String(g.n) ? "is-current" : ""}><span className="toc__n">{g.n}</span><Link href={`/t/${MM}/${g.n}`}>Gāthā {g.n}</Link></li>
      ))}
      <li className={current === "closing" ? "is-current" : ""}><Link href={`/t/${MM}/closing`}>Closing verses and colophon</Link></li>
    </ol>
  </nav>
);

function Sources() {
  const l = MM_LICENCE();
  return (
    <aside className="sources">
      <p className="sources__h">Sources and licences</p>
      <p>Sanskrit: {l.source}. <a href={l.url}>{l.name}</a>. Not cleared for commercial use.</p>
      <p><Link href="/method">Our method</Link></p>
    </aside>
  );
}

const Para = ({ t, deva }: { t: string; deva?: boolean }) => <p className={deva ? "rasa-deva" : "iast"} lang="sa-Latn">{t}</p>;

export function MahaarthaReader({ segment }: { segment: string }) {
  const side = <aside className="reader__side"><Contents current={segment} /><Sources /></aside>;
  const bar = (label: string, prev?: string, next?: string) => (
    <div className="reader__bar">
      <span>{prev ? <Link href={`/t/${MM}/${prev}`}>‹ {prev === "opening" ? "Opening" : `Gāthā ${prev}`}</Link> : null}{prev && " · "}<strong>{label}</strong>{next && " · "}{next ? <Link href={`/t/${MM}/${next}`}>{next === "closing" ? "Closing ›" : `Gāthā ${next} ›`}</Link> : null}</span>
      <span>Sanskrit only · working draft</span>
    </div>
  );

  if (segment === "opening") {
    return (
      <div className="wrap reader">
        {bar("Opening", undefined, "1")}
        <div className="reader__grid">
          <article className="reader__main">
            <p className="eye">Maheśvarānanda · Mahārthamañjarī</p>
            <h1 className="rasa-title">Opening verses and overview</h1>
            {mmOpening().filter((s) => s.kind === "mangala").map((s) => (
              <section key={s.key}>{verseLines(s.verse).map((l, i) => <Para key={i} t={l} />)}</section>
            ))}
            <hr />
            <h2 className="h3">Overview (Parimala)</h2>
            <p className="commentary-p" lang="sa-Latn">{text(mmOverview()?.verse)}</p>
          </article>
          {side}
        </div>
      </div>
    );
  }
  if (segment === "closing") {
    return (
      <div className="wrap reader">
        {bar("Closing", "71")}
        <div className="reader__grid">
          <article className="reader__main">
            <p className="eye">Maheśvarānanda · Mahārthamañjarī</p>
            <h1 className="rasa-title">Closing verses and colophon</h1>
            {mmClosing().map((s) => <p key={s.key} className="commentary-p" lang="sa-Latn">{text(s.verse)}</p>)}
          </article>
          {side}
        </div>
      </div>
    );
  }
  const n = Number(segment);
  const g = Number.isInteger(n) ? mmGatha(n) : undefined;
  if (!g) notFound();
  const gn = g.n!;
  const cite = mmCitation(String(gn));
  return (
    <div className="wrap reader">
      {bar(`Gāthā ${gn} of 71`, gn === 1 ? "opening" : String(gn - 1), gn === 71 ? "closing" : String(gn + 1))}
      <div className="reader__grid">
        <article className="reader__main">
          <p className="eye">Mahārthamañjarī · gāthā {g.n}</p>
          <h1 className="rasa-title">Gāthā {g.n}</h1>
          {g.introduction && <p className="meta" lang="sa-Latn">{text(g.introduction)}</p>}
          <div className="rasa-sa">{verseLines(g.verse).map((l, i) => <Para key={i} t={l} />)}</div>
          <hr />
          <h2 className="h3">Parimala commentary</h2>
          <p className="commentary-p" lang="sa-Latn">{text(g.commentary)}</p>
          <p className="meta inprep">English translation is in preparation. The Prakrit verses appear here as in the Sanskrit e-text.</p>
        </article>
        <aside className="reader__side">
          <Contents current={String(g.n)} />
          <div id="cite" className="citebox">
            <p className="eye">Cite this gāthā</p>
            <p>{cite}</p>
            <p className="meta"><CopyButton text={cite} /></p>
          </div>
          <Sources />
        </aside>
      </div>
    </div>
  );
}
