import Link from "next/link";
import type { CModule } from "../../../lib/editions/courses";
import { SITE } from "../../../lib/site";

export function ProgressBar({ done, total, label }: { done: number; total: number; label?: string }) {
  return (
    <div className="sc-prog">
      <div className="sc-prog__bar" role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={total} aria-label="Modules finished"><i style={{ width: `${(done / total) * 100}%` }} /></div>
      {label !== undefined && <p className="sc-prog__l">{label}</p>}
    </div>
  );
}

/** Script text uses its own Noto family. */
export const ScriptText = ({ script, children }: { script: string | null; children: React.ReactNode }) => <span className={`sc-ind${script ? ` sc-ind--${script}` : ""}`} lang={script === "dev" ? "sa" : undefined}>{children}</span>;

/** The compact two-column module list on a CourseCard. */
export function ModuleRows({ modules, done, locked }: { modules: CModule[]; done: number[]; locked?: boolean }) {
  const d = new Set(done);
  return (
    <ol className="sc-rows">
      {modules.map((m) => (
        <li key={m.n}><Link href={m.href}><span className="sc-rows__n">{m.n}</span><span className="sc-rows__t">{m.title}</span>{d.has(m.n) ? <span className="sc-rows__ok" aria-label="Finished">✓</span> : locked && !m.free ? <span className="sc-rows__lock" aria-label="Members only">🔒</span> : null}</Link></li>
      ))}
    </ol>
  );
}

const TINT = ["indigo", "beige", "madder", "dark", "gold", "white"] as const;
export function ModuleTiles({ modules, done, locked }: { modules: CModule[]; done: number[]; locked: boolean }) {
  const d = new Set(done);
  return (
    <ol className="sc-tiles">
      {modules.map((m) => (
        <li key={m.n} className={`sc-tile sc-tile--${TINT[(m.n - 1) % 6]}${d.has(m.n) ? " is-done" : ""}`}>
          <Link href={m.href}>
            <span className="sc-tile__top"><span className="sc-tile__n">Module {String(m.n).padStart(2, "0")}</span>{m.free && <span className="sc-tile__free">Free</span>}{d.has(m.n) && <span className="sc-tile__tick" aria-label="Finished">✓</span>}{locked && !m.free && !d.has(m.n) && <span className="sc-tile__lock" aria-label="Members only">🔒</span>}</span>
            <span className="sc-tile__g">{m.glyph ? <ScriptText script={m.script}>{m.glyph}</ScriptText> : <span className="sc-tile__num">{m.n}</span>}</span>
            <span className="sc-tile__t">{m.title}</span>
            <span className="sc-tile__l">{m.line}</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

export function MembershipBand({ text }: { text: string }) {
  return (
    <section className="sc-band" aria-label="Membership">
      <div><p className="sc-eye">Membership</p><p className="sc-band__t">{text}</p></div>
      <Link href="/join" className="sc-btn sc-btn--solid">See membership</Link>
    </section>
  );
}
export const priceLine = () => `$${SITE.prices.memberYear} a year`;

export function Footer() {
  return (
    <footer className="sc-foot">
      <p>Lessons are written by the editors and added one at a time.</p>
      <p><Link href="/join">Membership</Link> · <Link href="/editions/school/reading-south-asian-scripts/credits">Credits and image licences</Link> · <Link href="/method">Help</Link></p>
    </footer>
  );
}
