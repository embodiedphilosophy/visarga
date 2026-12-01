import Link from "next/link";
import { Mark } from "./Mark";
import { SITE } from "../lib/site";

const NAV = [
  { href: "/shelf", label: "Texts" },
  { href: "/join", label: "Study" },
  { href: "/coming", label: "Coming" },
  { href: "/method", label: "Our method" },
];

/** `minimal` is the founding page's bare bar: the mark and the opening date only. */
export function SiteHeader({ minimal = false }: { minimal?: boolean }) {
  if (minimal) {
    return (
      <header className="site-header on-indigo">
        <div className="wrap site-header__bar">
          <Link href="/" className="site-header__brand">
            <Mark />
            <span className="site-header__word">VISARGA</span>
          </Link>
          <span className="site-header__open">{SITE.launchLabel}</span>
        </div>
      </header>
    );
  }
  return (
    <header className="site-header on-indigo">
      <div className="wrap site-header__bar">
        <Link href="/" className="site-header__brand">
          <Mark />
          <span className="site-header__word">VISARGA</span>
        </Link>
        <details className="site-header__menu">
          <summary className="site-header__toggle">Menu</summary>
          <nav aria-label="Main" className="site-header__nav">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href}>{n.label}</Link>
            ))}
          </nav>
        </details>
        <div className="site-header__cta">
          <Link href="/join" className="btn btn-gold">Join</Link>
        </div>
      </div>
    </header>
  );
}
