import type { Metadata } from "next";
import Link from "next/link";
import { registry } from "../../../lib/editions/registry";

export const metadata: Metadata = { title: "Repositories indexed" };

const ACCESS: Record<string, string> = { open: "Open", images_on_request: "Images on request", restricted: "Restricted: link out only", closed: "Closed" };

export default function Repositories() {
  const all = registry();
  const groups = [1, 2, 3].map((p) => ({ p, rows: all.filter((r) => r.priority === p) }));
  return (
    <div className="wrap page">
      <p className="eye">Visarga Editions</p>
      <h1 className="h1">Repositories indexed</h1>
      <p className="lead">{all.length} places that hold or list Sanskrit manuscripts, with what each shows online and how it can be reached. Priority 1 are connected first.</p>
      <p><Link href="/editions">Back to the Finder</Link></p>
      {groups.map(({ p, rows }) => (
        <section key={p} aria-label={`Priority ${p}`}>
          <h2 className="h3">Priority {p} <span className="meta">· {rows.length}</span></h2>
          <table className="ed-table">
            <thead><tr><th>Repository</th><th>Type</th><th>Holdings</th><th>What is online</th><th>Access</th><th>Status</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.slug}>
                <td>{r.url ? <a href={r.url}>{r.name}</a> : r.name}</td><td>{r.kind}</td><td>{r.holdings}</td><td>{r.online}</td>
                <td>{r.access}{r.tier !== "open" && <> <span className="ed-tag ed-tag--closed">{ACCESS[r.tier]}</span></>}</td><td>{r.status}</td>
              </tr>))}</tbody>
          </table>
        </section>
      ))}
    </div>
  );
}
