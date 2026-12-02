import Link from "next/link";
import type { Metadata } from "next";
import { countAll } from "../../../lib/corpus";
import { collectionName, liveItems, todoGroups } from "../../../lib/shelf";
import { StatusTag, DoorTag } from "../../../components/Tags";
import { ShelfTabs } from "../../../components/ShelfTabs";

export const metadata: Metadata = { title: "Texts still to do" };
export const revalidate = 60;

export default async function Todo() {
  const groups = await todoGroups();
  const done = (await liveItems()).length;
  return (
    <>
      <section className="page-head wrap">
        <p className="eye">Texts</p>
        <h1 className="h1">Still to do</h1>
        <p className="lead">What is on the list, in the order it will be taken up. Every text has a page already; the reading comes when the translation does.</p>
        <ShelfTabs current="todo" done={done} todo={countAll() - done} />
      </section>
      <div className="wrap section">
        {groups.map((g) => (
          <section key={g.label} className="shelf-section" aria-labelledby={`g-${g.label}`}>
            <h2 id={`g-${g.label}`} className="h3 shelf-section__title">{g.label} <span className="meta">{g.texts.length}</span></h2>
            <p className="meta">{g.blurb}</p>
            <ul className="text-rows">
              {g.texts.map((t) => (
                <li key={t.slug} className="text-row">
                  <div className="text-row__main">
                    <h3 className="text-row__title">
                      <Link href={`/t/${t.slug}`}>{t.englishTitle ?? t.titleIast}</Link>
                      {t.englishTitle && <span className="text-row__iast"> {t.titleIast}</span>}
                    </h3>
                    <p className="meta">{t.author}{t.dateText ? ` · ${t.dateText}` : ""} · {collectionName(t.collectionNumber)}</p>
                  </div>
                  <div className="text-row__tags"><StatusTag t={t} /><DoorTag t={t} /></div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
