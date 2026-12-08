import type { Metadata } from "next";
import Link from "next/link";
import { currentViewer } from "../../../lib/access";
import { AdminLoader } from "../../../components/editions/AdminLoader";

export const metadata: Metadata = { title: "Load the catalogue" };
export const dynamic = "force-dynamic";
export const maxDuration = 120;

export default async function EditionsAdmin() {
  const viewer = await currentViewer();
  if (!viewer?.isAdmin) {
    return <div className="wrap page"><h1 className="h1">Admins only</h1><p><Link href="/account">Sign in</Link> with an administrator account.</p></div>;
  }
  return (
    <div className="wrap page">
      <p className="eye">Visarga Editions · admin</p>
      <h1 className="h1">Load the catalogue</h1>
      <p className="lead">Fill the Finder with the registry of repositories and Penn&rsquo;s Sanskrit manuscripts. Each button is safe to press again: nothing is duplicated. Keep this page open while it works; Penn takes a few minutes.</p>
      <AdminLoader />
      <p><Link href="/editions">Back to the Finder</Link></p>
    </div>
  );
}
