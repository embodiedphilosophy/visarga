import Link from "next/link";
import { BUILT_STEPS, STEPS } from "../../lib/editions/workbench";

/** The Workbench's six steps. Built steps link; later ones show greyed until they exist. */
export function StepBar({ project, current }: { project: number; current: 0 | 1 | 2 }) {
  return (
    <ol className="wb-steps" aria-label="Steps">
      {STEPS.map((s, i) => {
        const cls = i === current ? "is-now" : i < current ? "is-done" : i < BUILT_STEPS ? "" : "is-later";
        const body = <><span className="wb-steps__n">{i < current ? "✓" : i + 1}</span> {s}</>;
        return <li key={s} className={cls} aria-current={i === current ? "step" : undefined}>{i < BUILT_STEPS ? <Link href={i === 0 ? `/editions/workbench/${project}` : i === 1 ? `/editions/workbench/${project}#transcribe` : `/editions/workbench/${project}/collate`}>{body}</Link> : <span title="Coming next">{body}</span>}</li>;
      })}
      <li className="wb-steps__help"><Link href={`/editions/school/${[2, 4, 5][current]}`}>? Lesson for this step</Link></li>
    </ol>
  );
}
