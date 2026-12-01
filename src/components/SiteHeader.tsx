import Link from "next/link";
import { Mark } from "./Mark";

const NAV = [
  { href: "/shelf", label: "The shelf" },
  { href: "/shelf/pratyabhijna", label: "Read" },
  { href: "/rooms", label: "Reading rooms" },
  { href: "/editions", label: "Editions" },
  { href: "/table", label: "The editors’ table" },
];

export function SiteHeader() {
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
          <Link href="/sign-in" className="site-header__signin">Sign in</Link>
          <Link href="/table/apply" className="btn btn-gold">Take a seat</Link>
        </div>
      </div>
    </header>
  );
}
