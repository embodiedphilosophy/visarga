import Link from "next/link";
import type { Metadata } from "next";
import { SITE } from "../../lib/site";
import { sanskritSource } from "../../lib/heart";

export const metadata: Metadata = { title: "Our method" };

const STANDARDS: [string, string][] = [
  ["Sources named", "Each text names the edition its Sanskrit is set from, the manuscripts that edition collated, and any digital transcription used, with its licence."],
  ["Variant readings shown", "Where the manuscripts differ, the readings are printed with their sigla, open to everyone. Our emendations are marked as ours, with the reason."],
  ["Versions dated and citable", "Versions below 1.0 are working drafts. Version 1.0 is reviewed. Every version keeps a permanent link, so a citation always points to the text the writer read."],
  ["Every change recorded", "Each change to a rendering or note is dated, with what it replaced and why. Members can compare any two versions side by side."],
  ["Reviewed before 1.0", "Before a text reaches version 1.0, outside readers check it against the Sanskrit. Reviewers who agree to be named are listed on the text."],
  ["Machine work disclosed", "Each text says which parts were drafted with a language model, which model and when, and which passages have since been revised or checked by a reader of Sanskrit."],
];

const STAGES: [string, string][] = [
  ["Drafted", "The editors set the Sanskrit from a named source and produce a first translation with the help of a language model. Version 0.1."],
  ["Revised in the open", "Specialists, philologists and careful readers propose better readings, corrections to the translation, notes on terms and identifications of quotations. The editors weigh each proposal against the Sanskrit. Each change they accept is dated, explained, and credited the way the contributor chooses."],
  ["Reviewed", "Once enough of the text has been checked and revised, outside readers review it against the Sanskrit, line by line."],
  ["Published", "The reviewed text becomes version 1.0, the Visarga edition. That is the version we stand behind and publish."],
];

export default function Method() {
  const src = sanskritSource();
  return (
    <>
      <section className="page-head wrap">
        <p className="eye">Our method</p>
        <h1 className="h1">Judge the work by its apparatus, not by a name.</h1>
        <p className="lead">
          Visarga is made by the Visarga editors. We don’t sign the translations. Instead every text shows where it comes
          from, what the manuscripts disagree on, and every change we have made to it, so that any reader can check it.
        </p>
        <div className="notice">
          <strong>Write to the editors.</strong>{" "}
          {SITE.contactEmail ? <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a> : "The editors’ address will be published here when the site opens."}{" "}
          Corrections, questions about a reading, and permissions. Every correction we accept is recorded in the text’s history.
        </div>
      </section>

      <section className="wrap section">
        <p className="eye">Six standards every text meets</p>
        <ol className="standards">
          {STANDARDS.map(([t, d], i) => (
            <li key={t}><span className="standards__n">{i + 1}</span><div><h2 className="h3">{t}</h2><p>{d}</p></div></li>
          ))}
        </ol>
      </section>

      <section className="wrap section">
        <p className="eye">How the first drafts are made</p>
        <h2 className="h2">We use language models to make first drafts. Scholars make them into editions.</h2>
        <div className="lead">
          <p>Hundreds of works of Sanskrit philosophy have never been translated into any modern language. Many others survive in one old printed edition, out of print and hard to find. The people who can read these texts closely are a small group, and it gets smaller every year. If every text has to wait for one of them to translate it line by line, most of these texts will wait for generations, and some will never be read outside a handful of libraries.</p>
          <p>We don’t think the world should have to wait. So the first draft of every Visarga translation is made with the help of large language models, working from a Sanskrit text the editors have set from a named edition. The Visarga editors are trained in Sanskrit and philology. They set the text, guide the drafting, correct what they can, and release the result as a working draft.</p>
          <p>We do this for readers who need these texts but don’t work in Sanskrit: Indologists in other fields, philosophers, historians, cultural theorists, scholar-practitioners, students. A careful draft that anyone can read and argue with is worth more to them than a perfect translation that doesn’t exist yet.</p>
        </div>

        <h3 className="h3">What a draft is, and what it isn’t</h3>
        <p className="lead">A first draft is not a finished translation, and we don’t present it as one. Language models read Sanskrit well enough to be useful and badly enough to be dangerous. They flatten technical terms that a school uses in a precise sense. They can misread the structure of a long compound, or say it’s the author speaking when it’s the opponent (the <em>pūrvapakṣa</em>). They miss quotations from other works and supply subjects the Sanskrit leaves unstated. Some of these mistakes are easy to spot. Others read smoothly and are wrong. So every draft carries its version number below 1.0, a note on how it was made, and a record of every change since. A reader always knows they are reading a draft and can see how far it has come.</p>

        <p className="eye">How a draft becomes an edition</p>
        <ol className="standards">
          {STAGES.map(([t, d], i) => (
            <li key={t}><span className="standards__n">{i + 1}</span><div><h3 className="h3">{t}</h3><p>{d}</p></div></li>
          ))}
        </ol>
        <p className="lead">No text reaches 1.0 because a model produced it. It reaches 1.0 because people who read Sanskrit have checked it.</p>

        <div className="notice">
          <strong>An invitation.</strong>{" "}
          This only works if the people who know these texts best take part. If you read Sanskrit, we’re asking you to read a draft, find where it goes wrong, and help fix it. You don’t have to translate a whole work. One corrected compound, one identified quotation or one better rendering of a technical term improves the text for everyone who reads it after you, and the record will show it was yours. The commentators of these traditions worked the same way: a text was read, explained, disputed and refined across many hands. We’re making a first draft available so that work can begin sooner.
        </div>
      </section>

      <section className="band">
        <div className="wrap section two-col">
          <div>
            <p className="eye">Credit</p>
            <h2 className="h2">Who the Visarga editors are</h2>
            <p>A small group who read Sanskrit philosophy closely. Anyone who contributes a reading or a note is credited the way they choose: by name, by a pen name, or as one of the Visarga editors. Each version’s record lists every contribution it adopted.</p>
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
        </div>
      </section>

      <section className="wrap section">
        <p className="eye">Text by text</p>
        <h2 className="h2"><Link href="/t/pratyabhijnahrdaya">The Heart of Recognition</Link></h2>
        <table className="lic">
          <tbody>
            <tr><th>Printed edition</th><td>Kashmir Series of Texts and Studies, vol. 3, ed. J. C. Chatterji, Srinagar 1911</td></tr>
            <tr><th>Digital text</th><td>Muktabodha Digital Library, e-text M00350 (revision 0, 26 June 2016), <a href={src.licenceUrl}>{src.licence}</a></td></tr>
            <tr><th>Manuscripts recorded</th><td>k, kh, g, ṅ, as collated in the 1911 edition</td></tr>
            <tr><th>Emendations</th><td>2, and one sūtra restored: sūtra 8 <em>sarvadarśanasthitayaḥ</em> for the e-text’s <em>sarvadarśanastitayaḥ</em>; the opening verse <em>paramārthāvabhāsine</em> for <em>paramarthāvabhāsine</em>; sūtra 11 restored as <em>ābhāsanaraktivimarśanabījāvasthāpanavilāpanatastāni</em>. Twenty gaps in the transcription are marked […].</td></tr>
            <tr><th>Current version</th><td>{SITE.version} · working draft · review planned before 1.0</td></tr>
          </tbody>
        </table>
      </section>
    </>
  );
}
