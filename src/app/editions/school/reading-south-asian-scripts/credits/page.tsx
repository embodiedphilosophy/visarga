import type { Metadata } from "next";
import Link from "next/link";
import { SLUG, credits } from "../../../../../lib/editions/rsas";

export const metadata: Metadata = { title: "Image credits · Reading South Asian Scripts" };

export default function Credits() {
  return (
    <div className="wrap page">
      <p className="eye"><Link href={`/editions/school/${SLUG}`}>Reading South Asian Scripts</Link></p>
      <h1 className="h1">Image credits</h1>
      <p className="lead">Every manuscript photograph used in the course, with its holder and licence. Annotations are Visarga&rsquo;s own and are kept separate from the photographs.</p>
      <ul className="plain-list">
        {credits().map((c) => (
          <li key={c.file}><strong>{c.manuscript}</strong>{c.script && <> · {c.script}</>}<br /><span className="meta">{c.heldBy ?? "holder to confirm"} · {c.licence ?? "licence to confirm"}{c.usedIn && <> · used in {c.usedIn}</>}</span></li>
        ))}
      </ul>
    </div>
  );
}
