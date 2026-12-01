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
        <p className="eye">Five standards every text meets</p>
        <ol className="standards">
          {STANDARDS.map(([t, d], i) => (
            <li key={t}><span className="standards__n">{i + 1}</span><div><h2 className="h3">{t}</h2><p>{d}</p></div></li>
          ))}
        </ol>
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
