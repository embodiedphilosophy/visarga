import type { Metadata } from "next";
import Link from "next/link";
import { SLUG, cardUrl, course, imageUrl } from "../../../../lib/editions/rsas";

export const metadata: Metadata = { title: "Reading South Asian Scripts" };

export default function Landing() {
  const c = course();
  return (
    <div className="wrap page">
      <p className="eye"><Link href="/editions/school">School</Link> · course</p>
      <h1 className="h1">{c.title}</h1>
      <p className="lead">{c.overview}</p>
      <p className="meta">{c.membershipNote}</p>
      <ol className="rs-cards">
        {c.modules.map((m) => (
          <li key={m.number}>
            <Link href={`/editions/school/${SLUG}/module-${m.number}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cardUrl(m.number)} alt={`Module ${m.number}: ${m.title}`} loading="lazy" />
            </Link>
          </li>
        ))}
      </ol>
      <h2 className="h3">The family of scripts, and where each was written</h2>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <p><img src={imageUrl("A1-FamilyTree")} alt="The family of Brāhmī scripts" className="rs-wide" loading="lazy" /></p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <p><img src={imageUrl("A2-Map")} alt="Where the scripts were written" className="rs-wide" loading="lazy" /></p>
      <p className="meta"><Link href={`/editions/school/${SLUG}/credits`}>Image credits</Link></p>
    </div>
  );
}
