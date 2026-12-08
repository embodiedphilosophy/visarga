import Link from "next/link";
import type { Metadata } from "next";
import { collections, countAll, textsIn } from "../../lib/corpus";
import { liveItems } from "../../lib/shelf";
import { Spine } from "../../components/Spine";
import { ShelfTabs } from "../../components/ShelfTabs";

export const metadata: Metadata = { title: "The shelf" };
export const revalidate = 60;

export default async function Shelf() {
  const cols = collections();
  const done = (await liveItems()).length;
  return (
    <>
      <section className="page-head wrap">
        <p className="eye">Texts</p>
        <h1 className="h1">Five collections, one cloth colour each</h1>
        <p className="lead">{countAll()} texts, from the Pratyabhijñā at the centre outward. Every text has a page, even before its translation begins.</p>
        <ShelfTabs current="collections" done={done} todo={countAll() - done} />
      </section>
      <section className="wrap section">
        <ul className="shelf-list">
          {cols.map((c) => (
            <li key={c.number}>
              <Spine c={c} count={textsIn(c.number).length} />
              <div>
                <h2 className="h3"><Link href={`/shelf/${c.slug}`}>{c.title}</Link></h2>
                <p>{c.description}</p>
                <p className="meta">{textsIn(c.number).length} texts</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
