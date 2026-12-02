import Link from "next/link";
import { SITE } from "../../lib/site";
import { isConfigured } from "../../lib/waitlist";
import { collections, statusOf, textBySlug } from "../../lib/corpus";
import { liveItems, todoGroups } from "../../lib/shelf";
import { sutra } from "../../lib/heart";
import { Cover } from "../Cover";
import { Rich } from "../RichText";
import { WaitlistForm } from "../WaitlistForm";

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export async function HomePage() {
  const heart = textBySlug("pratyabhijnahrdaya")!;
  const c = collections()[0];
  const s1 = sutra(1)!;
  const s2 = sutra(2)!;
  const open = isConfigured();
  const live = await liveItems();
  const groups = await todoGroups();
  const next = groups.flatMap((g) => g.texts).slice(0, 4);
  const todoCount = groups.reduce((n, g) => n + g.texts.length, 0);
  return (
    <>
      <section className="hero ht on-indigo">
        <div className="wrap home-hero">
          <div>
            <p className="eye eye-on-indigo">An open library of Sanskrit philosophy</p>
            <h1 className="hero__title">Read the texts in full. Study them closely.</h1>
            <p className="hero__lead">
              Sanskrit, translation and commentary, free to read and cite, improved in dated versions. Members get the
              study around each text: every word parsed, every rendering explained.
            </p>
            <p className="hero__actions">
              <Link href="/t/pratyabhijnahrdaya/1" className="btn btn-gold">Start reading</Link>
              <Link href="/join" className="btn btn-outline-light">See what members get</Link>
            </p>
          </div>
          <div className="home-hero__cover"><Cover t={heart} c={c} /></div>
        </div>
      </section>

      <section className="wrap section">
        <div className="section__head"><div><p className="eye">The shelf</p><h2 className="h2">Recently added</h2></div><Link href="/shelf/completed">All {live.length} completed →</Link></div>
        <div className="home-shelf">
          <div>
            <ul className="recent">
              {live.slice(0, 4).map(({ t, version, date, kind }) => (
                <li key={t.slug}>
                  <strong className="recent__title"><Link href={`/t/${t.slug}`}>{t.englishTitle ?? t.titleIast}</Link></strong>
                  <span className="tag tag-open">{kind === "Translation" ? `Live · ${version}` : "Sanskrit only"}</span>
                  <span className="meta recent__meta">{t.author} · {kind === "Translation" ? "Sanskrit with translation" : "Sanskrit, translation in preparation"} · Added {fmtDate(date)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eye">Still to do · {todoCount}</p>
            <ul className="shelf-now">
              {next.map((t) => (
                <li key={t.slug}><span className="tag tag-plain">{statusOf(t)?.label ?? "Planned"}</span> <strong><Link href={`/t/${t.slug}`}>{t.englishTitle ?? t.titleIast}</Link></strong> <span className="meta">{t.author}</span></li>
              ))}
            </ul>
            <p><Link href="/shelf/to-do">See everything still to do →</Link></p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap section">
          <p className="eye">One sūtra, two layers</p>
          <h2 className="h2">The text is open. The study is what members get.</h2>
          <div className="layers">
            <div className="layers__open">
              <p className="preview__deva big" lang="sa">{s1.devanagari}</p>
              <p className="iast" lang="sa-Latn">{s1.iast}</p>
              <p className="layers__en"><Rich p={s1.rendering} /></p>
              <p className="eye">Open · Sanskrit · translation · commentary · variants</p>
            </div>
            <ul className="layers__members">
              <li><span className="tag-members">Members</span> Word by word: citiḥ · svatantrā · viśva-siddhi-hetuḥ</li>
              <li><span className="tag-members">Members</span> Editorial reading of the sūtra</li>
              <li><span className="tag-members">Members</span> Why each rendering was chosen</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="weekly" className="wrap section weekly">
        <p className="eye">This week’s verse</p>
        <p className="preview__deva big" lang="sa">{s2.devanagari.replace(/[\s\u00A0]*॥.*$/, "")}</p>
        <p className="layers__en"><Rich p={s2.rendering} /></p>
        <p className="meta">One verse a week, with a short note, in your inbox. Free.</p>
        <WaitlistForm list="weekly-verse" button="Send me the weekly verse" open={open} note="The weekly verse opens soon." />
      </section>

      <section className="band">
        <div className="wrap section">
          <div className="section__head"><div><p className="eye">Membership</p><h2 className="h2">One membership, every text’s study materials</h2></div><Link href="/join">Compare open and members →</Link></div>
          <div className="tiers">
            <div className="tier"><p className="eye">Reader</p><p className="tier__price">Free</p><p>Every text, a free account to save your place, the weekly verse</p></div>
            <div className="tier"><p className="eye">Member</p><p className="tier__price">${SITE.prices.memberYear} / year</p><p>or ${SITE.prices.memberMonth} a month. All study materials and the monthly Notebook</p></div>
            <div className="tier"><p className="eye">Reduced rate</p><p className="tier__price">${SITE.prices.reducedMonth} / month</p><p>For students and anyone on a low income. Honour system</p></div>
            <div className="tier"><p className="eye">Founding member</p><p className="tier__price">${SITE.prices.foundingYear} / year</p><p>Kept for life. First {SITE.foundingPlaces} only. <Link href="/founding">Reserve a place →</Link></p></div>
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="section__head"><div><p className="eye">Coming to Visarga</p><h2 className="h2">Planned, and opening when they’re ready</h2></div><Link href="/coming">What has to happen first →</Link></div>
        <ul className="coming-strip">
          <li><strong>The editors’ table</strong> Scholars offer readings for the next version</li>
          <li><strong>Reading rooms</strong> Live cohorts reading one text together</li>
          <li><strong>Adopt a text</strong> Patrons fund a new translation</li>
          <li><strong>Print editions</strong> Stable versions as Visarga editions</li>
          <li><strong>Institutions</strong> Licences for libraries and departments</li>
        </ul>
      </section>
    </>
  );
}
