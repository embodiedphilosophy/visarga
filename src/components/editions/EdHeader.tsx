import Link from "next/link";
import { currentViewer } from "../../lib/access";
import { EdNav } from "./EdNav";

/** The Editions header from the mockups: indigo bar, mark, Translations/Editions toggle, three tabs, Help, avatar. */
export async function EdHeader() {
  const v = await currentViewer().catch(() => null);
  const initials = v ? v.email.split("@")[0].replace(/[^a-z]/gi, "").slice(0, 2).toUpperCase() || "ME" : "";
  return (
    <header className="ed-head">
      <div className="ed-head__in">
        <Link href="/editions" className="ed-brand" aria-label="Visarga Editions">
          <span className="ed-brand__mark" aria-hidden="true"><i /><i /></span>
          <span className="ed-brand__word">VISARGA</span>
        </Link>
        <span className="ed-switch" role="group" aria-label="Translations or Editions">
          <Link href="/">Translations</Link>
          <span className="is-on" aria-current="true">Editions</span>
        </span>
        <EdNav />
        <span className="ed-head__right">
          <Link href="/editions/school/reading-south-asian-scripts">Help</Link>
          {v ? <span className="ed-avatar" title={v.email}>{initials}</span> : <Link href="/join" className="ed-head__join">Join</Link>}
        </span>
      </div>
    </header>
  );
}
