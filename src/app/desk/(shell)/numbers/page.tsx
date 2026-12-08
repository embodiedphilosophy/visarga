import type { Metadata } from "next";
import { currentViewer } from "../../../../lib/access";
import { libraryCounts, listRows, memberRows } from "../../../../lib/desk";
export const metadata: Metadata = { title: "Numbers" };
export default async function Numbers() {
  const v = await currentViewer();
  if (!v?.isAdmin) return <><p className="deskeye">Admin</p><h1>Numbers</h1><p className="desklead">Only the admin can see this.</p></>;
  const [lib, lists, members] = await Promise.all([libraryCounts(), listRows(), memberRows()]);
  const now = new Date();
  const active = (members ?? []).filter((m) => !m.endsAt || m.endsAt > now).length;
  const stat = (n: string | number, l: string) => <div className="deskcard" key={l}><h2>{n}</h2><p className="deskmeta">{l}</p></div>;
  return (
    <>
      <p className="deskeye">Admin</p>
      <h1>Numbers</h1>
      <div className="deskgrid">
        {stat(lib.live, "texts live")}{stat(lib.translation, "in translation")}{stat(lib.todo, "to do")}{stat(members === null ? "–" : active, "active members")}
        {lists.map((l) => stat(l.size ?? "–", `on ${l.label}`))}
      </div>
      <p className="desknote">Visits and reading numbers are not collected, so none are shown.</p>
    </>
  );
}
