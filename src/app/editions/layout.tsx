import Link from "next/link";
import "../../styles/editions.css";

export const metadata = { title: { default: "Visarga Editions", template: "%s · Visarga Editions" }, description: "Find every manuscript of a Sanskrit work." };

export default function EditionsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="ed-bar">
        <div className="ed-bar__in">
          <span className="ed-switch" role="group" aria-label="Translations or Editions">
            <Link href="/">Translations</Link>
            <span className="is-on" aria-current="true">Editions</span>
          </span>
          <nav className="ed-nav" aria-label="Editions">
            <Link href="/editions" className="is-on">Finder</Link>
            <span className="is-soon" title="Coming with the Workbench">Workbench</span>
            <span className="is-soon" title="Coming with the School of Editing">School</span>
          </nav>
        </div>
      </div>
      {children}
    </>
  );
}
