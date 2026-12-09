import type { Metadata } from "next";
import Link from "next/link";
import { facetsOf, findWorks, relatedWorks, witnessesOf, type Filters } from "../../../lib/editions/finder";
import { Tags } from "../../../components/editions/Tags";
import { currentViewer } from "../../../lib/access";
import { saveWitnesses } from "../workbench/actions";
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
  const viewer = await currentViewer().catch(() => null);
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
  const flt = (k: "script" | "material" | "repo", v: string) => href({ [k]: sp[k] === v ? undefined : v });
  const Check = ({ on, to, label, n }: { on: boolean; to: string; label: string; n?: number }) => (
    <li><Link href={to} className={`ed-check${on ? " is-on" : ""}`} aria-pressed={on}><i aria-hidden="true" />{label}</Link>{n !== undefined && <span className="ed-check__n">{n}</span>}</li>
  );
  const fmt = (w: { dateText?: string | null }) => w.dateText ?? "";
  return (
    <div className="ed-find">
      <div className="ed-find__bar">
        <EditionsSearch q={q} />
        {work && <p className="ed-find__note">Matched to <b>{works.length} {works.length === 1 ? "work" : "works"}</b>{works.length > 1 && <> · {works.filter((w) => w.id !== work.id).map((w) => <Link key={w.id} href={href({ work: String(w.id), script: undefined, material: undefined, repo: undefined })}>{w.title}</Link>).reduce<React.ReactNode[]>((a, x, i) => (i ? [...a, " · ", x] : [x]), [])}</>}</p>}
      </div>
      <div className="ed-results">
      <aside className="ed-filters" aria-label="Filters">
        {work && (
          <>
            {(["script", "material"] as const).map((k) => facets[k].length > 0 && (
              <div key={k}>
                <h2>{k === "script" ? "Script" : "Material"}</h2>
                <ul>{facets[k].map((o) => <Check key={o.value} on={sp[k] === o.value} to={flt(k, o.value)} label={o.label} n={o.n} />)}</ul>
              </div>
            ))}
            <h2>Images</h2>
            <ul><Check on={sp.images === "1"} to={href({ images: sp.images === "1" ? undefined : "1" })} label="Images online" n={work.images} /></ul>
            <h2>Repository</h2>
            <ul>{facets.repository.map((o) => <Check key={o.value} on={sp.repo === o.value} to={flt("repo", o.value)} label={o.label} n={o.n} />)}</ul>
          </>
        )}
      </aside>
      <div>
        {!q && <p>Type a work&rsquo;s title above, in any spelling.</p>}
        {q && !work && (
          <section aria-label="No match" className="ed-card">
            <h1 className="h2">No work matches &ldquo;{q}&rdquo;</h1>
            <p>Try a shorter form of the title, or without diacritics: <em>spandakarika</em> will find <em>Spandakārikā</em>. Harvard-Kyoto and Devanāgarī also work.</p>
          </section>
        )}
        {work && (
          <form action={saveWitnesses}>
            <input type="hidden" name="title" value={work.title} /><input type="hidden" name="q" value={q} />
            <section className="ed-work ed-work--head" aria-label="Work">
              <div>
                <p className="eye">Work · {work.panditId}</p>
                <h1>{work.title}{work.commentaryOn && <span className="ed-work__with"> on {work.commentaryOn}</span>}</h1>
                <p className="meta">{[work.author, work.genre].filter(Boolean).join(" · ")} · <b>{work.witnesses} witnesses</b> in {work.repositories} repositories · {work.images} with images online {work.sample && <span className="ed-tag ed-tag--sample">sample</span>}</p>
              </div>
              <div className="ed-work__acts">
                {viewer ? <button type="submit" className="ed-btn ed-btn--primary">Save ticked to a project</button> : <Link href="/account" className="ed-btn ed-btn--primary">Sign in to save to a project</Link>}
              </div>
            </section>
            {witnesses.length === 0 ? <p className="ed-card">No witnesses match these filters. <Link href={href({ script: undefined, material: undefined, images: undefined, repo: undefined, from: undefined, to: undefined })}>Clear the filters</Link>.</p> : (
              <div className="ed-card ed-card--table">
                <table className="ed-table">
                  <thead><tr><th>Siglum</th><th>Repository</th><th>Shelfmark</th><th>Script</th><th>Material</th><th>Date</th><th>Folios</th><th>Images</th><th><span className="sr-only">Save</span></th></tr></thead>
                  <tbody>{witnesses.map((w) => (
                    <tr key={w.id}>
                      <td><span className="ed-sig">—</span></td>
                      <td>{w.repository}</td>
                      <td className="ed-mark"><Link href={`/editions/witness/${w.id}`}>{w.shelfmark}</Link></td>
                      <td>{w.script}</td><td>{w.material}</td><td>{fmt(w)}</td><td>{w.folios ?? "—"}</td><td><Tags w={w} /></td>
                      <td>{viewer && <input type="checkbox" name="witness" value={w.id} defaultChecked={w.images} aria-label={`Save ${w.shelfmark}`} className="ed-box" />}</td>
                    </tr>))}</tbody>
                </table>
                <ul className="ed-cards">{witnesses.map((w) => (
                  <li key={w.id}>
                    <p className="meta">{w.repository}</p>
                    <p className="ed-mark"><Link href={`/editions/witness/${w.id}`}>{w.shelfmark}</Link></p>
                    <p className="meta">{[w.script, w.material, w.dateText, w.folios ? `${w.folios} fol.` : null].filter(Boolean).join(" · ")}</p>
                    <Tags w={w} />
                  </li>))}</ul>
                <p className="meta ed-card__foot">Sigla are given in a project, not here. Every row links to the record and to the catalogue it was taken from. Shelfmarks and dates marked sample are samples.</p>
              </div>
            )}
            {related.length > 0 && (
              <section aria-label="Also matched" className="ed-card ed-also">
                <p><span className="ed-also__l">Also matched: </span>{related.map((r) => <span key={r.id}><Link href={`/editions/search?q=${encodeURIComponent(r.title)}`}>{r.title}</Link> <span className="meta">({r.author})</span>{" · "}</span>)}</p>
                <span className="meta">related works on the same root text</span>
              </section>
            )}
          </form>
        )}
      </div>
      </div>
    </div>
  );
}
