import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { currentViewer } from "../../../../../lib/access";
import { collate } from "../../../../../lib/editions/collate";
import { layout, leavesOf, loadGroups, nextGroupName, sharedVariants } from "../../../../../lib/editions/stemma";
import { getProject, projectTexts } from "../../../../../lib/editions/workbench";
import { StepBar } from "../../../../../components/editions/StepBar";
import { stemmaGroup } from "../../actions";

export const metadata: Metadata = { title: "Stemma" };
export const dynamic = "force-dynamic";
const STATE = { accepted: "Accepted by you", proposed: "Proposed, not confirmed", unsettled: "Relation not settled" } as const;

export default async function Stemma({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await currentViewer();
  if (!viewer || !/^\d+$/.test(id)) notFound();
  const p = await getProject(Number(id), viewer.id);
  if (!p) notFound();
  const groups = await loadGroups(p.id, viewer.id);
  const wits = p.witnesses.map((w) => ({ id: w.id, siglum: w.siglum }));
  const sig = new Map(wits.map((w) => [w.id, w.siglum]));
  const c = collate(await projectTexts(p.id, viewer.id));
  const L = layout(groups, wits);
  const pos = new Map(L.nodes.map((n) => [n.key, n]));
  const all = wits.map((w) => w.siglum);
  const Form = ({ g }: { g?: (typeof groups)[number] }) => (
    <form action={stemmaGroup} className="ed-form wb-group">
      <input type="hidden" name="project" value={p.id} />{g && <input type="hidden" name="id" value={g.id} />}
      <label>Name<input name="name" defaultValue={g?.name ?? nextGroupName(groups.map((x) => x.name))} maxLength={20} /></label>
      <fieldset><legend>Witnesses that share this ancestor</legend>
        {wits.map((w) => <label key={w.id} className="wb-opt"><input type="checkbox" name="member" value={w.id} defaultChecked={g?.members.includes(w.id)} /> {w.siglum}</label>)}
      </fieldset>
      <label>Inside group<select name="parent" defaultValue={g?.parentId ?? ""}><option value="">None (directly under ω)</option>{groups.filter((x) => x.id !== g?.id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
      <label>Status<select name="state" defaultValue={g?.state ?? "proposed"}>{(Object.keys(STATE) as (keyof typeof STATE)[]).map((s) => <option key={s} value={s}>{STATE[s]}</option>)}</select></label>
      <p><button type="submit" name="op" value="save" className="btn btn-indigo">{g ? "Save" : "Add group"}</button>{g && <> <button type="submit" name="op" value="delete" className="btn btn-outline">Delete</button></>}</p>
    </form>
  );
  return (
    <div className="wb">
      <p className="eye"><Link href="/editions/workbench">Workbench</Link> / <Link href={`/editions/workbench/${p.id}`}>{p.title}</Link> / Stemma</p>
      <h1 className="h2">Stemma</h1>
      <StepBar project={p.id} current={3} />
      {wits.length < 2 ? <p>A stemma needs at least two witnesses. <Link href={`/editions/workbench/${p.id}`}>Back to the project</Link>.</p> : (
        <div className="wb-grid">
          <section aria-label="Stemma">
            <svg viewBox={`0 0 ${L.width} ${L.height}`} role="img" aria-label="Stemma tree" className="wb-stemma">
              {L.edges.map((e) => { const a = pos.get(e.from)!, b = pos.get(e.to)!; return <line key={e.to} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={e.state === "accepted" ? "#d9a441" : "#6b675d"} strokeWidth={e.state === "accepted" ? 2.5 : 1.5} strokeDasharray={e.state === "accepted" || !e.state ? undefined : "5 4"} />; })}
              {L.nodes.map((n) => (
                <g key={n.key}>
                  {n.kind === "witness" ? <rect x={n.x - 16} y={n.y - 13} width={32} height={26} fill="#fff" stroke="#1f2c5c" /> : <circle cx={n.x} cy={n.y} r={16} fill={n.state === "accepted" ? "#f6e7c6" : "#fbf3ef"} stroke={n.state === "accepted" ? "#d9a441" : n.state === "proposed" ? "#9c3b22" : "#6b675d"} strokeDasharray={n.state === "accepted" || n.kind === "root" ? undefined : "4 3"} strokeWidth={n.state === "accepted" ? 2.5 : 1.5} />}
                  <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize={15} fontFamily="serif" fontWeight={600} fill="#1f2c5c">{n.label}</text>
                </g>
              ))}
            </svg>
            <p className="meta">Solid gold: accepted by you. Dashed rust: proposed, not confirmed. Dashed grey: relation not settled. Witnesses in no group hang from ω, the archetype. The tool draws what you decide; it does not decide relationships.</p>
            <h2 className="h3">Variants each group shares</h2>
            {groups.length === 0 && <p>Add a group to see the readings its witnesses share.</p>}
            {groups.map((g) => {
              const leaves = leavesOf(g, groups).map((m) => sig.get(m)).filter((s): s is string => !!s);
              const shared = c ? sharedVariants(c, leaves, all) : [];
              return (
                <div key={g.id} className="ed-work">
                  <h3 className="h3">{g.name} <span className="meta">{leaves.join(", ")} · {STATE[g.state]}</span></h3>
                  {!c ? <p className="meta">Needs transcriptions to compare.</p> : shared.length === 0 ? <p className="meta">No reading is shared by these witnesses alone.</p> : (
                    <ul className="plain-list">{shared.map((s, i) => <li key={i} lang="sa"><span className="meta">{s.label}</span> <span className="k-subst">{s.reading}</span> <span className="sig">{s.sigla.join(" ")}</span></li>)}</ul>
                  )}
                </div>
              );
            })}
            <p className="meta"><strong>Why these count.</strong> Two witnesses that share an error which could hardly arise twice by chance probably descend from a common ancestor that already had it. These are only the readings shared by the group and by no witness outside it; whether each is a significant error, or could have arisen independently, is your judgement.</p>
          </section>
          <aside aria-label="Groups">
            {groups.map((g) => <div key={g.id} className="ed-work"><h2 className="h3">{g.name}</h2><Form g={g} /></div>)}
            <div className="ed-work"><h2 className="h3">New group</h2><Form /></div>
          </aside>
        </div>
      )}
    </div>
  );
}
