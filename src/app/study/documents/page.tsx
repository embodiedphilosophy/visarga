import type { Metadata } from "next";
import Link from "next/link";
import { canAccess, currentViewer } from "../../../lib/access";
import { ToolsGate } from "../../../components/study/ToolsGate";
import { documentsFor, STATUS_LABEL, TOOLS, TOOL_ORDER, toolOf, type DocRow } from "../../../lib/documents";
import { metaOf } from "../../../components/reader/models";

export const metadata: Metadata = { title: "Your documents" };
export const dynamic = "force-dynamic";

const when = (d: Date) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

function Row({ d }: { d: DocRow }) {
  const t = TOOLS[d.tool];
  return (
    <li className="docrow">
      <div className="docrow__main">
        <p className="docrow__title">{d.title}</p>
        {d.intro && <p className="meta">{d.intro}</p>}
        <p className="meta">{d.counts} · updated {when(d.updatedAt)}{d.format ? ` · ${d.format.toUpperCase()}` : ""}</p>
        {d.stale.length > 0 && <p className="meta">{d.stale.map((s) => metaOf(s)?.title ?? s).join(", ")} {d.stale.length === 1 ? "has" : "have"} a newer version.</p>}
      </div>
      <span className={`docstatus docstatus--${d.status}`}>{STATUS_LABEL[d.status]}</span>
      <Link href={`${t.path}/${d.id}`} className="btn btn-outline">{d.status === "draft" ? "Continue" : d.status === "needs-remaking" ? "Remake with latest versions" : "Open"}</Link>
    </li>
  );
}

export default async function DocumentsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const viewer = await currentViewer();
  if (!viewer || !canAccess(viewer, "study:tools")) return <ToolsGate tool="documents" viewer={viewer} />;
  const tab = toolOf((await searchParams).tab);
  const lists = await Promise.all(TOOL_ORDER.map((t) => documentsFor(viewer.id, t)));
  const rows = lists[TOOL_ORDER.indexOf(tab)];
  const t = TOOLS[tab];
  return (
    <div className="wrap page">
      <p className="eye">Study</p>
      <h1 className="h1">Your documents</h1>
      <p className="lead">What you have made with the study tools. Documents you have downloaded are yours; the ones kept here can be downloaded again or remade.</p>
      <nav className="tabs__list" aria-label="Kind of document">
        {TOOL_ORDER.map((k, i) => (
          <Link key={k} href={k === "anthology" ? "/study/documents" : `/study/documents?tab=${k}`} className={`tabs__tab ${k === tab ? "is-active" : ""}`} aria-current={k === tab ? "page" : undefined}>
            {TOOLS[k].plural} <span className="meta">{lists[i].length}</span>
          </Link>
        ))}
      </nav>
      {rows.length === 0 ? (
        <section aria-label="Nothing yet">
          <p>{t.empty}</p>
          <p className="joinband__actions"><Link href={t.path} className="btn btn-gold">{t.start}</Link></p>
        </section>
      ) : (
        <>
          <ul className="doclist">{rows.map((d) => <Row key={d.id} d={d} />)}</ul>
          <p className="joinband__actions"><Link href={t.path} className="btn btn-gold">+ {t.start.replace(/^Start /, "New ")}</Link></p>
        </>
      )}
    </div>
  );
}
