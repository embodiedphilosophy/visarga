import type { Metadata } from "next";
import Link from "next/link";
import { currentViewer } from "../../../lib/access";
import { libraryCounts, listRows, needsYou, recentlyPublished } from "../../../lib/desk";

export const metadata: Metadata = { title: "Today" };

const TAG: Record<string, string> = { "Check failed": "desktag--bad", Waiting: "desktag--wait", Draft: "desktag--line", "New sign-ups": "desktag--new" };

export default async function Today() {
  const v = await currentViewer();
  const [needs, lib, recent, lists] = await Promise.all([needsYou(), libraryCounts(), recentlyPublished(3), listRows()]);
  const rows = [
    ...needs.map((n) => ({ tag: n.tag as string, title: n.title, ctx: n.context, action: n.action, href: n.href })),
    ...lists.filter((l) => (l.week ?? 0) > 0).map((l) => ({ tag: "New sign-ups", title: `${l.label} list +${l.week} this week`, ctx: l.need && l.size !== null ? `${l.size} of ${l.need} · ${l.gate}` : `${l.size ?? 0} on the list`, action: "See list", href: "/desk/lists" })),
  ];
  const now = new Date();
  const hour = now.getHours();
  const hello = hour < 12 ? "Good morning." : hour < 18 ? "Good afternoon." : "Good evening.";
  const pct = (n: number) => `${(n / lib.total) * 100}%`;
  return (
    <>
      <p className="deskeye">{now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p>
      <h1>{hello}</h1>
      <div className="deskgrid">
        <section className="deskcard" aria-label="Needs you">
          <div className="deskcard__head"><h2>Needs you · {rows.length}</h2><span>oldest decisions first</span></div>
          {rows.length === 0 && <p className="deskempty">Nothing is waiting for you. Uploads that need a check, drafts to publish and new sign-ups will appear here.</p>}
          {rows.map((r, i) => (
            <div className="deskrow" key={i}>
              <span><span className={`desktag ${TAG[r.tag] ?? ""}`}>{r.tag}</span></span>
              <div><p className="deskrow__title">{r.title}</p><p className="deskrow__ctx">{r.ctx}</p></div>
              <Link href={r.href} className="deskbtn">{r.action}</Link>
            </div>
          ))}
        </section>
        <div>
          <section className="deskcard">
            <h2>Start something</h2>
            <p />
            <Link href="/desk/add" className="deskbtn deskbtn--primary deskbtn--block">Add a text</Link>
            <Link href="/desk/review" className="deskbtn deskbtn--block">Open the review queue</Link>
            <Link href="/desk/releases" className="deskbtn deskbtn--block">Prepare a release</Link>
          </section>
          <section className="deskcard">
            <h2>The library</h2>
            <p style={{ margin: "14px 0 0" }}><b>{lib.live}</b> live · <b>{lib.translation}</b> in translation · <b>{lib.todo}</b> to do <span style={{ float: "right" }}>{lib.total}</span></p>
            <div className="deskbar" aria-hidden><i style={{ width: pct(lib.live), background: "var(--indigo)" }} /><i style={{ width: pct(lib.translation), background: "var(--gold)" }} /></div>
            <p className="deskeye">Recently published</p>
            {recent.map((r) => <p key={r.title} style={{ margin: "10px 0" }}>{r.title} {r.version} · {new Date(r.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</p>)}
          </section>
        </div>
      </div>
      <p className="deskmeta">Signed in as {v?.isAdmin ? "admin" : "editor"}.</p>
    </>
  );
}
