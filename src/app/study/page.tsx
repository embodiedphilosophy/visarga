import type { Metadata } from "next";
import Link from "next/link";
import { currentViewer, canAccess } from "../../lib/access";
import { LIVE_SLUGS } from "../../lib/keys";
import { HEART } from "../../lib/heart";
import { placesFor } from "../../lib/progress";
import { metaOf } from "../../components/reader/models";
import { SITE } from "../../lib/site";
import { TOOLS, TOOL_ORDER } from "../../lib/documents";

export const metadata: Metadata = { title: "Study" };
export const dynamic = "force-dynamic";

/** What the study layer holds for each live text. Only the Heart of Recognition has any so far. */
const STUDY: Record<string, string> = {
  [HEART]: "An unfolding of every sūtra, a pointing for contemplation on seven of them, and the word-by-word study (sūtra 1 so far).",
};

export default async function StudyPage() {
  const viewer = await currentViewer();
  if (!canAccess(viewer, "study:editorial-reading")) {
    return (
      <div className="wrap page">
        <p className="eye">Study</p>
        <h1 className="h1">The study layer is for members</h1>
        <p className="lead">The texts are open to everyone. Members also read the study layer around them: the unfolding of each passage, a pointing for contemplation, the word-by-word study, and search across all the texts for Sanskrit terms and themes.</p>
        <p className="joinband__actions">
          <Link href="/join" className="btn btn-gold">Join · ${SITE.prices.memberYear} a year</Link>
          <Link href="/join#reduced" className="joinband__alt">Reduced rate ${SITE.prices.reducedMonth} a month</Link>
          {!viewer && <Link href="/account" className="btn btn-outline">Sign in</Link>}
        </p>
        <p className="meta">Each text page shows the opening of its study material, so you can see what is there.</p>
      </div>
    );
  }
  const places = viewer ? await placesFor(viewer.id) : [];
  const texts = (LIVE_SLUGS as string[]).map((slug) => ({ slug, meta: metaOf(slug) })).filter((t) => t.meta);
  return (
    <div className="wrap page">
      <p className="eye">Study</p>
      <h1 className="h1">Your study</h1>
      <p className="lead">The study layer for members. It sits below each passage on the text pages, and in search.</p>
      {places.length > 0 && (
        <section aria-label="Pick up where you left off">
          <h2 className="h3">Pick up where you left off</h2>
          <ul className="plain-list">
            {places.map((p) => {
              const m = metaOf(p.slug);
              return m ? <li key={p.slug}><Link href={`/t/${p.slug}/${p.key}`}>{m.title}, {m.position(p.key).replace(/ of \d+$/, "")}</Link></li> : null;
            })}
          </ul>
        </section>
      )}
      <section aria-label="Study material by text">
        <h2 className="h3">Study material by text</h2>
        <ul className="plain-list">
          {texts.map((t) => (
            <li key={t.slug}>
              <Link href={`/t/${t.slug}/${t.meta!.keys.find((k) => /^\d/.test(k)) ?? ""}`}>{t.meta!.title}</Link>
              <span className="meta"> · {STUDY[t.slug] ?? "In preparation."}</span>
            </li>
          ))}
        </ul>
      </section>
      <section aria-label="Make something">
        <h2 className="h3">Make something</h2>
        <ul className="plain-list">
          {TOOL_ORDER.map((k) => <li key={k}><Link href={TOOLS[k].path}>{TOOLS[k].name}</Link><span className="meta"> · {TOOLS[k].blurb}</span></li>)}
        </ul>
        <p><Link href="/study/documents">Your documents</Link></p>
      </section>
      <p className="joinband__actions">
        <Link href="/search" className="btn btn-indigo">Search across the texts</Link>
        <Link href="/account" className="btn btn-outline">Your account</Link>
        {viewer?.isEditor && <Link href="/desk" className="btn btn-outline">Desk</Link>}
      </p>
    </div>
  );
}
