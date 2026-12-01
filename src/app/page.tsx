import Link from "next/link";
import { HOME_COVERS, collections, countAll, textBySlug, textsIn } from "../lib/corpus";
import { Cover } from "../components/Cover";
import { Spine } from "../components/Spine";

export default function Home() {
  const cols = collections();
  const covers = HOME_COVERS.map((s) => textBySlug(s)).filter((t) => !!t);
  const colOf = (n: number) => cols.find((c) => c.number === n)!;

  return (
    <>
      <section className="hero ht on-indigo">
        <div className="wrap hero__inner">
          <p className="eye eye-on-indigo">A commons for reading Sanskrit thought</p>
          <p className="hero__deva" lang="sa">विसर्गः</p>
          <h1 className="hero__title">Pull up a chair at the table of the śāstras.</h1>
          <p className="hero__lead">
            Open translations of Sanskrit philosophy, revised in the open by the scholars who read them, and
            published, edition by edition, in Tarka Editions.
          </p>
          <p className="hero__actions">
            <Link href="/t/pratyabhijnahrdaya" className="btn btn-gold">Start with the Heart of Recognition</Link>
            <Link href="/table" className="btn btn-outline-light">Join the editors’ table</Link>
          </p>
        </div>
        <div className="hero__mark" aria-hidden="true">
          <span className="hero__disc hero__disc--a" />
          <span className="hero__disc hero__disc--b" />
        </div>
      </section>

      <section className="wrap section">
        <p className="eye">Three ways in</p>
        <div className="ways">
          <div className="way">
            <p className="way__eye eye">I read Sanskrit</p>
            <p className="way__text">Open the Devanāgarī, weigh the readings, offer your own.</p>
            <Link href="/shelf">Go to the texts →</Link>
          </div>
          <div className="way">
            <p className="way__eye eye">I think with philosophy</p>
            <p className="way__text">Follow the arguments: who answers whom, across the schools.</p>
            <Link href="/shelf/indian-philosophy">Map the debates →</Link>
          </div>
          <div className="way">
            <p className="way__eye eye">I’m curious</p>
            <p className="way__text">Begin in English, with a short text and a guide to its words.</p>
            <Link href="/t/pratyabhijnahrdaya">Start with a short text →</Link>
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="section__head">
          <div>
            <p className="eye">Now open</p>
            <h2 className="h2">On the table this season</h2>
          </div>
          <Link href="/shelf">All texts →</Link>
        </div>
        <div className="covers">
          {covers.map((t) => (
            <Cover key={t!.slug} t={t!} c={colOf(t!.collectionNumber)} />
          ))}
        </div>
      </section>

      <section className="shelf-band">
        <div className="wrap shelf-band__inner">
          <div className="shelf-band__text">
            <p className="eye">The shelf</p>
            <h2 className="h2">Five collections, one cloth colour each</h2>
            <p className="lead">
              {countAll()} texts are planned: the Pratyabhijñā at the centre, surrounded by the schools it argued
              with, the tantras it presupposes, the yogas it reread, and the aesthetics it shaped.
            </p>
          </div>
          <div className="spines" role="list">
            {cols.map((c) => (
              <Spine key={c.number} c={c} count={textsIn(c.number).length} />
            ))}
          </div>
        </div>
      </section>

      <section className="band-dark on-indigo">
        <div className="wrap band-dark__inner">
          <div>
            <p className="eye eye-on-indigo">From margin note to hardback</p>
            <h2 className="h2 band-dark__title">Every stable edition becomes a book, with every contributor named in it.</h2>
          </div>
          <div>
            <p className="band-dark__text">
              Offer a reading; the general editor decides; accepted work enters the next version. Each
              whole-number version is printed in Tarka Editions, and each text’s own fund pays the people who made it.
            </p>
            <p className="hero__actions">
              <Link href="/table" className="btn btn-gold">How the table works</Link>
              <Link href="/editions" className="btn btn-outline-light">See the editions</Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
