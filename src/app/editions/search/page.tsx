import type { Metadata } from "next";
import Link from "next/link";
import { facetsOf, findWorks, relatedWorks, witnessesOf, type Filters } from "../../../lib/editions/finder";
import { Tags } from "../../../components/editions/Tags";
import { EditionsSearch } from "../../../components/editions/Search";

export const dynamic = "force-dynamic";
type SP = { q?: string; work?: string; script?: string; material?: string; images?: string; repo?: string; from?: string; to?: string };
export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const { q } = await searchParams;
  return { title: q ? `Manuscripts of ${q}` : "Search" };
}

const yr = (v?: string) => (v && /^\d{3,4}$/.test(v) ? Number(v) : undefined);
export default async function Results({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const works = q ? await findWorks(q) : [];
  const work = works.find((w) => String(w.id) === sp.work) ?? works[0];
  const f: Filters = { script: sp.script, material: sp.material, images: sp.images === "1", repository: sp.repo, from: yr(sp.from), to: yr(sp.to) };
  const [witnesses, facets, related] = work ? await Promise.all([witnessesOf(work.id, f), facetsOf(work.id), relatedWorks(work.id)]) : [[], { script: [], material: [], repository: [] }, []];
  const href = (over: Partial<SP>) => {
    const p = new URLSearchParams();
    const next = { q, work: work ? String(work.id) : undefined, script: sp.script, material: sp.material, images: sp.images, repo: sp.repo, from: sp.from, to: sp.to, ...over };
    for (const [k, v] of Object.entries(next)) if (v) p.set(k, v);
    return `/editions/search?${p}`;
  };
  return (
    <div className="ed-results">
      <aside className="ed-filters" aria-label="Filters">
        <EditionsSearch q={q} />
        {work && (
          <>
            {(["script", "material"] as const).map((k) => facets[k].length > 0 && (
              <div key={k}>
                <h2>{k === "script" ? "Script" : "Material"}</h2>
                <ul>{facets[k].map((o) => <li key={o.value}><Link href={href({ [k]: sp[k] === o.value ? undefined : o.value })} className={sp[k] === o.value ? "is-on" : ""}>{o.label}</Link> <span className="meta">{o.n}</span></li>)}</ul>
              </div>
            ))}
            <h2>Images</h2>
            <ul><li><Link href={href({ images: sp.images === "1" ? undefined : "1" })} className={sp.images === "1" ? "is-on" : ""}>Images online only</Link></li></ul>
            <h2>Repository</h2>
            <ul>{facets.repository.map((o) => <li key={o.value}><Link href={href({ repo: sp.repo === o.value ? undefined : o.value })} className={sp.repo === o.value ? "is-on" : ""}>{o.label}</Link> <span className="meta">{o.n}</span></li>)}</ul>
          </>
        )}
      </aside>
      <div>
        {!q && <p>Type a work&rsquo;s title above, in any spelling.</p>}
        {q && !work && (
          <section aria-label="No match">
            <h1 className="h2">No work matches &ldquo;{q}&rdquo;</h1>
            <p>Try a shorter form of the title, or without diacritics: <em>spandakarika</em> will find <em>Spandakārikā</em>. Harvard-Kyoto and Devanāgarī also work.</p>
          </section>
        )}
        {work && (
          <>
            {works.length > 1 && <p className="ed-hint">{works.length} works match. {works.filter((w) => w.id !== work.id).map((w) => <Link key={w.id} href={href({ work: String(w.id), script: undefined, material: undefined, repo: undefined })}>{w.title}</Link>).reduce<React.ReactNode[]>((a, x, i) => (i ? [...a, " · ", x] : [x]), [])}</p>}
            <section className="ed-work" aria-label="Work">
              <p className="eye">{work.panditId}</p>
              <h1 className="h2">{work.title}{work.commentaryOn && <span className="meta"> · commentary on {work.commentaryOn}</span>}</h1>
              <p className="meta">{[work.author, work.genre].filter(Boolean).join(" · ")}{work.sample && " "}{work.sample && <span className="ed-tag ed-tag--sample">sample</span>}</p>
              <p>{work.witnesses} witnesses · {work.repositories} repositories · {work.images} with images online</p>
            </section>
            {witnesses.length === 0 ? <p>No witnesses match these filters. <Link href={href({ script: undefined, material: undefined, images: undefined, repo: undefined, from: undefined, to: undefined })}>Clear the filters</Link>.</p> : (
              <>
                <table className="ed-table">
                  <thead><tr><th>Repository</th><th>Shelfmark</th><th>Script</th><th>Material</th><th>Date</th><th>Folios</th><th></th></tr></thead>
                  <tbody>{witnesses.map((w) => (
                    <tr key={w.id}>
                      <td>{w.repository}</td>
                      <td className="ed-mark"><Link href={`/editions/witness/${w.id}`}>{w.shelfmark}</Link></td>
                      <td>{w.script}</td><td>{w.material}</td><td>{w.dateText}</td><td>{w.folios}</td><td><Tags w={w} /></td>
                    </tr>))}</tbody>
                </table>
                <ul className="ed-cards">{witnesses.map((w) => (
                  <li key={w.id}>
                    <p className="meta">{w.repository}</p>
                    <p className="ed-mark"><Link href={`/editions/witness/${w.id}`}>{w.shelfmark}</Link></p>
                    <p className="meta">{[w.script, w.material, w.dateText, w.folios ? `${w.folios} fol.` : null].filter(Boolean).join(" · ")}</p>
                    <Tags w={w} />
                  </li>))}</ul>
              </>
            )}
            {related.length > 0 && (
              <section aria-label="Also matched">
                <h2 className="h3">Also matched</h2>
                <ul className="plain-list">{related.map((r) => <li key={r.id}><Link href={`/editions/search?q=${encodeURIComponent(r.title)}`}>{r.title}</Link> <span className="meta">{r.author} · {r.witnesses} witnesses</span></li>)}</ul>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
