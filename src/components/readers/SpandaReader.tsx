import Link from "next/link";
import { notFound } from "next/navigation";
import { SECTION_NAMES, SN, SN_LICENCE, snCitation, snEnd, snEpilogue, snIntro, snKarika, snKarikas, snColophon, snMangala, text, verseLines } from "../../lib/spanda";
import { CopyButton } from "../CopyButton";

const keys = () => ["opening", ...snKarikas().map((s) => `${s.section}.${s.n}`), "epilogue"];
const label = (k: string) => (k === "opening" ? "Opening" : k === "epilogue" ? "Closing" : `${k}`);

function Contents({ current }: { current: string }) {
  const curSec = /^\d/.test(current) ? Number(current.split(".")[0]) : 0;
  return (
    <nav aria-label="Contents" className="toc toc--parts">
      <p className="eye">Contents</p>
      <p className={current === "opening" ? "toc__intro is-current" : "toc__intro"}><Link href={`/t/${SN}/opening`}>Opening verses</Link></p>
      {[1, 2, 3].map((sec) => (
        <details key={sec} open={curSec === sec} className="toc__part">
          <summary><span className="toc__pn">Part {sec}</span> {SECTION_NAMES[sec]}</summary>
          <ol>
            {snKarikas().filter((s) => s.section === sec).map((s) => {
              const k = `${sec}.${s.n}`;
              return <li key={k} className={current === k ? "is-current" : ""}><span className="toc__n">{s.n}</span><Link href={`/t/${SN}/${k}`}>Kārikā {k}</Link></li>;
            })}
          </ol>
        </details>
      ))}
      <p className={current === "epilogue" ? "toc__intro is-current" : "toc__intro"}><Link href={`/t/${SN}/epilogue`}>Closing niḥṣyanda</Link></p>
    </nav>
  );
}

function Sources() {
  const l = SN_LICENCE();
  return (
    <aside className="sources">
      <p className="sources__h">Sources and licences</p>
      <p>Sanskrit: {l.source}. <a href={l.url}>{l.name}</a>. Not cleared for commercial use.</p>
      <p><Link href="/method">Our method</Link></p>
    </aside>
  );
}

const Bar = ({ k }: { k: string }) => {
  const all = keys();
  const i = all.indexOf(k);
  const prev = all[i - 1], next = all[i + 1];
  return (
    <div className="reader__bar">
      <span>{prev && <><Link href={`/t/${SN}/${prev}`}>‹ {label(prev)}</Link>{" · "}</>}<strong>{label(k)}</strong>{next && <>{" · "}<Link href={`/t/${SN}/${next}`}>{label(next)} ›</Link></>}</span>
      <span>Sanskrit only · working draft</span>
    </div>
  );
};

const P = ({ children, i }: { children: string; i?: boolean }) => <p className={i ? "iast" : "commentary-p"} lang="sa-Latn">{children}</p>;

export function SpandaReader({ segment }: { segment: string }) {
  const side = <aside className="reader__side"><Contents current={segment} /><Sources /></aside>;
  if (segment === "opening") {
    return (
      <div className="wrap reader"><Bar k="opening" />
        <div className="reader__grid">
          <article className="reader__main">
            <p className="eye">Kṣemarāja · Spanda-nirṇaya</p>
            <h1 className="rasa-title">Opening verses</h1>
            {snMangala().map((s) => <section key={s.key}>{verseLines(s.verse).map((l, i) => <P key={i} i>{l}</P>)}</section>)}
            <hr />
            <h2 className="h3">Introduction to the first niḥṣyanda</h2>
            <P>{text(snIntro(1)?.verse)}</P>
          </article>
          {side}
        </div>
      </div>
    );
  }
  if (segment === "epilogue") {
    return (
      <div className="wrap reader"><Bar k="epilogue" />
        <div className="reader__grid">
          <article className="reader__main">
            <p className="eye">Kṣemarāja · Spanda-nirṇaya</p>
            <h1 className="rasa-title">Closing niḥṣyanda and colophon</h1>
            <P>{text(snEpilogue()?.verse)}</P>
            <hr />
            <P>{text(snColophon()?.verse)}</P>
          </article>
          {side}
        </div>
      </div>
    );
  }
  const m = /^([123])\.(\d+)$/.exec(segment);
  const s = m ? snKarika(Number(m[1]), Number(m[2])) : undefined;
  if (!s) notFound();
  const sec = s.section!;
  const cite = snCitation(segment);
  const secIntro = s.n === 1 ? snIntro(sec) : undefined;
  return (
    <div className="wrap reader"><Bar k={segment} />
      <div className="reader__grid">
        <article className="reader__main">
          {s.n === 1 && (
            <header className="part-head">
              <p className="eye">Part {sec} · {SECTION_NAMES[sec]}</p>
              {sec > 1 && secIntro && <P>{text(secIntro.verse)}</P>}
            </header>
          )}
          <p className="eye">Spandakārikā {segment}</p>
          <h1 className="rasa-title">Kārikā {segment}</h1>
          {s.introduction && <p className="meta" lang="sa-Latn">{text(s.introduction)}</p>}
          <div className="rasa-sa">{verseLines(s.verse).map((l, i) => <P key={i} i>{l}</P>)}</div>
          <hr />
          {text(s.commentary) ? (
            <>
              <h2 className="h3">Nirṇaya</h2>
              <P>{text(s.commentary)}</P>
            </>
          ) : (
            <p className="meta">Printed together with the next kārikā; the commentary follows the last of the group.</p>
          )}
          {snEnd(sec) && s.n === ([0, 25, 7, 19][sec]) && <p className="meta" lang="sa-Latn">{text(snEnd(sec)?.verse)}</p>}
          <p className="meta inprep">A Visarga translation is in preparation.</p>
        </article>
        <aside className="reader__side">
          <Contents current={segment} />
          <div id="cite" className="citebox">
            <p className="eye">Cite this kārikā</p>
            <p>{cite}</p>
            <p className="meta"><CopyButton text={cite} /></p>
          </div>
          <Sources />
        </aside>
      </div>
    </div>
  );
}
