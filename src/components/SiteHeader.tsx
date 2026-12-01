import Link from "next/link";
import { Mark } from "./Mark";
import { SITE } from "../lib/site";
import { NavMenu } from "./NavMenu";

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
        <NavMenu />
        <div className="site-header__cta">
          <Link href="/account" className="site-header__signin">Sign in</Link>
          <Link href="/join" className="btn btn-gold">Join</Link>
        </div>
      </div>
    </header>
  );
}
