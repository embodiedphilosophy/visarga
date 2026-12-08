import Link from "next/link";
import { SITE } from "../../lib/site";
import { TOOLS, type Tool } from "../../lib/documents";
import type { Viewer } from "../../lib/access";

/** What anyone who is not a member sees where a study tool would be: what it does, that it is for members, and how to join. No tool, no results. */
export function ToolsGate({ tool, viewer }: { tool: Tool | "documents"; viewer: Viewer | null }) {
  const t = tool === "documents" ? null : TOOLS[tool];
  return (
    <div className="wrap page">
      <p className="eye">Study{t ? ` · ${t.name}` : ""}</p>
      <h1 className="h1">{t ? `${t.plural === "Anthologies" ? "Making anthologies" : t.plural} ${t.plural === "Anthologies" ? "is" : "are"} for members` : "Your documents are for members"}</h1>
      <p className="lead">{t ? t.blurb : "Members make anthologies and bibliographies from the texts. Everything they make is kept here."} The texts themselves stay free to read, everywhere on the site.</p>
      <p className="joinband__actions">
        <Link href="/join" className="btn btn-gold">Join · ${SITE.prices.memberYear} a year</Link>
        <Link href="/join#reduced" className="joinband__alt">Reduced rate ${SITE.prices.reducedMonth} a month</Link>
        {!viewer && <Link href="/account" className="btn btn-outline">Sign in</Link>}
      </p>
    </div>
  );
}

/** A member's view of a tool that is not built yet. */
export function ToolInPreparation({ tool }: { tool: Tool }) {
  const t = TOOLS[tool];
  return (
    <div className="wrap page">
      <p className="eye">Study · {t.name}</p>
      <h1 className="h1">{t.name}</h1>
      <p className="lead">{t.blurb}</p>
      <p>This tool is being built. What you make with it will be kept under Your documents.</p>
      <p className="joinband__actions"><Link href="/study/documents" className="btn btn-indigo">Your documents</Link><Link href="/study" className="btn btn-outline">Back to Study</Link></p>
    </div>
  );
}
