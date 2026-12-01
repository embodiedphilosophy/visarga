import Link from "next/link";
import type { Metadata } from "next";
import { collections, countAll, textsIn } from "../../lib/corpus";
import { Spine } from "../../components/Spine";

export const metadata: Metadata = { title: "The shelf" };

export default function Shelf() {
  const cols = collections();
  return (
    <>
      <section className="page-head wrap">
        <p className="eye">The shelf</p>
        <h1 className="h1">Five collections, one cloth colour each</h1>
        <p className="lead">{countAll()} texts, from the Pratyabhijñā at the centre outward. Every text has a page, even before its translation begins.</p>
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
