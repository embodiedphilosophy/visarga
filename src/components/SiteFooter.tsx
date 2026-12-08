import Link from "next/link";
import { SITE } from "../lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer site-footer--dark on-indigo">
      <div className="wrap site-footer__row">
        <span>
          Visarga · made by the Visarga editors
          {SITE.contactEmail ? <> · <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a></> : null}
        </span>
        <span>
          Translations CC BY-SA 4.0 · Sanskrit credited text by text · <Link href="/method">Our method</Link>
        </span>
      </div>
    </footer>
  );
}
