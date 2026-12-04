import type { Metadata } from "next";
import { listRows } from "../../../../lib/desk";
export const metadata: Metadata = { title: "Lists" };
export default async function Lists() {
  const rows = await listRows();
  return (
    <>
      <p className="deskeye">Readers</p>
      <h1>Lists</h1>
      <p className="desklead">Who has asked to hear about each thing. Counts only; addresses stay in the database.</p>
      <table className="desktable"><thead><tr><th>List</th><th>On the list</th><th>This week</th><th>Opens</th></tr></thead><tbody>
        {rows.map((r) => <tr key={r.list}><td>{r.label}</td><td>{r.size ?? "–"}{r.need ? ` of ${r.need}` : ""}</td><td>{r.week === null ? "–" : `+${r.week}`}</td><td>{r.gate ?? ""}</td></tr>)}
      </tbody></table>
    </>
  );
}
