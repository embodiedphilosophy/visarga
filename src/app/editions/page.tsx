import Link from "next/link";
import { counts } from "../../lib/editions/finder";
import { EditionsSearch } from "../../components/editions/Search";

export const dynamic = "force-dynamic";
const EXAMPLES = ["Spandakārikā", "स्पन्दनिर्णय", "spanda nirnaya"];

export default async function EditionsHome() {
  const c = await counts();
  const n = (v: number | undefined) => (v === undefined ? "–" : v.toLocaleString("en-GB"));
  return (
    <>
      <div className="ed-home">
        <p className="eye">Visarga Editions</p>
        <h1 className="h1">Find every manuscript of a Sanskrit work.</h1>
        <EditionsSearch autoFocus />
        <p className="ed-hint">IAST, Devanāgarī, Harvard-Kyoto or plain spelling · matched to Pandit work IDs and known alternative titles</p>
        <ul className="ed-chips">{EXAMPLES.map((e) => <li key={e}><Link href={`/editions/search?q=${encodeURIComponent(e)}`}>{e}</Link></li>)}</ul>
        <dl className="ed-counts" aria-label="What the catalogue holds">
          <div><dt>Works</dt><dd>{n(c?.works)}</dd></div>
          <div><dt>Witnesses</dt><dd>{n(c?.witnesses)}</dd></div>
          <div><dt>Repositories</dt><dd><Link href="/editions/repositories">{n(c?.repositories)}</Link></dd></div>
          <div><dt>With images online</dt><dd>{n(c?.images)}</dd></div>
        </dl>
      </div>
      <div className="ed-cols">
        <section><h2 className="h3">Find</h2><p>Search a work by any spelling and see every known manuscript, with the library that holds it and whether its images are online.</p></section>
        <section><h2 className="h3">Edit</h2><p>Gather witnesses into a project, transcribe, collate and build an apparatus. The Workbench is coming.</p></section>
        <section><h2 className="h3">Learn</h2><p>A short course on making a critical edition, with exercises. The School is coming.</p></section>
      </div>
    </>
  );
}
