import Link from "next/link";
import { BUILT, STEPS } from "../../lib/editions/workbench";

/** The Workbench's six steps. Built steps link; later ones show greyed until they exist. */
export function StepBar({ project, current }: { project: number; current: 0 | 1 | 2 | 3 | 4 | 5 }) {
  return (
    <ol className="wb-steps" aria-label="Steps">
      {STEPS.map((s, i) => {
        const cls = i === current ? "is-now" : i < current && BUILT[i] ? "is-done" : BUILT[i] ? "" : "is-later";
        const body = <><span className="wb-steps__n">{i < current && BUILT[i] ? "✓" : i + 1}</span> {s}</>;
        return <li key={s} className={cls} aria-current={i === current ? "step" : undefined}>{BUILT[i] ? <Link href={i === 0 ? `/editions/workbench/${project}` : i === 1 ? `/editions/workbench/${project}#transcribe` : i === 2 ? `/editions/workbench/${project}/collate` : i === 3 ? `/editions/workbench/${project}/stemma` : i === 4 ? `/editions/workbench/${project}/readings` : `/editions/workbench/${project}/apparatus`}>{body}</Link> : <span title="Coming next">{body}</span>}</li>;
      })}
      <li className="wb-steps__help"><Link href={`/editions/school/creating-critical-editions/module-${[2, 4, 5, 6, 7, 8][current]}`}>? Lesson for this step</Link></li>
    </ol>
  );
}
