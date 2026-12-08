import type { Metadata } from "next";
import { SITE } from "../../lib/site";
import { countOnList, isConfigured, type ListName } from "../../lib/waitlist";
import { WaitlistForm } from "../../components/WaitlistForm";

/** The sign-up counts on this page refresh every minute. */
export const revalidate = 60;

export const metadata: Metadata = { title: "Coming to Visarga" };

const PROGRAMMES: { list: ListName; title: string; what: string; gate: string; earliest: string; target: number | null; button: string }[] = [
  { list: "editors-table", title: "The editors’ table", what: "Sanskritists and philosophers offer readings and notes for the next version of a text, credited by name or pseudonym.", gate: "The first text reaches version 1.0, and a review process is in place.", earliest: "Earliest late 2027", target: null, button: "Note interest" },
  { list: "reading-rooms", title: "Reading rooms", what: "Small live cohorts that read one text together over several weeks, with a leader who knows it well.", gate: "150 people on the waiting list, and a leader ready to teach.", earliest: "Earliest 2028", target: 150, button: "Tell me" },
  { list: "adopt-a-text", title: "Adopt a text", what: "Patrons fund the translation of a text they care about, with a public ledger of where the money goes.", gate: "Visarga can receive and account for gifts properly, with the ledger public.", earliest: "Earliest 2029", target: null, button: "Tell me" },
  { list: "institutions", title: "Institutional licences", what: "Membership for a library, department or school, with access for everyone on its network.", gate: "Five texts are live with full study materials.", earliest: "Earliest 2029", target: null, button: "Send an enquiry" },
  { list: "print-editions", title: "Print editions", what: "Stable versions of each text as Visarga editions: Sanskrit, translation and apparatus in one book.", gate: "A stable version, a publisher, and the rights to print the Sanskrit.", earliest: "Earliest 2029", target: null, button: "Tell me" },
];

export default async function Coming() {
  const open = isConfigured();
  const counts = await Promise.all(PROGRAMMES.map((p) => countOnList(p.list)));
  return (
    <>
      <section className="page-head wrap">
        <p className="eye">Coming to Visarga</p>
        <h1 className="h1">Where Visarga is going, and what has to happen first</h1>
        <p className="lead">Each of these opens only when its conditions are met. Dates are planned, not promised; we update this page every quarter and write to each waiting list when anything changes.</p>
        <p className="meta"><span className="tag tag-open">Live</span> Reading the texts · membership and study materials, from {SITE.launchLabel.replace("Opening ", "")}</p>
      </section>
      <section className="wrap section">
        <ul className="programmes">
          {PROGRAMMES.map((p, i) => (
            <li key={p.list} className="programme">
              <div>
                <p><span className="tag tag-plain">Announced</span></p>
                <h2 className="h3">{p.title}</h2>
                <p>{p.what}</p>
              </div>
              <div><p className="eye">Opens when</p><p>{p.gate}</p><p className="meta">{p.earliest}</p></div>
              <div>
                <p className="eye">Waiting list</p>
                {counts[i] !== null && (
                  <>
                    <p className="meta">{p.target ? `${counts[i]} of ${p.target} waiting` : `${counts[i]} waiting`}</p>
                    {p.target ? <div className="bar bar--gold"><span className="bar__fill" style={{ width: `${Math.min(100, ((counts[i] ?? 0) / p.target) * 100)}%` }} /></div> : null}
                  </>
                )}
                <WaitlistForm list={p.list} button={p.button} open={open} note="Waiting lists open soon." />
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="band">
        <div className="wrap section">
          <h2 className="h2">The release schedule</h2>
          <p className="meta">One text at a time, each with full study materials before the next begins.</p>
          <ul className="shelf-now">
            <li><span className="tag tag-open">Live · {SITE.version}</span> <strong>The Heart of Recognition</strong></li>
            <li><span className="tag tag-plain">Planned</span> Second text: to be announced</li>
            <li><span className="tag tag-plain">Planned</span> Third text: to be announced</li>
          </ul>
        </div>
      </section>
    </>
  );
}
