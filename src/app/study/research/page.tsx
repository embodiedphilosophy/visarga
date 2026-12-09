import type { Metadata } from "next";
import Link from "next/link";
import { canAccess, currentViewer } from "../../../lib/access";
import { ToolsGate } from "../../../components/study/ToolsGate";
import { documentsFor } from "../../../lib/documents";
import { MONTHLY_ALLOWANCE, monthlyUse } from "../../../lib/research";
import { runResearch } from "./actions";

export const metadata: Metadata = { title: "Research bibliography" };
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export default async function Research({ searchParams }: { searchParams: Promise<{ limit?: string; failed?: string }> }) {
  const viewer = await currentViewer();
  if (!viewer || !canAccess(viewer, "study:tools")) return <ToolsGate tool="research" viewer={viewer} />;
  const sp = await searchParams;
  const [mine, used] = await Promise.all([documentsFor(viewer.id, "research"), process.env.DATABASE_URL ? monthlyUse(viewer.id).catch(() => 0) : 0]);
  return (
    <div className="wrap page">
      <p className="eye">Study · Research bibliography</p>
      <h1 className="h1">Research bibliography</h1>
      <p className="lead">A checked draft of sources for a theme or a text, which you review before making the document.</p>
      <ol className="steps" aria-label="Steps"><li className="is-on">Set the theme</li><li>Review the draft</li><li>Make the document</li></ol>
      {sp.limit && <p className="ed-prov">You have made {MONTHLY_ALLOWANCE} new research bibliographies this month. Themes already prepared by someone else are still instant; a new theme can be made next month.</p>}
      {sp.failed && <p className="ed-prov">The library catalogues did not answer just now. Please try again in a few minutes.</p>}
      <form action={runResearch} className="anth__form">
        <label>Theme or text<input name="theme" className="anth__wide" maxLength={200} placeholder="pratyabhijna, svatantrya, the guru in Kashmir Śaivism…" required /></label>
        <fieldset><legend>Languages</legend>
          {(["en", "fr", "de", "it"] as const).map((l) => <label key={l} className="anth__opt"><input type="checkbox" name={`lang-${l}`} defaultChecked /> {{ en: "English", fr: "French", de: "German", it: "Italian" }[l]}</label>)}
        </fieldset>
        <label>Published from (year, optional)<input name="from" className="anth__wide" inputMode="numeric" maxLength={4} placeholder="any time" /></label>
        <p><button type="submit" className="btn btn-gold">Make a draft</button> <span className="meta">{used} of {MONTHLY_ALLOWANCE} new this month</span></p>
      </form>
      <details>
        <summary>How it&rsquo;s made</summary>
        <p>Assembled automatically from library catalogues and Visarga&rsquo;s own texts: no AI writing. Every entry is checked against a catalogue record; anything that can&rsquo;t be checked is left out and listed. The first time a theme is asked for it can take half a minute; after that it is stored and shared.</p>
      </details>
      {mine.length > 0 && (
        <>
          <h2 className="h3">Your research bibliographies</h2>
          <ul className="plain-list">{mine.map((m) => <li key={m.id}><Link href={`/study/research/${m.id}`}>{m.title}</Link> <span className="meta">· {m.counts}</span></li>)}</ul>
        </>
      )}
    </div>
  );
}
