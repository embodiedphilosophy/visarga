import type { Metadata } from "next";
import Link from "next/link";
import { canAccess, currentViewer } from "../../../lib/access";
import { ToolsGate } from "../../../components/study/ToolsGate";
import { findPassages, getAnthology, myAnthologies } from "../../../lib/anthology";
import { addPassage } from "./actions";

export const metadata: Metadata = { title: "Make an anthology" };
export const dynamic = "force-dynamic";
type SP = { q?: string; a?: string };

export default async function AnthologyPage({ searchParams }: { searchParams: Promise<SP> }) {
  const viewer = await currentViewer();
  if (!viewer || !canAccess(viewer, "study:tools")) return <ToolsGate tool="anthology" viewer={viewer} />;
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const aid = Number(sp.a) || 0;
  const [current, mine] = await Promise.all([aid ? getAnthology(aid, viewer.id) : null, myAnthologies(viewer.id)]);
  const found = q ? findPassages(q) : null;
  const chosen = new Set(current?.items.map((i) => `${i.textSlug}/${i.pageKey}`));
  return (
    <div className="wrap page">
      <p className="eye">Study · Make an anthology</p>
      <h1 className="h1">Make an anthology</h1>
      <p className="lead">Search every text for a word, choose the passages you want, and make one document with the Sanskrit, the translation and the citation of each.</p>
      <ol className="steps" aria-label="Steps"><li className="is-on">Find passages</li><li>Arrange</li><li>Make the document</li></ol>
      <form action="/study/anthology" method="get" className="ed-search" role="search">
        <input name="q" defaultValue={q} aria-label="Word to search for" placeholder="guru, svatantrya, स्पन्द…" />
        {aid > 0 && <input type="hidden" name="a" value={aid} />}
        <button type="submit">Search</button>
      </form>
      <div className="anth">
        <section aria-label="Results">
          {!q && <p>Type a Sanskrit word in IAST, Devanāgarī or plain spelling, or an English word.</p>}
          {found && found.total === 0 && <p>No passage contains &ldquo;{q}&rdquo;. Try another spelling, or a shorter word.</p>}
          {found?.results.map((r) => {
            const id = `${r.slug}/${r.key}`;
            const h = r.hits[0];
            return (
              <article key={id} className="anth__hit">
                <p className="eye">{r.title} · {r.label}</p>
                {h && <p>{h.before}<mark>{h.hit}</mark>{h.after}</p>}
                <p className="meta"><Link href={r.url}>Open in context</Link></p>
                {chosen.has(id) ? <span className="ed-tag ed-tag--images">Chosen</span> : (
                  <form action={addPassage}>
                    <input type="hidden" name="q" value={q} /><input type="hidden" name="a" value={aid || ""} />
                    <input type="hidden" name="slug" value={r.slug} /><input type="hidden" name="key" value={r.key} />
                    <button type="submit" className="btn btn-outline">Add to anthology</button>
                  </form>
                )}
              </article>
            );
          })}
        </section>
        <aside aria-label="Your anthology" className="anth__side">
          <h2 className="h3">Your anthology</h2>
          {current ? (
            <>
              <p><strong>{current.title}</strong><br /><span className="meta">{current.items.length} passage{current.items.length === 1 ? "" : "s"} chosen</span></p>
              <p><Link href={`/study/anthology/${current.id}`} className="btn btn-gold">Arrange and make the document →</Link></p>
            </>
          ) : <p className="meta">Nothing chosen yet. It is saved to your account as soon as you add a passage.</p>}
          {mine.length > 0 && (
            <>
              <h3 className="eye">Earlier anthologies</h3>
              <ul className="plain-list">{mine.map((m) => <li key={m.id}><Link href={`/study/anthology/${m.id}`}>{m.title}</Link> <span className="meta">· {m.n}</span></li>)}</ul>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
