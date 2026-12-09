import Link from "next/link";

export interface NavItem { n: number; title: string; free: boolean; href: string }

/** The left column from the module mockups: progress, then the ten modules with a tick, a number or the current marker. */
export function CourseNav({ items, current, done, signedIn, crumb }: { items: NavItem[]; current: number; done: number[]; signedIn: boolean; crumb: React.ReactNode }) {
  const d = new Set(done);
  return (
    <nav className="rs-nav" aria-label="Modules">
      <p className="rs-crumb">{crumb}</p>
      <p className="eye">Your progress · {signedIn ? `${d.size} of ${items.length}` : "sign in to track"}</p>
      <progress value={d.size} max={items.length} aria-label="Modules finished" />
      <ol className="plain-list">
        {items.map((m) => (
          <li key={m.n} className={m.n === current ? "is-on" : undefined}>
            <Link href={m.href} aria-current={m.n === current ? "page" : undefined}>
              <span className={d.has(m.n) ? "rs-nav__n is-done" : m.n === current ? "rs-nav__n is-now" : "rs-nav__n"}>{d.has(m.n) ? "\u2713" : m.n}</span>
              <span className="rs-nav__t">{m.title}</span>
              {m.free && <span className="rs-nav__free">Free</span>}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
