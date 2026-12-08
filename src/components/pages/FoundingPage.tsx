import Link from "next/link";
import { SITE } from "../../lib/site";
import { countOnList, isConfigured } from "../../lib/waitlist";
import { sutra } from "../../lib/heart";
import { WaitlistForm } from "../WaitlistForm";
import { Rich } from "../RichText";

export async function FoundingPage() {
  const open = isConfigured();
  const claimed = await countOnList("founding");
  const pct = claimed === null ? 0 : Math.min(100, (claimed / SITE.foundingPlaces) * 100);
  const previews = [1, 2, 3].map((n) => sutra(n)!);

  return (
    <>
      <section className="hero hero--founding ht on-indigo">
        <div className="hero__mark" aria-hidden="true">
          <span className="hero__disc hero__disc--a" />
          <span className="hero__disc hero__disc--b" />
        </div>
        <div className="wrap founding__grid">
          <div className="founding__copy">
            <p className="eye eye-on-indigo">An open library of Sanskrit philosophy</p>
            <h1 className="hero__title">The texts, free to read. The study around them, for members.</h1>
            <p className="hero__lead">
              Sanskrit, translation and commentary, open to everyone and improved in dated versions. Members get the
              close reading: every word parsed, every rendering explained, every argument mapped.
            </p>
            <p className="hero__actions">
              <Link href="/t/pratyabhijnahrdaya/1" className="btn btn-gold">Start reading The Heart of Recognition</Link>
              <Link href="/shelf" className="btn btn-outline-light">Browse all the texts</Link>
            </p>
          </div>
          <aside className="foundcard" aria-labelledby="founding-title">
            <p id="founding-title" className="eye">Founding members</p>
            <p className="foundcard__price">
              <span className="foundcard__amt">${SITE.prices.foundingYear}</span> <span>a year, kept for life</span>
            </p>
            <p className="foundcard__text">
              For the first {SITE.foundingPlaces} members only, before and at launch. The usual price will be ${SITE.prices.memberYear} a year.
            </p>
            <div className="bar" role="img" aria-label={claimed === null ? `${SITE.foundingPlaces} founding places` : `${claimed} of ${SITE.foundingPlaces} places claimed`}>
              <span className="bar__fill" style={{ width: `${pct}%` }} />
            </div>
            <p className="foundcard__count">
              {claimed === null ? `${SITE.foundingPlaces} places in all` : `${claimed} of ${SITE.foundingPlaces} places claimed`}
            </p>
            <WaitlistForm
              list="founding"
              button="Reserve my founding place"
              open={open}
              note="Founding places open soon. Check back shortly."
            />
            <p className="foundcard__fine">We will email you when founding membership opens. Nothing is charged until then.</p>
            <p className="foundcard__alt"><Link href="#weekly">Or get the weekly verse, free</Link></p>
          </aside>
        </div>
      </section>

      <section className="band">
        <div className="wrap section">
          <p className="eye">The first text · open now as a preview</p>
          <h2 className="h2">The Heart of Recognition</h2>
          <p className="meta founding__sub">
            <span>Kṣemarāja’s <em>Pratyabhijñāhṛdaya</em> · twenty sūtras with the author’s commentary · Kashmir, 11th century</span>
            <Link href="/t/pratyabhijnahrdaya/1" className="founding__more">Read sūtra 1 in full →</Link>
          </p>
          <div className="previews">
            {previews.map((s) => (
              <article key={s.n} className="preview">
                <p className="eye preview__eye">Sūtra {s.n}</p>
                <p className="preview__deva" lang="sa">{s.devanagari.replace(/[\s\u00A0]*॥.*$/, "")}</p>
                <p className="preview__en"><Rich p={s.rendering} /></p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section two-col">
        <div>
          <p className="eye eye-blue">Free, always</p>
          <h2 className="h2">The text itself</h2>
          <ul className="plain">
            <li>Sanskrit in Devanāgarī and transliteration</li>
            <li>The English translation</li>
            <li>The author’s commentary in English</li>
            <li>Variant readings of the manuscripts</li>
            <li>Every version, dated and citable</li>
          </ul>
        </div>
        <div>
          <p className="eye">For members</p>
          <h2 className="h2">The study around it</h2>
          <ul className="plain">
            <li>Every word: its form, stem or root, and sense</li>
            <li>Why each rendering was chosen, with the alternatives</li>
            <li>An editorial reading of every sūtra</li>
            <li>Study guides and argument maps</li>
            <li>The Notebook: one hard passage, each month</li>
          </ul>
        </div>
      </section>

      <section className="band">
        <div className="wrap section faq">
          <div>
            <p className="eye">Questions</p>
            <h2 className="h2">Before you join</h2>
          </div>
          <div>
            <div className="qa"><h3>Will the translations stay free?</h3><p>Yes. The Sanskrit, the translation and the commentary are free to read and cite. Paywalls never cover the text.</p></div>
            <div className="qa"><h3>Who makes Visarga?</h3><p>The Visarga editors. Every text names its sources, shows its variant readings and records every change. <Link href="/method">Read our method</Link>.</p></div>
            <div className="qa"><h3>What if ${SITE.prices.memberYear} a year is too much?</h3><p>Students and anyone on a low income can join for ${SITE.prices.reducedMonth} a month. No proof asked.</p></div>
            <div className="qa"><h3>I teach Sanskrit or Indian philosophy.</h3><p>Teachers of a Visarga text get a free membership, and can give a year to their students.</p></div>
          </div>
        </div>
      </section>

      <section id="weekly" className="wrap section weekly">
        <p className="eye">The weekly verse</p>
        <h2 className="h3">One verse a week, with a short note, in your inbox. Free.</h2>
        <WaitlistForm list="weekly-verse" button="Send me the weekly verse" open={open} note="The weekly verse opens soon." />
      </section>
    </>
  );
}
