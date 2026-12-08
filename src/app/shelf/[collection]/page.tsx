import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { collectionBySlug, collections, sections, textsIn } from "../../../lib/corpus";
import { liveItems } from "../../../lib/shelf";
import { StatusFilter } from "../../../components/StatusFilter";
import { StatusTag, DoorTag } from "../../../components/Tags";

export const dynamicParams = false;
export const revalidate = 60;
export const generateStaticParams = () => collections().map((c) => ({ collection: c.slug }));

export async function generateMetadata({ params }: { params: Promise<{ collection: string }> }): Promise<Metadata> {
  const c = collectionBySlug((await params).collection);
  return { title: c?.title ?? "The shelf" };
}

export default async function CollectionPage({ params }: { params: Promise<{ collection: string }> }) {
  const c = collectionBySlug((await params).collection);
  if (!c) notFound();
  const texts = textsIn(c.number);
  const secs = sections(c.number);
  const live = new Map((await liveItems()).map((x) => [x.t.slug, x]));
  const doneN = texts.filter((t) => live.has(t.slug)).length;

  return (
    <>
      <section className="collection-head cloth on-indigo" style={{ background: c.cloth }}>
        <div className="wrap">
          <p className="eye eye-on-indigo"><Link href="/shelf" className="crumb">Texts</Link> · Collection {String(c.number).padStart(2, "0")}</p>
          <h1 className="h1 collection-head__title">{c.title}</h1>
          <p className="lead collection-head__lead">{c.description}</p>
          <p className="collection-head__meta">{texts.length} texts</p>
        </div>
      </section>

      <div className="wrap section">
        <StatusFilter done={doneN} todo={texts.length - doneN} />
        {secs.map((s) => {
          const rows = texts.filter((t) => t.sectionSlug === s.slug).sort((a, b) => a.sort - b.sort);
          return (
            <section key={s.slug} className="shelf-section" aria-labelledby={`s-${s.slug}`}>
              {secs.length > 1 && (
                <h2 id={`s-${s.slug}`} className="h3 shelf-section__title">
                  {s.title} <span className="meta">{rows.length}</span>
                </h2>
              )}
              <ul className="text-rows">
                {rows.map((t) => (
                  <li key={t.slug} className="text-row" data-status={live.has(t.slug) ? "done" : "todo"}>
                    <div className="text-row__main">
                      <h3 className="text-row__title">
                        <Link href={`/t/${t.slug}`}>{t.englishTitle ?? t.titleIast}</Link>
                        {t.englishTitle && <span className="text-row__iast"> {t.titleIast}</span>}
                      </h3>
                      <p className="meta">
                        {t.author}
                        {t.dateText ? ` · ${t.dateText}` : ""}
                      </p>
                      <p className="text-row__desc">{t.description}</p>
                    </div>
                    <div className="text-row__tags">
                      {live.get(t.slug)?.fromUpload ? <span className="tag tag-open">Live · {live.get(t.slug)!.version}</span> : <StatusTag t={t} />}
                      <DoorTag t={t} />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
