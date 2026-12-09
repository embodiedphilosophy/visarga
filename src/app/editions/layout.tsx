import Link from "next/link";
import "../../styles/editions.css";
import { EdNav } from "../../components/editions/EdNav";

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
          <EdNav />
        </div>
      </div>
      {children}
    </>
  );
}
