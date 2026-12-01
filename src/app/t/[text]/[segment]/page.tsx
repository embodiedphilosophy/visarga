import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HEART, opening, renderingLine, sanskritSource, sutra, sutras, wordByWord } from "../../../../lib/heart";
import { SITE, absolute } from "../../../../lib/site";
import { canAccess, currentViewer, preview } from "../../../../lib/access";
import { isConfigured } from "../../../../lib/waitlist";
import { RASA, rasaSections } from "../../../../lib/rasa";
import { MM, mmGathas } from "../../../../lib/mahartha";
import { MahaarthaReader } from "../../../../components/readers/MahaarthaReader";
import { SN, snSegmentKeys } from "../../../../lib/spanda";
import { SpandaReader } from "../../../../components/readers/SpandaReader";
import { RasaReader } from "../../../../components/readers/RasaReader";
import { Blocks, Rich } from "../../../../components/RichText";
import { MembersPanel } from "../../../../components/MembersPanel";
import { CopyButton } from "../../../../components/CopyButton";
import { WaitlistForm } from "../../../../components/WaitlistForm";
import { plain } from "../../../../import/manuscript";

export const dynamicParams = false;
export const generateStaticParams = () => [
  { text: HEART, segment: "opening" },
  ...sutras().map((s) => ({ text: HEART, segment: String(s.n) })),
  { text: RASA, segment: "introduction" },
  ...rasaSections().map((s) => ({ text: RASA, segment: String(s.n) })),
  { text: MM, segment: "opening" },
  ...mmGathas().map((g) => ({ text: MM, segment: String(g.n) })),
  { text: MM, segment: "closing" },
  ...snSegmentKeys().map((k) => ({ text: SN, segment: k })),
];

type Props = { params: Promise<{ text: string; segment: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { text, segment } = await params;
  if (text === SN) return { title: `Spanda-nirṇaya · ${segment}` };
  if (text === MM) return { title: `Mahārthamañjarī · ${segment === "opening" || segment === "closing" ? segment : `gāthā ${segment}`}` };
  if (text === RASA) return { title: segment === "introduction" ? "The Rasa-sūtra · Note and introduction" : `The Rasa-sūtra · §${segment}` };
  return { title: segment === "opening" ? "The Heart of Recognition · Opening verses" : `The Heart of Recognition · Sūtra ${segment}` };
}

function Contents({ current }: { current: string }) {
  return (
    <nav aria-label="Contents" className="toc">
      <p className="eye">Contents</p>
      <ol>
        <li className={current === "opening" ? "is-current" : ""}>
          <span className="toc__n">—</span><Link href={`/t/${HEART}/opening`}>Opening verses</Link>
        </li>
        {sutras().map((s) => (
          <li key={s.n} className={current === String(s.n) ? "is-current" : ""}>
            <span className="toc__n">{s.n}</span><Link href={`/t/${HEART}/${s.n}`}>{renderingLine(s)}</Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Sources() {
  const src = sanskritSource();
  return (
    <aside className="sources">
      <p className="sources__h">Sources and licences</p>
      <p>
        Sanskrit: Muktabodha Digital Library e-text M00350, from the Kashmir Series of Texts and Studies vol. 3, ed. J. C.
        Chatterji (1911). <a href={src.licenceUrl}>{src.licence}</a>. Devanāgarī is generated from the transliteration and not yet proofed.
      </p>
      <p>Translation and commentary in English: the Visarga editors, CC BY-SA 4.0.</p>
      <p><Link href="/method">Our method</Link></p>
    </aside>
  );
}

export default async function SegmentPage({ params }: Props) {
  const { text, segment } = await params;
  if (text === RASA) return <RasaReader segment={segment} />;
  if (text === MM) return <MahaarthaReader segment={segment} />;
  if (text === SN) return <SpandaReader segment={segment} />;
  if (text !== HEART) notFound();

  if (segment === "opening") {
    const o = opening();
    return (
      <div className="wrap reader">
        <div className="reader__bar"><span>Opening verses</span><Link href={`/t/${HEART}/1`}>Sūtra 1 ›</Link></div>
        <div className="reader__grid">
          <article className="reader__main">
            <p className="eye">Pratyabhijñāhṛdaya · opening verses</p>
            <h1 className="sr-only">Opening verses</h1>
            <p className="sutra-deva sutra-deva--verse" lang="sa">{o.invocation.devanagari.map((l, i) => <span key={i} className="verse__line">{l}</span>)}</p>
            <p className="iast iast--lg" lang="sa-Latn">{o.invocation.iast.map((l, i) => <span key={i} className="verse__line">{l}</span>)}</p>
            <p className="rendering"><Rich p={o.invocation.translation} /></p>
            <hr />
            <p className="sutra-deva sutra-deva--verse" lang="sa">{o.verse2.devanagari.map((l, i) => <span key={i} className="verse__line">{l}</span>)}</p>
            <p className="iast iast--lg" lang="sa-Latn">{o.verse2.iast.map((l, i) => <span key={i} className="verse__line">{l}</span>)}</p>
            <p className="rendering">{o.verse2.english.map((l, i) => <span key={i} className="verse__line"><Rich p={l} /></span>)}</p>
            <hr />
            <p className="eye">The author introduces his purpose</p>
            <p className="commentary"><Rich p={o.intro.english} /></p>
          </article>
          <aside className="reader__side"><Contents current="opening" /><Sources /></aside>
        </div>
      </div>
    );
  }

  const n = Number(segment);
  const s = Number.isInteger(n) ? sutra(n) : undefined;
  if (!s) notFound();

  const viewer = await currentViewer();
  const member = canAccess(viewer, "study:editorial-reading");
  const wbw = wordByWord(s.n);
  const paras = s.commentary;
  const shown = paras.slice(0, 2);
  const rest = paras.slice(2);
  const cite = `The Visarga editors, trans., The Heart of Recognition, ${SITE.version}, sūtra ${s.n}. Visarga, 2026. ${absolute(`/t/${HEART}/${s.n}`)}`;
  const open = isConfigured();
  const first = s.variants.slice(0, 3);

  return (
    <div className="wrap reader">
      <div className="reader__bar">
        <span>
          <Link href={s.n === 1 ? `/t/${HEART}/opening` : `/t/${HEART}/${s.n - 1}`}>‹ {s.n === 1 ? "Opening verses" : `Sūtra ${s.n - 1}`}</Link>
          {" · "}<strong>Sūtra {s.n} of 20</strong>{" · "}
          {s.n < 20 ? <Link href={`/t/${HEART}/${s.n + 1}`}>Sūtra {s.n + 1} ›</Link> : <span className="muted">end of the text</span>}
        </span>
        <span>{SITE.version} · working draft · <a href="#cite">cite</a></span>
      </div>

      <div className="reader__grid">
        <article className="reader__main">
          <p className="eye">Pratyabhijñāhṛdaya · sūtra {s.n}</p>
          <h1 className="sutra-deva" lang="sa">{s.devanagari}</h1>
          <p className="iast iast--lg" lang="sa-Latn">{s.iast}</p>
          <hr />
          <p className="rendering"><Rich p={s.rendering} /></p>
          <hr />

          <p className="eye eye-ink">Kṣemarāja’s commentary</p>
          <div className="commentary"><Blocks blocks={shown} /></div>
          {rest.length > 0 && (
            <details className="more">
              <summary>Continue the commentary ({rest.length} more {rest.length === 1 ? "paragraph" : "paragraphs"}) ↓</summary>
              <div className="commentary"><Blocks blocks={rest} /></div>
            </details>
          )}
          <p className="parallels"><span className="eye">Parallels</span> <Rich p={s.loci} /></p>

          {s.commentarySanskrit && (
            <details className="more">
              <summary>Kṣemarāja’s commentary in Sanskrit (one block, not yet aligned with the English)</summary>
              <p className="sa-block" lang="sa-Latn">{s.commentarySanskrit}</p>
              <p className="meta">Muktabodha e-text M00350, CC BY-NC 4.0. Gaps in the transcription are marked […].</p>
            </details>
          )}

          <hr className="rule-heavy" />
          <p className="eye">Variant readings · open</p>
          {s.variants.length === 0 ? (
            <p className="meta">The 1911 edition records no variant readings for this sūtra.</p>
          ) : (
            <>
              <p className="variants" lang="sa-Latn">
                {first.map((v, i) => (
                  <span key={i}><em>{v.lemma}</em>] <em>{v.reading}</em> <span className="sigla">{v.sigla?.join(", ")}</span>{i < first.length - 1 ? " · " : ""}</span>
                ))}
              </p>
              {s.variants.length > first.length && (
                <details id="all-variants" className="more">
                  <summary>All {s.variants.length} readings</summary>
                  <ul className="variants-all" lang="sa-Latn">
                    {s.variants.map((v, i) => (
                      <li key={i}><em>{v.lemma}</em>] <em>{v.reading}</em> <span className="sigla">{v.sigla?.join(", ")}</span></li>
                    ))}
                  </ul>
                </details>
              )}
              <p className="meta">
                Manuscript sigla k, kh, g, ṅ as in the Kashmir Series edition (1911){s.pages ? `, pp. ${s.pages[0]}–${s.pages[1]}` : ""}.
              </p>
            </>
          )}

          <h2 className="h2 studying">Studying this sūtra</h2>
          <p className="meta studying__sub">The opening of each is open; members read on.</p>

          {wbw && (
            <MembersPanel title="Word by word">
              <div className="wbw-wrap"><table className="wbw">
                <thead><tr><th>Word</th><th>Form</th><th>Stem / root</th><th>Sense</th></tr></thead>
                <tbody>
                  {(canAccess(viewer, "study:word-by-word") ? wbw.rows : wbw.rows.slice(0, 2)).map((r) => (
                    <tr key={r.word}>
                      <td lang="sa-Latn"><em>{r.word}</em></td><td>{r.form}</td><td lang="sa-Latn"><em>{r.root}</em></td><td>{r.sense}</td>
                    </tr>
                  ))}
                </tbody>
              </table></div>
              {canAccess(viewer, "study:word-by-word") && <p className="meta">{wbw.compound}</p>}
            </MembersPanel>
          )}

          <MembersPanel title="Editorial reading">
            {member ? (
              s.reading.map((p, i) => <p key={i}><Rich p={p} /></p>)
            ) : (
              <p>{preview(s.reading.map(plain)[0], 230)}</p>
            )}
          </MembersPanel>

          {!wbw && (
            <p className="meta inprep">Word-by-word and the reasons behind each rendering are in preparation for this sūtra. Members will find them here as they arrive.</p>
          )}

          <div className="joinband">
            <p>Read the full study of all twenty sūtras</p>
            <p className="joinband__actions">
              <Link href="/join" className="btn btn-gold">Join · ${SITE.prices.memberYear} a year</Link>
              <Link href="/join#reduced" className="joinband__alt">Reduced rate ${SITE.prices.reducedMonth} a month</Link>
            </p>
          </div>
        </article>

        <aside className="reader__side">
          <Contents current={String(s.n)} />
          <div id="cite" className="citebox">
            <p className="eye">Cite this sūtra</p>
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
