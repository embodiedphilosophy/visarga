import type { Metadata } from "next";
import { currentViewer } from "../../../../lib/access";
import { maskEmail, memberRows } from "../../../../lib/desk";
import { grantMembershipAction } from "../../actions";
export const metadata: Metadata = { title: "Members" };
const FOUNDING_PLACES = 200;
export default async function Members({ searchParams }: { searchParams: Promise<{ error?: string; granted?: string }> }) {
  const v = await currentViewer();
  if (!v?.isAdmin) return <><p className="deskeye">Readers</p><h1>Members</h1><p className="desklead">Only the admin can see this.</p></>;
  const sp = await searchParams;
  const rows = await memberRows();
  const now = new Date();
  const active = (rows ?? []).filter((r) => !r.endsAt || r.endsAt > now);
  const byPlan = active.reduce<Record<string, number>>((a, r) => ((a[r.plan] = (a[r.plan] ?? 0) + 1), a), {});
  const founding = active.filter((r) => r.isFounding).length;
  return (
    <>
      <p className="deskeye">Readers</p>
      <h1>Members</h1>
      {sp.error && <p role="alert" className="deskcheck deskcheck--bad">{sp.error}</p>}
      {sp.granted && <p role="status" className="deskcheck deskcheck--ok">Access granted.</p>}
      {rows === null ? <p className="deskcheck deskcheck--bad">The database is not connected, so members cannot be listed.</p> : (
        <>
          <p><b>{active.length}</b> active · {Object.entries(byPlan).map(([p, n]) => `${n} ${p}`).join(" · ") || "no plans yet"} · <b>{Math.max(0, FOUNDING_PLACES - founding)}</b> of {FOUNDING_PLACES} founding places left</p>
          <table className="desktable"><thead><tr><th>Email</th><th>Plan</th><th>Since</th><th>Ends</th><th>Paid through</th></tr></thead><tbody>
            {rows.map((r) => <tr key={r.email + r.startsAt}><td className="deskmask">{maskEmail(r.email)}</td><td>{r.plan}{r.isFounding ? " · founding" : ""}</td><td>{new Date(r.startsAt).toLocaleDateString("en-GB")}</td><td>{r.endsAt ? new Date(r.endsAt).toLocaleDateString("en-GB") : "–"}</td><td>{r.hasStripe ? "Stripe" : "By hand"}{r.cancelReason ? ` · ${r.cancelReason}` : ""}</td></tr>)}
          </tbody></table>
        </>
      )}
      <h2>Grant access by hand</h2>
      <form action={grantMembershipAction} className="deskcard deskform">
        <label>Email<input type="email" name="email" required /></label>
        <label>Kind<select name="kind"><option value="comp">Complimentary</option><option value="gift">Gift</option><option value="teacher">Teacher</option><option value="editor">Editor</option></select></label>
        <label>Ends on<input type="date" name="ends" required /></label>
        <button className="deskbtn deskbtn--primary">Grant access</button>
      </form>
      <p className="desknote">Addresses are shown shortened. Revealing a full address with a log of who looked is not built yet.</p>
    </>
  );
}
