import Link from "next/link";
import type { Metadata } from "next";
import { SITE } from "../../lib/site";
import { sanskritSource } from "../../lib/heart";

export const metadata: Metadata = { title: "Our method" };

type Stage = { n: number; name: string; text: React.ReactNode; standards: string[] };

const STAGES: Stage[] = [
  {
    n: 1,
    name: "Set",
    text: <>The editors set the Sanskrit from a named printed edition, recording the manuscripts that edition collated and any digital transcription used, with its licence. Where the manuscripts disagree, the readings are printed with their sigla. Where we emend, the emendation is marked as ours, with the reason.</>,
    standards: ["Sources named", "Variant readings shown"],
  },
  {
    n: 2,
    name: "Drafted",
    text: <>
      <p>The first translation is made with the help of a large language model, working from the Sanskrit the editors have set. The editors, who are trained in Sanskrit and philology, guide the drafting, correct what they can, and release the result as a working draft, version 0.1.</p>
      <p>A draft is not a finished translation, and we don’t present it as one. Language models read Sanskrit well enough to be useful and badly enough to be dangerous. They flatten technical terms that a school uses in a precise sense. They can misread the structure of a long compound, or say it’s the author speaking when it’s the opponent (the <em>pūrvapakṣa</em>). They miss quotations from other works and supply subjects the Sanskrit leaves unstated. Some of these mistakes are easy to spot. Others read smoothly and are wrong. So every text says which parts were drafted with a model, which model and when, and which passages a reader of Sanskrit has since revised or checked.</p>
    </>,
    standards: ["Machine work disclosed"],
  },
  {
    n: 3,
    name: "Revised in the open",
    text: <>Specialists, philologists and careful readers propose better readings, corrections to the translation, notes on terms and identifications of quotations. The editors weigh each proposal against the Sanskrit. Each change they accept is dated, with what it replaced and why, and credited the way the contributor chooses. Members can compare any two versions side by side.</>,
    standards: ["Every change recorded"],
  },
  {
    n: 4,
    name: "Reviewed and published",
    text: <>Once enough of the text has been checked and revised, outside readers review it against the Sanskrit, line by line. Reviewers who agree to be named are listed on the text. The reviewed text becomes version 1.0, the Visarga edition: the version we stand behind and publish. Every version, draft or edition, keeps a permanent link, so a citation always points to the text the writer read.</>,
    standards: ["Reviewed before 1.0", "Versions dated and citable"],
  },
];

const ALL_STANDARDS = STAGES.flatMap((s) => s.standards);

export default function Method() {
  const src = sanskritSource();
  // The Heart of Recognition is a working draft: set, drafted, open for revision, not yet reviewed.
  const heartStage = 2;
  return (
    <>
      <section className="page-head wrap">
        <p className="eye">Our method</p>
        <h1 className="h1">Drafts made quickly. Editions made carefully. Everything is visible.</h1>
        <div className="lead">
          <p>
            Hundreds of works of Sanskrit philosophy have never been translated into a modern language, and many more survive
            in a single old edition that few can find. The people who can read them closely are a small group, and it gets
            smaller every year. We don’t think the world should have to wait for them. So Visarga’s first drafts are made with
            the help of language models, and its editions are made by people who read Sanskrit, in the open, over time.
          </p>
          <p>
            Drafts made this way will sometimes be wrong. So we don’t ask you to trust a translator’s name; we show where the
            work comes from. <strong>Judge the work by its apparatus</strong>: the edition and manuscripts the Sanskrit is set
            from, the places where those manuscripts disagree, how the draft was made, every change made to it since and who
            proposed it, and who reviewed it. Everything a reader needs to check a translation against the Sanskrit is on the
            page, so no one has to take our word for it.
          </p>
        </div>
      </section>

      <section className="wrap section">
        <p className="eye">The life of a text</p>
        <h2 className="h2">From a Sanskrit edition to a Visarga edition, in four stages</h2>
        <p className="lead">
          We do this for readers who need these texts but don’t work in Sanskrit: Indologists in other fields, philosophers,
          historians, cultural theorists, scholar-practitioners, students. A careful draft that anyone can read and argue with
          is worth more to them than a perfect translation that doesn’t exist yet. Each stage below meets the standards marked
          beside it.
        </p>
        <ol className="standards stages">
          {STAGES.map((st) => (
            <li key={st.name}>
              <span className="standards__n">{st.n}</span>
              <div>
                <h3 className="h3">{st.name}</h3>
                <div className="stages__text">{st.n === 2 ? st.text : <p>{st.text}</p>}</div>
                <ul className="stages__tags" aria-label="Standards met at this stage">
                  {st.standards.map((t) => <li key={t}>{t}</li>)}
                </ul>
              </div>
            </li>
          ))}
        </ol>
        <p className="lead stages__close">
          No text reaches 1.0 because a model produced it. It reaches 1.0 because people who read Sanskrit have checked it.
        </p>
        <p className="stages__strip">
          <span className="eye">Six standards every text meets</span>{" "}
          {ALL_STANDARDS.map((t, i) => <span key={t}>{i > 0 && " · "}{t}</span>)}
        </p>
      </section>

      <section className="band">
        <div className="wrap section">
          <p className="eye">See it on a text</p>
          <h2 className="h2"><Link href="/t/pratyabhijnahrdaya">The Heart of Recognition</Link></h2>
          <ol className="stage-track" aria-label="Stage reached">
            {STAGES.map((st) => (
              <li key={st.name} className={st.n < heartStage ? "is-done" : st.n === heartStage ? "is-current" : ""}>
                <span>{st.n}</span> {st.name}
              </li>
            ))}
          </ol>
          <table className="lic">
            <tbody>
              <tr><th>1 · Set</th><td>
                Printed edition: Kashmir Series of Texts and Studies, vol. 3, ed. J. C. Chatterji, Srinagar 1911.<br />
                Digital text: Muktabodha Digital Library, e-text M00350 (revision 0, 26 June 2016), <a href={src.licenceUrl}>{src.licence}</a>.<br />
                Manuscripts recorded: k, kh, g, ṅ, as collated in the 1911 edition.<br />
                Emendations: 2, and one sūtra restored: sūtra 8 <em>sarvadarśanasthitayaḥ</em> for the e-text’s <em>sarvadarśanastitayaḥ</em>; the opening verse <em>paramārthāvabhāsine</em> for <em>paramarthāvabhāsine</em>; sūtra 11 restored as <em>ābhāsanaraktivimarśanabījāvasthāpanavilāpanatastāni</em>. Twenty gaps in the transcription are marked […].
              </td></tr>
              <tr><th>2 · Drafted</th><td>{SITE.version} · working draft</td></tr>
              <tr><th>3 · Revised</th><td>Open for proposals. Every accepted change appears in the text’s history.</td></tr>
              <tr><th>4 · Reviewed</th><td>Not yet. Review planned before 1.0.</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="wrap section two-col">
        <div>
          <p className="eye">Credit</p>
          <h2 className="h2">Who the Visarga editors are</h2>
          <p>A small group who read Sanskrit philosophy closely. We don’t sign the translations: they are made by many hands, and the record shows whose. Anyone who contributes a reading or a note is credited the way they choose: by name, by a pen name, or as one of the Visarga editors. Each version’s record lists every contribution it adopted.</p>
        </div>
        <div>
          <p className="eye">Licences</p>
          <table className="lic">
            <thead><tr><th>Layer</th><th>Licence</th></tr></thead>
            <tbody>
              <tr><td>English translation and commentary</td><td>CC BY-SA 4.0, credited to the Visarga editors</td></tr>
              <tr><td>Sanskrit text</td><td>As its source allows, shown on each text</td></tr>
              <tr><td>Variant readings and notes</td><td>CC BY-SA 4.0</td></tr>
              <tr><td>Study materials and analysis</td><td>© Visarga, for members</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="band">
        <div className="wrap section">
          <p className="eye">Take part</p>
          <h2 className="h2">Help turn a draft into an edition</h2>
          <div className="lead">
            <p>This only works if the people who know these texts best take part. If you read Sanskrit, we’re asking you to read a draft, find where it goes wrong, and help fix it. You don’t have to translate a whole work. One corrected compound, one identified quotation or one better rendering of a technical term improves the text for everyone who reads it after you, and the record will show it was yours.</p>
            <p>The commentators of these traditions worked the same way: a text was read, explained, disputed and refined across many hands. We’re making a first draft available so that work can begin sooner.</p>
          </div>
          <div className="notice">
            <strong>Write to the editors.</strong>{" "}
            {SITE.contactEmail ? <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a> : "The editors’ address will be published here when the site opens."}{" "}
            Corrections, questions about a reading, and permissions. Every correction we accept is recorded in the text’s history.
          </div>
        </div>
      </section>
    </>
  );
}
