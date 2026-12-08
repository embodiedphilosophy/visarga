import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { currentViewer } from "../../../lib/access";
import { badges } from "../../../lib/desk";
import { DeskNav, type NavGroup } from "../DeskNav";
import "../../../styles/desk.css";

export const metadata: Metadata = { title: { default: "Desk", template: "%s · Desk" }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const v = await currentViewer();
  if (!v?.isEditor) notFound();
  const b = await badges(v.isAdmin);
  const groups: NavGroup[] = [
    { items: [{ href: "/desk", label: "Today" }] },
    { title: "Texts", items: [
      { href: "/desk/shelf", label: "The shelf" },
      { href: "/desk/add", label: "Add a text", badge: b.add },
      { href: "/desk/review", label: "Review queue", badge: b.review },
      { href: "/desk/releases", label: "Releases" },
      { href: "/desk/study", label: "Study material" },
    ] },
    { title: "Readers", items: [
      { href: "/desk/members", label: "Members", badge: b.members, admin: true },
      { href: "/desk/lists", label: "Waiting lists" },
      { href: "/desk/verse", label: "Weekly verse" },
    ] },
    { title: "Admin", admin: true, items: [{ href: "/desk/numbers", label: "The numbers" }, { href: "/desk/settings", label: "Settings" }] },
  ];
  const initials = (v.email.split("@")[0].match(/[a-z]/gi) ?? ["?"]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="deskshell">
      <DeskNav groups={groups} isAdmin={v.isAdmin} initials={initials} roleLabel={v.isAdmin ? "Admin" : "Editor"} />
      <div className="deskmain">{children}</div>
    </div>
  );
}
