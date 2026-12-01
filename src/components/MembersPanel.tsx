import type { ReactNode } from "react";

/** A members' panel: the gold tag, a title, and an open preview that fades out. */
export function MembersPanel({ title, children, preview = true }: { title: string; children: ReactNode; preview?: boolean }) {
  return (
    <section className="mpanel" aria-label={`${title} (members)`}>
      <p className="mpanel__head">
        <span className="tag-members">Members</span>
        <span className="eye mpanel__title">{title}</span>
      </p>
      <div className={preview ? "mpanel__body mpanel__body--preview" : "mpanel__body"}>{children}</div>
    </section>
  );
}
