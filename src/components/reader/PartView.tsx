import Link from "next/link";
import { isConfigured } from "../../lib/waitlist";
import { SITE } from "../../lib/site";
import { pageNeighbours, type Part } from "../../lib/parts";
import { studyData } from "../../lib/reader";
import { CopyButton } from "../CopyButton";
import { MembersPanel } from "../MembersPanel";
import { WaitlistForm } from "../WaitlistForm";
import { SavePlace } from "../SavePlace";
import { ContentsSheet } from "./Chrome";
import { ReaderSettings } from "./ReaderSettings";
import { SourceControls } from "./SourceToggle";
import { ReaderContents } from "./ReaderContents";
import { ApparatusBox, Commentary, DivisionFull, DivisionLine, Source, Translation } from "./PageView";
import { StudyPanels } from "./StudyPanels";
import { JoinWhenNotMember, StudyGate, UnitStudy } from "./StudyGate";
import type { Meta, SegmentModel } from "./types";

/**
 * A reading page: one part of a text (a chapter, a section, or a run of short sections), its units
 * one after another down the page. Each unit has its own anchor, reference and citation. Nothing here
 * depends on who is reading, so the page is built once; members' study arrives in the browser (StudyGate).
 */

const href = (m: Meta, key: string) => `${m.base ?? `/t/${m.slug}`}/${key}`;

function Unit({ p, first, open }: { p: SegmentModel; first: boolean; open: boolean }) {
  const study = studyData(p.study, false);
  const hasApparatus = !!(p.apparatus.variants.length || p.apparatus.entries?.length || p.apparatus.parallels || p.apparatus.notes.length || p.apparatus.terms?.length || p.apparatus.revisions?.length);
  return (
    <section id={p.key} className="unit" aria-label={p.referenceLabel}>
      {p.division && (p.firstInDivision ? <DivisionFull d={p.division} /> : first ? <DivisionLine d={p.division} /> : null)}
      {p.lead && (
        <aside className="lead-box" aria-label={p.lead.title}>
          <p className="eye">{p.lead.title}{p.lead.pages ? ` · ${p.lead.pages}` : ""}</p>
          <div className="lead-box__body">{p.lead.body}</div>
        </aside>
      )}
      <p className="ref">
        <a href={`#${p.key}`} className="ref__label">{p.referenceLabel.toUpperCase()}</a>
        {p.referenceMore.length > 0 && <span className="ref__more"> · {p.referenceMore.join(" · ")}</span>}
      </p>
      {p.heading && <h2 className="seg-title unit__title">{p.heading}</h2>}
      <div className="slot-pair">
        <Source p={p} controls={false} />
        <Translation p={p} open={open} />
      </div>
      <Commentary p={p} />
      <details className="unit__more">
        <summary>
          {[hasApparatus && "Apparatus", study && "Study", "Cite"].filter(Boolean).join(" · ")}
        </summary>
        {hasApparatus && <ApparatusBox a={p.apparatus} />}
        {study && (
          <section className="slot slot--study" aria-label="Study">
            <UnitStudy k={p.key}><StudyPanels s={study} full={false} /></UnitStudy>
          </section>
        )}
        <div className="citebox citebox--unit">
          <p>{p.citation}</p>
          <p className="meta"><CopyButton text={p.citation} /> · <CopyButton text={p.bibtex} label="BibTeX" /></p>
        </div>
      </details>
    </section>
  );
}

function Pager({ m, part }: { m: Meta; part: Part }) {
  const nb = pageNeighbours(m, part.key);
  return (
    <nav className="pager" aria-label="Previous and next page">
      {nb.prev ? <Link href={href(m, nb.prev.key)} className="pager__prev"><span className="eye">Previous</span>{nb.prev.label}</Link> : <span />}
      {nb.next ? <Link href={href(m, nb.next.key)} className="pager__next"><span className="eye">Next</span>{nb.next.label}</Link> : <span />}
    </nav>
  );
}

export function PartView({ meta: m, part, units }: { meta: Meta; part: Part; units: SegmentModel[] }) {
  const open = isConfigured();
  const nb = pageNeighbours(m, part.key);
  const studied = units.filter((u) => u.study.any).map((u) => u.key);
  const noStudy = units.length > 0 && studied.length === 0;
  return (
    <div className="wrap reader seg part">
      <div className="reader__bar locbar">
        <span className="locbar__nav">
          {nb.prev ? <Link href={href(m, nb.prev.key)} title={nb.prev.label}>‹ Previous</Link> : <span className="muted">‹</span>}
          <strong>Page {part.n} of {part.of}</strong>
          {nb.next ? <Link href={href(m, nb.next.key)} title={nb.next.label}>Next ›</Link> : <span className="muted">end ›</span>}
        </span>
        <span className="locbar__tools">
          <ContentsSheet><ReaderContents m={m} current={part.key} /></ContentsSheet>
          <span className="locbar__meta">{m.version} · working draft</span>
          <SavePlace slug={m.slug} pageKey={part.key} />
          <ReaderSettings />
        </span>
      </div>
      <div className="reader__grid">
        <StudyGate slug={m.slug} keys={studied}>
          <article className="reader__main">
            <header className="parthead">
              <p className="eye">{m.title}</p>
              <h1 className="parthead__title">{part.label}</h1>
              {part.label !== part.range && <p className="parthead__range">{part.range}</p>}
              <SourceControls />
            </header>
            {units.map((u, i) => <Unit key={u.key} p={u} first={i === 0} open={open} />)}
            {studied.length > 0 && (
              <JoinWhenNotMember>
                <div className="joinband">
                  <p>Read the full study of {m.title}: word by word, the editorial reading, and more</p>
                  <p className="joinband__actions">
                    <Link href="/join" className="btn btn-gold">Join · ${SITE.prices.memberYear} a year</Link>
                    <Link href="/join#reduced" className="joinband__alt">Reduced rate ${SITE.prices.reducedMonth} a month</Link>
                  </p>
                </div>
              </JoinWhenNotMember>
            )}
            {noStudy && (
              <MembersPanel title="Study" preview={false}>
                <p>Word by word, why each rendering, and an editorial reading are in preparation for this text.</p>
                <p className="meta">Members will find them here as they arrive. <Link href="/t/pratyabhijnahrdaya/1">See the study of The Heart of Recognition</Link>, which is ready now.</p>
              </MembersPanel>
            )}
            <Pager m={m} part={part} />
          </article>
        </StudyGate>
        <aside className="reader__side">
          <div className="side-contents"><ReaderContents m={m} current={part.key} /></div>
          <aside className="sources">
            <p className="sources__h">Sources and licences</p>
            <p>{m.sourceLines}</p>
            <p>{m.licenceLines}</p>
            <p className="meta">Every {m.unit.toLowerCase()} has its own link and citation: open “Cite” under it.</p>
            <p><Link href="/method">Our method</Link></p>
          </aside>
          <div className="weekbox">
            <p>One verse a week, free, by email.</p>
            <WaitlistForm list="weekly-verse" button="Send it to me" open={open} note="The weekly verse opens soon." />
          </div>
        </aside>
      </div>
      <nav className="phonebar" aria-label="Previous and next">
        {nb.prev ? <Link href={href(m, nb.prev.key)}>‹ Previous</Link> : <span />}
        <span className="muted">{part.n} / {part.of}</span>
        {nb.next ? <Link href={href(m, nb.next.key)}>Next ›</Link> : <span />}
      </nav>
    </div>
  );
}
