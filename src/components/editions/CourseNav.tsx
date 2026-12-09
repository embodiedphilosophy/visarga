import Link from "next/link";
import { SLUG, cardUrl, type RModule } from "../../lib/editions/rsas";

/** The left column: real progress and the ten modules. Done modules show a tick; Module 1 carries the Free tag. */
export function CourseNav({ modules, current, done, signedIn }: { modules: RModule[]; current: number; done: number[]; signedIn: boolean }) {
  const d = new Set(done);
  return (
    <nav className="rs-nav" aria-label="Modules">
      <p className="eye">Your progress · {signedIn ? `${d.size} of 10` : "sign in to track"}</p>
      <progress value={d.size} max={10} aria-label="Modules finished" />
      <ol className="plain-list">
        {modules.map((m) => (
          <li key={m.number} className={m.number === current ? "is-on" : undefined}>
            <Link href={`/editions/school/${SLUG}/module-${m.number}`} aria-current={m.number === current ? "page" : undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cardUrl(m.number)} alt="" width={36} height={39} className="rs-nav__card" />
              <span className={d.has(m.number) ? "rs-nav__n is-done" : "rs-nav__n"}>{d.has(m.number) ? "✓" : m.number}</span>
              <span>{m.title}{m.free && <> <span className="ed-tag ed-tag--images">Free</span></>}</span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
