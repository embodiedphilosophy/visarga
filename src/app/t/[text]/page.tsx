import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PUBLISHED, READER, allTexts, collections, textBySlug } from "../../../lib/corpus";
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
        <Link href="/shelf">Texts</Link> / <Link href={`/shelf/${c.slug}`}>{c.short}</Link> / <span>{t.englishTitle ?? t.titleIast}</span>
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
          {t.approxUnits && <p className="meta">{t.approxUnits}</p>}
          {root && (
            <p className="meta">
              A commentary on <Link href={`/t/${root.slug}`}>{root.englishTitle ?? root.titleIast}</Link>
            </p>
          )}
          {version ? (
            <p className="hero__actions">
              <Link href={`/t/${t.slug}/${READER[t.slug].first}`} className="btn btn-indigo">{READER[t.slug].label}</Link>
              {READER[t.slug].front && <Link href={`/t/${t.slug}/${READER[t.slug].front!.slug}`} className="btn btn-outline">{READER[t.slug].front!.label}</Link>}
            </p>
          ) : (
            <p className="notice">This text is planned. It has a page so you can see where it sits, but its translation has not begun.</p>
          )}
          {version ? (
            <p className="meta">
              {t.slug === "pratyabhijnahrdaya"
                ? "Sanskrit: Muktabodha e-text M00350 after KSTS vol. 3 (1911), CC BY-NC 4.0 · Translation and commentary: the Visarga editors, CC BY-SA 4.0"
                : t.slug === "spandanirnaya"
                ? "Sanskrit: Muktabodha e-text M00163 after KSTS 42 (1925), CC BY-NC 4.0 · A Visarga translation is in preparation"
                : t.slug === "maharthamanjari"
                ? "Sanskrit: Muktabodha e-text M00035 after TSS 66 (1919), CC BY-NC 4.0 · No English translation yet"
                : "Sanskrit as printed in the Madhusūdanī–Bālakrīḍā edition · Translation, notes and introduction: the Visarga editors, CC BY-SA 4.0"}
              {" · "}<Link href="/method">Our method</Link>
            </p>
          ) : (
            <p className="meta">{t.sourceEdition ? `Source edition: ${t.sourceEdition}` : "Source edition: to be confirmed."}</p>
          )}
        </div>
      </section>
    </>
  );
}
