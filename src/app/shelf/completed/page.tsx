import Link from "next/link";
import type { Metadata } from "next";
import { countAll } from "../../../lib/corpus";
import { collectionName, liveItems } from "../../../lib/shelf";
import { ShelfTabs } from "../../../components/ShelfTabs";

export const metadata: Metadata = { title: "Completed texts" };
export const revalidate = 60;

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export default async function Completed() {
  const items = await liveItems();
  return (
    <>
      <section className="page-head wrap">
        <p className="eye">Texts</p>
        <h1 className="h1">Completed</h1>
        <p className="lead">The texts you can read now, newest first. Each is a working draft, improved in dated versions.</p>
        <ShelfTabs current="completed" done={items.length} todo={countAll() - items.length} />
      </section>
      <section className="wrap section">
        <ul className="text-rows">
          {items.map(({ t, version, date, kind }) => (
            <li key={t.slug} className="text-row">
              <div className="text-row__main">
                <h2 className="text-row__title">
                  <Link href={`/t/${t.slug}`}>{t.englishTitle ?? t.titleIast}</Link>
                  {t.englishTitle && <span className="text-row__iast"> {t.titleIast}</span>}
                </h2>
                <p className="meta">{t.author}{t.dateText ? ` · ${t.dateText}` : ""} · {collectionName(t.collectionNumber)}</p>
                <p className="text-row__desc">{t.description}</p>
              </div>
              <div className="text-row__tags">
                <span className="tag tag-open">{kind === "Translation" ? `Live · ${version}` : "Sanskrit only"}</span>
                <span className="meta">Added {fmt(date)}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
