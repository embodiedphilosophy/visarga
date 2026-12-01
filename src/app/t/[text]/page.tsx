import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PUBLISHED, allTexts, collections, textBySlug } from "../../../lib/corpus";
import { Cover } from "../../../components/Cover";
import { StatusTag, DoorTag } from "../../../components/Tags";

export const dynamicParams = false;
export const generateStaticParams = () => allTexts().map((t) => ({ text: t.slug }));

export async function generateMetadata({ params }: { params: Promise<{ text: string }> }): Promise<Metadata> {
  const t = textBySlug((await params).text);
  return { title: t ? (t.englishTitle ?? t.titleIast) : "Text" };
}

export default async function TextPage({ params }: { params: Promise<{ text: string }> }) {
  const t = textBySlug((await params).text);
  if (!t) notFound();
  const c = collections().find((x) => x.number === t.collectionNumber)!;
  const version = PUBLISHED[t.slug];
  const root = t.commentaryOn ? textBySlug(t.commentaryOn) : null;

  return (
    <>
      <nav className="crumbs wrap" aria-label="Breadcrumb">
        <Link href="/shelf">The shelf</Link> / <Link href={`/shelf/${c.slug}`}>{c.short}</Link> / <span>{t.englishTitle ?? t.titleIast}</span>
      </nav>
      <section className="wrap text-head">
        <div className="text-head__cover">
          <Cover t={t} c={c} />
        </div>
        <div className="text-head__body">
          <p className="eye">
            {t.author}
            {t.dateText ? ` · ${t.dateText}` : ""}
            {t.place ? ` · ${t.place}` : ""}
          </p>
          <p className="text-head__deva" lang="sa">{t.devanagariTitle}</p>
          <h1 className="text-head__title">{t.englishTitle ?? t.titleIast}</h1>
          {t.englishTitle && <p className="text-head__iast">{t.titleIast}</p>}
          <p className="lead">{t.description}</p>
          <p className="tags">
            <StatusTag t={t} />
            <DoorTag t={t} />
          </p>
          <p className="meta">
            {t.generalEditor ? `General editor: ${t.generalEditor}` : "General editor wanted"}
            {t.approxUnits ? ` · ${t.approxUnits}` : ""}
          </p>
          {root && (
            <p className="meta">
              A commentary on <Link href={`/t/${root.slug}`}>{root.englishTitle ?? root.titleIast}</Link>
            </p>
          )}
          {!version && (
            <p className="notice">
              This text has a page, but its translation has not begun. {t.generalEditor ? "" : "It is waiting for a general editor."}{" "}
              <Link href="/table">Join the editors’ table →</Link>
            </p>
          )}
          {t.sourceEdition ? <p className="meta">Source edition: {t.sourceEdition}</p> : <p className="meta">Source edition: to be confirmed.</p>}
        </div>
      </section>
    </>
  );
}
