import type { Metadata } from "next";
import Link from "next/link";
import { recentlyPublished } from "../../../../lib/desk";
export const metadata: Metadata = { title: "Releases" };
export default async function Releases() {
  const recent = await recentlyPublished(20);
  return (
    <>
      <p className="deskeye">Texts</p>
      <h1>Releases</h1>
      <p className="desklead">A release bundles finished texts into a numbered version with a note for readers and the weekly verse.</p>
      <div className="deskcard"><span className="desktag desktag--later">Opens at launch</span><p className="deskempty">Preparing and announcing a release is not built yet. Publishing a single text works today from <Link href="/desk/add">Add a text</Link>.</p></div>
      <h2>Published so far</h2>
      <table className="desktable"><thead><tr><th>Text</th><th>Version</th><th>Date</th></tr></thead><tbody>
        {recent.map((r) => <tr key={r.title}><td>{r.title}</td><td>{r.version}</td><td>{new Date(r.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</td></tr>)}
      </tbody></table>
    </>
  );
}
