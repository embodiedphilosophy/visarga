import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { currentViewer } from "../../../../../lib/access";
import { collate, readingsAt } from "../../../../../lib/editions/collate";
import { getProject, projectTexts } from "../../../../../lib/editions/workbench";
import { StepBar } from "../../../../../components/editions/StepBar";

export const metadata: Metadata = { title: "Collation" };
export const dynamic = "force-dynamic";
const PAGE = 30;

export default async function Collate({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ show?: string; base?: string; from?: string }> }) {
  const { id } = await params;
  const viewer = await currentViewer();
  if (!viewer || !/^\d+$/.test(id)) notFound();
  const p = await getProject(Number(id), viewer.id);
  if (!p) notFound();
  const sp = await searchParams;
  const texts = await projectTexts(p.id, viewer.id);
  const c = collate(texts, sp.base);
  const hide = sp.show !== "all";
  const from = Math.max(0, Math.floor(Number(sp.from) || 0));
  const href = (q: Record<string, string | number | undefined>) => {
    const u = new URLSearchParams();
    const all: Record<string, string | number | undefined> = { show: sp.show, base: sp.base, ...q };
    for (const [k, v] of Object.entries(all)) if (v !== undefined && v !== "" && !(k === "from" && String(v) === "0")) u.set(k, String(v));
    return `/editions/workbench/${p.id}/collate${u.size ? `?${u}` : ""}`;
  };
  const unreviewed = texts.filter((t) => t.text.trim() && !t.reviewed).map((t) => t.siglum);
  return (
    <div className="wb">
      <p className="eye"><Link href="/editions/workbench">Workbench</Link> / <Link href={`/editions/workbench/${p.id}`}>{p.title}</Link> / Collation</p>
      <h1 className="h2">Collation</h1>
      <StepBar project={p.id} current={2} />
      {!c ? (
        <p>Collation needs at least two witnesses with a transcription. <Link href={`/editions/workbench/${p.id}`}>Back to the project</Link>.</p>
      ) : (
        <>
          <p className="meta">
            Compared word by word against <strong>{c.base}</strong>, because there is no edited text yet; the base is only a yardstick, not a judgement of which reading is right.{" "}
            {c.stats.words} words · {c.stats.substantive} places with a substantive difference · {c.stats.orthographic} with only orthographic differences.
            {unreviewed.length > 0 && <> Not yet marked as reviewed: {unreviewed.join(", ")}.</>}
          </p>
          <p className="wb-controls">
            <Link href={href({ show: undefined })} className={hide ? "is-on" : undefined}>Hide orthographic variants</Link> · <Link href={href({ show: "all" })} className={hide ? undefined : "is-on"}>Show all</Link>
            {" · "}Base:{" "}
            {c.sigla.map((s) => <Link key={s} href={href({ base: s })} className={s === c.base ? "is-on" : undefined}>{s} </Link>)}
          </p>
          <div className="wb-grid-scroll" tabIndex={0} role="region" aria-label="Collation table">
            <table className="wb-coll">
              <thead><tr><th scope="col">Siglum</th>{c.columns.slice(from, from + PAGE).map((col) => <th key={col.index} scope="col">{col.label}</th>)}</tr></thead>
              <tbody>
                {c.sigla.map((s) => (
                  <tr key={s} className={s === c.base ? "is-base" : undefined}>
                    <th scope="row">{s}{s === c.base && <span className="meta"> base</span>}</th>
                    {c.columns.slice(from, from + PAGE).map((col) => {
                      const cell = col.cells[s];
                      if (!cell) return <td key={col.index} className="k-none">{col.base === null ? "" : "—"}</td>;
                      const kind = hide && cell.kind === "orth" ? "same" : cell.kind;
                      return <td key={col.index} lang="sa" className={`k-${kind}`}>{cell.kind === "add" ? `+ ${cell.text}` : cell.text}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            {from > 0 && <Link href={href({ from: Math.max(0, from - PAGE) })}>‹ Previous {PAGE}</Link>}{from > 0 && from + PAGE < c.columns.length && " · "}
            {from + PAGE < c.columns.length && <Link href={href({ from: from + PAGE })}>Next {PAGE} ›</Link>}
            <span className="meta"> · places {from + 1}–{Math.min(from + PAGE, c.columns.length)} of {c.columns.length}</span>
          </p>
          <h2 className="h3">Places where witnesses differ</h2>
          <ol className="wb-var">
            {c.columns.filter((col) => readingsAt(col, hide).length > 1).slice(0, 200).map((col) => (
              <li key={col.index}><span className="meta">{col.label === "+" ? "added" : col.label}</span>{" "}
                {readingsAt(col, hide).map((r, i) => <span key={i} lang="sa"><span className={`k-${r.kind}`}>{r.text}</span> <span className="sig">{r.sigla.join(" ")}</span>{i > 0 || " ] "}{" "}</span>)}
              </li>
            ))}
          </ol>
          <p className="meta"><Link href={`/editions/workbench/${p.id}/readings?base=${c?.base ?? ""}`}>Choose readings</Link> is the next step; the stemma and the apparatus come after. Your collation is worked out afresh each time you open this page, so it is always current.</p>
        </>
      )}
    </div>
  );
}
