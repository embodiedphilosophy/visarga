import type { Metadata } from "next";
import Link from "next/link";
import { shelfRows, daysSince } from "../../../../lib/desk";
import { listDrafts } from "../../../../lib/drafts";

export const metadata: Metadata = { title: "The shelf" };
const FILTERS = [["all", "All"], ["live", "Live"], ["translation", "In translation"], ["todo", "To do"]] as const;

export default async function Shelf({ searchParams }: { searchParams: Promise<{ f?: string; t?: string }> }) {
  const sp = await searchParams;
  const f = FILTERS.some(([k]) => k === sp.f) ? sp.f! : "all";
  const [rows, drafts] = await Promise.all([shelfRows(), listDrafts()]);
  const shown = rows.filter((r) => f === "all" || r.status === f);
  const sel = rows.find((r) => r.t.slug === sp.t);
  const selDrafts = sel ? drafts.filter((d) => d.text_slug === sel.t.slug) : [];
  const title = (r: (typeof rows)[number]) => r.t.englishTitle ?? r.t.titleIast;
  return (
    <>
      <p className="deskeye">Texts</p>
      <h1>The shelf</h1>
      <nav className="deskchips" aria-label="Filter">
        {FILTERS.map(([k, l]) => <Link key={k} href={k === "all" ? "/desk/shelf" : `/desk/shelf?f=${k}`} className={f === k ? "is-on" : ""}>{l} · {k === "all" ? rows.length : rows.filter((r) => r.status === k).length}</Link>)}
      </nav>
      <div className="deskgrid">
        <table className="desktable">
          <thead><tr><th>Text</th><th>Collection</th><th>Status</th><th>Licence</th></tr></thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.t.slug}>
                <td><Link href={`/desk/shelf?${f !== "all" ? `f=${f}&` : ""}t=${r.t.slug}`}>{title(r)}</Link></td>
                <td>{r.collection}</td>
                <td><span className={`desktag ${r.status === "live" ? "desktag--live" : r.status === "translation" ? "desktag--wait" : "desktag--line"}`}>{r.label}</span></td>
                <td>{r.licence === "check" ? <span className="desktag desktag--wait">To check</span> : <span className="deskmeta">None recorded</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <aside className="deskcard">
          {!sel ? <p className="deskempty">Choose a text to see its details.</p> : (
            <>
              <h2>{title(sel)}</h2>
              <dl className="deskdl">
                <dt>Sanskrit title</dt><dd>{sel.t.titleIast}</dd>
                <dt>Collection</dt><dd>{sel.collection}</dd>
                <dt>Status</dt><dd>{sel.label}</dd>
                <dt>General editor</dt><dd>{sel.t.generalEditor ?? "None named"}</dd>
                <dt>Licence</dt><dd>{sel.licence === "check" ? "A source edition is recorded. Not yet confirmed." : "Nothing recorded."}</dd>
              </dl>
              {sel.status === "live" && <Link href={`/t/${sel.t.slug}`} className="deskbtn deskbtn--block">View on site</Link>}
              {sel.status !== "live" && <Link href="/desk/add" className="deskbtn deskbtn--primary deskbtn--block">Add this text</Link>}
              {selDrafts.map((d) => <p key={d.id} className="deskmeta">Draft: <Link href={`/desk/drafts/${d.id}`}>{d.title}</Link>, {daysSince(d.created_at)} days old</p>)}
              <p className="desknote">Re-importing a live text and its version history open once the review queue is in use.</p>
            </>
          )}
        </aside>
      </div>
    </>
  );
}
