import { verseLines } from "../../lib/verse";
import Link from "next/link";
import { ApparatusEntries } from "./ApparatusEntries";
import { GkEntries } from "./GkEntries";
import { SourceToggle } from "./SourceToggle";
import { canAccess, currentViewer, preview } from "../../lib/access";
import { isConfigured } from "../../lib/waitlist";
import { SITE } from "../../lib/site";
import { plain } from "../../import/manuscript";
import { CopyButton } from "../CopyButton";
import { MembersPanel } from "../MembersPanel";
import { WaitlistForm } from "../WaitlistForm";
import { Rich } from "../RichText";
import { Tabs, type TabSpec } from "./Tabs";
import { ContentsSheet } from "./Chrome";
import { ReaderSettings } from "./ReaderSettings";
import { markLemmas } from "./lemmas";
import { SavePlace } from "../SavePlace";
import { pageNeighbours } from "../../lib/parts";
import { ReaderContents } from "./ReaderContents";
import type { DivisionHead, MatterModel, PageModel, SegmentModel } from "./types";

const href = (m: { slug: string; base?: string }, key: string) => `${m.base ?? `/t/${m.slug}`}/${key}`;


export function CiteBox({ page }: { page: PageModel }) {
  const bib = page.kind === "segment" ? page.bibtex : null;
  return (
    <div id="cite" className="citebox">
      <p className="eye">Cite this {page.kind === "segment" ? page.meta.unit.toLowerCase() : "page"}</p>
      <p>{page.citation}</p>
      <p className="meta">Permanent link to this version · <CopyButton text={page.citation} />{bib && <> · <CopyButton text={bib} label="BibTeX" /></>}</p>
    </div>
  );
}

function Sidebar({ page, open }: { page: PageModel; open: boolean }) {
  const m = page.meta;
  return (
    <aside className="reader__side">
      <div className="side-contents"><ReaderContents m={m} current={page.key} /></div>
      <CiteBox page={page} />
      <aside className="sources">
        <p className="sources__h">Sources and licences</p>
        <p>{m.sourceLines}</p>
        <p>{m.licenceLines}</p>
        <p><Link href="/method">Our method</Link></p>
      </aside>
      <div className="weekbox">
        <p>One verse a week, free, by email.</p>
        <WaitlistForm list="weekly-verse" button="Send it to me" open={open} note="The weekly verse opens soon." />
      </div>
    </aside>
  );
}

function Bar({ page, withFacing }: { page: PageModel; withFacing: boolean }) {
  const m = page.meta;
  const nb = pageNeighbours(m, page.key);
  return (
    <div className="reader__bar locbar">
      <span className="locbar__nav">
        {nb.prev ? <Link href={href(m, nb.prev.key)}>‹ {nb.prev.label}</Link> : <span className="muted">‹</span>}
        <strong>{m.position(page.key)}</strong>
        {nb.next ? <Link href={href(m, nb.next.key)}>{nb.next.label} ›</Link> : <span className="muted">end ›</span>}
      </span>
      <span className="locbar__tools">
        <ContentsSheet><ReaderContents m={m} current={page.key} /></ContentsSheet>
        <span className="locbar__meta">{m.version} · working draft</span>
        <a href="#cite">cite</a>
        <SavePlace slug={m.slug} pageKey={page.key} />
        {withFacing && <ReaderSettings />}
      </span>
    </div>
  );
}

function PhoneBar({ page }: { page: PageModel }) {
  const nb = pageNeighbours(page.meta, page.key);
  return (
    <nav className="phonebar" aria-label="Previous and next">
      {nb.prev ? <Link href={href(page.meta, nb.prev.key)}>‹ {nb.prev.label}</Link> : <span />}
      {nb.next ? <Link href={href(page.meta, nb.next.key)}>{nb.next.label} ›</Link> : <span />}
    </nav>
  );
}

/* ── Slots ──────────────────────────────────────────────────────────── */

export function DivisionFull({ d }: { d: DivisionHead }) {
  const rich = !!d.root;
  return (
    <header className={`divhead ${rich ? "divhead--root" : ""}`}>
      <p className="eye">{d.eyebrow}</p>
      <h2 className="divhead__title">{d.title}</h2>
      {d.description && <p className="divhead__desc">{d.description}</p>}
      {d.root && <RootText d={d} />}
      {d.note && (
        <details className="more divhead__note"><summary>{d.note.label}</summary><p className="sa-block" lang="sa-Latn">{d.note.text}</p></details>
      )}
    </header>
  );
}

function RootText({ d }: { d: DivisionHead }) {
  const r = d.root!;
  return (
    <section className="divhead__root" aria-label={r.label}>
      <p className="eye">{r.label}</p>
      {r.devanagari.map((l, i) => <p key={i} className="deva deva--root" lang="sa">{verseLines(l)}</p>)}
      {r.iast.map((l, i) => <p key={i} className="iast" lang="sa-Latn">{verseLines(l)}</p>)}
      {r.translation.map((l, i) => <p key={i} className="tr tr--root">{l}</p>)}
      {r.notes.map((t, i) => <p key={i} className="tnote"><span className="eye">Note</span> {t}</p>)}
    </section>
  );
}

export function DivisionLine({ d }: { d: DivisionHead }) {
  const more = d.root || d.note || d.description;
  return (
    <details className="divline">
      <summary>
        <span className="divline__e">{d.eyebrow.split(" · ")[0]}</span> · {d.title}
        {more && <span className="divline__show"> · show the division</span>}
      </summary>
      {d.description && <p className="divhead__desc">{d.description}</p>}
      {d.root && <RootText d={d} />}
      {d.note && <p className="sa-block" lang="sa-Latn">{d.note.text}</p>}
    </details>
  );
}

export function Source({ p, controls = true }: { p: SegmentModel; controls?: boolean }) {
  const { devanagari, iast, unproofed } = p.source;
  // A passage of prose is long, so its Sanskrit is set smaller than a verse's.
  const prose = [...devanagari, ...iast].some((l) => l.length > 220);
  const deva = (
    <>
      {devanagari.map((l, i) => (
        <p key={i} className={`deva ${p.heading ? "deva--under" : ""} ${l.length > 90 ? "src-para" : "src-line"}`} lang="sa">
          {verseLines(l)}
          {unproofed && i === devanagari.length - 1 && <span className="chip chip--unproofed">unproofed</span>}
        </p>
      ))}
    </>
  );
  // Words the apparatus has an entry for: each is marked once, at its first place in the verse.
  let left: { id: string; lemma: string; status: string }[] = [
    ...(p.apparatus.entries ?? []),
    ...(p.apparatus.interp ?? []).filter((e) => e.lemma).map((e) => ({ id: e.id, lemma: e.lemma!, status: e.adopted === "none" ? "open" : "settled" })),
  ];
  const roman = (
    <>
      {iast.map((line, i) => {
        const l = verseLines(line);
        const pieces = left.length ? markLemmas(l, left) : [l];
        left = left.filter((e) => !pieces.some((x) => typeof x !== "string" && x.entry.id === e.id));
        return (
          <p key={i} className={`iast iast--lg ${l.length > 90 ? "src-para" : "src-line"}`} lang="sa-Latn">
            {pieces.map((piece, j) =>
              typeof piece === "string" ? piece : (
                <a key={j} href={`#${piece.entry.id}`} data-lemma={piece.entry.id} className={`lemma lemma--${piece.entry.status === "open" ? "open" : "settled"}`} title="See this reading in the apparatus">{piece.text}</a>
              ),
            )}
          </p>
        );
      })}
    </>
  );
  return (
    <section className={`slot slot--source ${prose ? "src-fold" : ""}`} aria-label="Source text">
      <SourceToggle deva={deva} iast={roman} controls={controls} />
      {p.source.gloss && <p className="gloss"><Rich p={p.source.gloss} /></p>}
      {p.source.prakrit && (
        <div className="prakrit">
          <p className="eye">{p.source.prakrit.label}</p>
          {p.source.prakrit.devanagari && <p className="deva deva--prakrit" lang="pra">{p.source.prakrit.devanagari}</p>}
          {p.source.prakrit.iast && <p className="iast" lang="pra-Latn">{p.source.prakrit.iast}</p>}
          {p.source.prakrit.note && <p className="meta">{p.source.prakrit.note}</p>}
        </div>
      )}
    </section>
  );
}

/** Consecutive bullets become one list; each paragraph stays its own. */
function groupItems(items: { list: boolean; runs: import("../../import/manuscript").Para }[]) {
  const out: { list: boolean; items: import("../../import/manuscript").Para[] }[] = [];
  for (const it of items) {
    const last = out[out.length - 1];
    if (it.list && last?.list) last.items.push(it.runs);
    else out.push({ list: it.list, items: [it.runs] });
  }
  return out;
}

/** How many characters of text a node holds, so a long translation is not set at the size of a short one. */
function textLen(n: React.ReactNode): number {
  if (n == null || typeof n === "boolean") return 0;
  if (typeof n === "string" || typeof n === "number") return String(n).length;
  if (Array.isArray(n)) return n.reduce((a: number, x) => a + textLen(x), 0);
  const props = (n as { props?: { p?: { t: string }[]; children?: React.ReactNode } }).props;
  if (props?.p) return props.p.reduce((a, r) => a + r.t.length, 0);
  return textLen(props?.children);
}
const trClass = (t: React.ReactNode, i: number) => {
  const n = textLen(t);
  return n > 260 ? "tr--long" : i === 0 ? (n > 150 ? "tr--run" : "tr--lead") : "tr--run";
};

export function Translation({ p, open }: { p: SegmentModel; open: boolean }) {
  if (!p.translation && p.translationNote) {
    return <section className="slot slot--tr" aria-label="Translation"><p className="meta">{p.translationNote}</p></section>;
  }
  if (!p.translation) {
    return (
      <section className="slot slot--tr inprep-box" aria-label="Translation">
        <p className="eye">Translation · in preparation</p>
        <div className="inprep-box__row">
          <p>A Visarga translation of {p.meta.title} is in preparation. Until then, the Sanskrit and its commentary are here to read.</p>
          <WaitlistForm list={`text:${p.meta.slug}`} button="Tell me when it’s ready" open={open} note="This list opens soon." />
        </div>
      </section>
    );
  }
  return (
    <section className="slot slot--tr" aria-label="Translation">
      {p.translation.map((t, i) => {
        const ns = p.notesByParagraph[i] ?? [];
        const wide = ns.some((n) => n.wide);
        return (
          <div key={i} className={`tr-row ${ns.length && !wide ? "tr-row--noted" : ""}`}>
            <p className={`tr ${trClass(t, i)}`}>
              {t}
              {ns.map((n) => <sup key={n.n} className="tn">{n.n}</sup>)}
            </p>
            {ns.length > 0 && (
              <div className="tr-notes">
                {ns.map((n) =>
                  n.items ? (
                    <div key={n.n} className="tnote tnote--rich">
                      {groupItems(n.items).map((g, k) =>
                        g.list ? (
                          <ul key={k} className="tnote__list">{g.items.map((r, j) => <li key={j}><Rich p={r} /></li>)}</ul>
                        ) : (
                          <p key={k}>{k === 0 && <span className="tnote__n">{n.n}</span>} <Rich p={g.items[0]} /></p>
                        ),
                      )}
                    </div>
                  ) : (
                    <p key={n.n} className="tnote"><span className="tnote__n">{n.n}</span> {n.text}</p>
                  ),
                )}
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}

export function Commentary({ p }: { p: SegmentModel }) {
  const c = p.commentary;
  if (!c.english && !c.sanskrit && !c.note) return null;
  const rest = (nodes: React.ReactNode[]) => (
    <>
      {nodes.slice(0, 2)}
      {nodes.length > 2 && (
        <details className="more">
          <summary>Read on · {nodes.length - 2} more {nodes.length - 2 === 1 ? "paragraph" : "paragraphs"}, on this page ↓</summary>
          {nodes.slice(2)}
        </details>
      )}
    </>
  );
  const english = c.english ? <div className="commentary">{rest(c.english)}</div> : null;
  const sanskrit = c.sanskrit ? (
    <div className="commentary commentary--sa" lang="sa-Latn">
      {rest(c.sanskrit.map((t, i) => <p key={i} className="sa-block">{t}</p>))}
      <p className="meta">Gaps in the transcription are marked […].</p>
    </div>
  ) : null;
  const deva = c.devanagari ? (
    <div className="commentary commentary--sa" lang="sa">{rest(c.devanagari.map((t, i) => <p key={i} className="deva deva--under">{t}</p>))}</div>
  ) : null;
  const tabs: TabSpec[] = [
    { id: "en", label: c.english ? "English" : "English · in preparation", disabled: !c.english, content: english },
    ...(c.sanskrit ? [{ id: "sa", label: c.devanagari ? "Transliteration" : "Sanskrit", content: sanskrit }] : []),
    ...(c.devanagari ? [{ id: "dv", label: "Devanāgarī", content: deva }] : []),
  ];
  return (
    <section className="slot slot--commentary" aria-label="Commentary">
      {c.label && <p className="eye eye-ink">{c.label}</p>}
      {c.note && <p className="meta">{c.note}</p>}
      {(c.english || c.sanskrit) && <Tabs label="Commentary language" tabs={tabs} initial={c.english ? "en" : "sa"} />}
    </section>
  );
}

export function ApparatusBox({ a }: { a: SegmentModel["apparatus"] }) {
  const nVar = a.variants.length;
  const nEnt = a.entries?.length ?? 0;
  const nInt = a.interp?.length ?? 0;
  const tabs: TabSpec[] = [];
  if (a.terms?.length) {
    tabs.push({
      id: "terms", label: "Terms", count: a.terms.length,
      content: <dl className="terms">{a.terms.map((t, i) => <div key={i} className="terms__row"><dt lang="sa-Latn"><Rich p={t.term} /></dt><dd><Rich p={t.text} /></dd></div>)}</dl>,
    });
  }
  if (nInt) tabs.push({ id: "int", label: "Notes on the text", count: nInt, content: <GkEntries entries={a.interp!} /> });
  if (nEnt) tabs.push({ id: "ent", label: "Readings", count: nEnt, content: <ApparatusEntries entries={a.entries!} /> });
  if (nVar) {
    tabs.push({
      id: "var", label: "Variants", count: nVar,
      content: (
        <>
          <ul className="variants-list" lang="sa-Latn">
            {a.variants.slice(0, 3).map((v, i) => <li key={i}><em>{v.lemma}</em>] <em>{v.reading}</em> <span className="sigla">{v.sigla?.join(", ")}</span></li>)}
          </ul>
          {nVar > 3 && (
            <details className="more">
              <summary>All {nVar} readings</summary>
              <ul className="variants-all" lang="sa-Latn">
                {a.variants.slice(3).map((v, i) => <li key={i}><em>{v.lemma}</em>] <em>{v.reading}</em> <span className="sigla">{v.sigla?.join(", ")}</span></li>)}
              </ul>
            </details>
          )}
        </>
      ),
    });
  }
  if (a.parallels) tabs.push({ id: "par", label: "Parallels", content: <p className="parallels">{a.parallels}</p> });
  if (a.notes.length) tabs.push({ id: "notes", label: "Notes", count: a.notes.length, content: <ul className="plain-list">{a.notes.map((t, i) => <li key={i} lang="sa-Latn">{t}</li>)}</ul> });
  if ((nVar || nEnt) && a.sigla) tabs.push({ id: "sig", label: "Sigla", content: <p className="meta">{a.sigla}</p> });
  if (a.revisions?.length) tabs.push({ id: "rev", label: "Revision", content: <div className="revision"><p className="eye">Changes from the first printing</p>{a.revisions.map((r, i) => <p key={i}><Rich p={r} /></p>)}</div> });
  if (!tabs.length) return null;
  return (
    <section className="slot slot--apparatus apparatus" aria-label="Apparatus">
      <Tabs label="Apparatus" tabs={tabs} />
    </section>
  );
}

async function Study({ p }: { p: SegmentModel }) {
  const s = p.study;
  const join = (
    <div className="joinband">
      <p>Read the full study of {s.any ? `all of ${p.meta.title}` : "the library"}</p>
      <p className="joinband__actions">
        <Link href="/join" className="btn btn-gold">Join · ${SITE.prices.memberYear} a year</Link>
        <Link href="/join#reduced" className="joinband__alt">Reduced rate ${SITE.prices.reducedMonth} a month</Link>
      </p>
    </div>
  );
  if (!s.any) {
    return (
      <section className="slot slot--study" aria-label="Study">
        <h2 className="h2 studying">Studying this {p.meta.unit.toLowerCase()}</h2>
        <MembersPanel title="Study" preview={false}>
          <p>Word by word, why each rendering, and an editorial reading are in preparation for this text.</p>
          <p className="meta">Members will find them here as they arrive. <Link href="/t/pratyabhijnahrdaya/1">See the study of The Heart of Recognition</Link>, which is ready now.</p>
        </MembersPanel>
      </section>
    );
  }
  const viewer = await currentViewer();
  const member = canAccess(viewer, "study:editorial-reading");
  const wbw = s.wordByWord;
  return (
    <section className="slot slot--study" aria-label="Study">
      <h2 className="h2 studying">Studying this {p.meta.unit.toLowerCase()}</h2>
      <p className="meta studying__sub">The opening of each is open; members read on.</p>
      {wbw && (
        <MembersPanel title="Word by word">
          <div className="wbw-wrap"><table className="wbw">
            <thead><tr><th>Word</th><th>Form</th><th>Stem / root</th><th>Sense</th></tr></thead>
            <tbody>
              {(canAccess(viewer, "study:word-by-word") ? wbw.rows : wbw.rows.slice(0, 2)).map((r) => (
                <tr key={r.word}><td lang="sa-Latn"><em>{r.word}</em></td><td>{r.form}</td><td lang="sa-Latn"><em>{r.root}</em></td><td>{r.sense}</td></tr>
              ))}
            </tbody>
          </table></div>
          {canAccess(viewer, "study:word-by-word") && <p className="meta">{wbw.compound}</p>}
        </MembersPanel>
      )}
      {s.reading && s.reading.length > 0 && (
        <MembersPanel title="Editorial reading">
          {member ? s.reading.map((para, i) => <p key={i}><Rich p={para} /></p>) : <p>{preview(plain(s.reading[0]), 230)}</p>}
        </MembersPanel>
      )}
      {s.unfolding && s.unfolding.length > 0 && (
        <MembersPanel title="Unfolding">
          {member ? s.unfolding.map((para, i) => <p key={i}><Rich p={para} /></p>) : <p>{preview(plain(s.unfolding[0]), 230)}</p>}
        </MembersPanel>
      )}
      {s.contemplation && s.contemplation.length > 0 && (
        <MembersPanel title="For contemplation">
          {member ? s.contemplation.map((para, i) => <p key={i}><Rich p={para} /></p>) : <p>{preview(plain(s.contemplation[0]), 230)}</p>}
        </MembersPanel>
      )}
      {!wbw && <p className="meta inprep">Word by word and the reasons behind each rendering are in preparation for this {p.meta.unit.toLowerCase()}. Members will find them here as they arrive.</p>}
      {join}
    </section>
  );
}

/* ── The page ───────────────────────────────────────────────────────── */

export async function PageView({ page }: { page: PageModel }) {
  const open = isConfigured();
  if (page.kind === "matter") return <Matter page={page} open={open} />;
  const showDivision = page.division && (page.firstInDivision ? <DivisionFull d={page.division} /> : <DivisionLine d={page.division} />);
  return (
    <div className="wrap reader seg">
      <Bar page={page} withFacing />
      <div className="reader__grid">
        <article className="reader__main">
          {showDivision}
          {page.lead && (
            <aside className="lead-box" aria-label={page.lead.title}>
              <p className="eye">{page.lead.title}{page.lead.pages ? ` · ${page.lead.pages}` : ""}</p>
              <div className="lead-box__body">{page.lead.body}</div>
            </aside>
          )}
          <p className="ref"><span className="ref__label">{page.referenceLabel.toUpperCase()}</span>{page.referenceMore.length > 0 && <span className="ref__more"> · {page.referenceMore.join(" · ")}</span>}</p>
          {page.heading ? <h1 className="seg-title">{page.heading}</h1> : <h1 className="sr-only">{page.referenceLabel}</h1>}
          <div className="slot-pair">
            <Source p={page} />
            <Translation p={page} open={open} />
          </div>
          <Commentary p={page} />
          <ApparatusBox a={page.apparatus} />
          <Study p={page} />
        </article>
        <Sidebar page={page} open={open} />
      </div>
      <PhoneBar page={page} />
    </div>
  );
}

function Matter({ page, open }: { page: MatterModel; open: boolean }) {
  return (
    <div className="wrap reader seg">
      <Bar page={page} withFacing={false} />
      <div className="reader__grid">
        <article className="reader__main matter">
          <p className="eye">{page.eyebrow}</p>
          <h1 className="seg-title">{page.title}</h1>
          {page.body}
        </article>
        <Sidebar page={page} open={open} />
      </div>
      <PhoneBar page={page} />
    </div>
  );
}
