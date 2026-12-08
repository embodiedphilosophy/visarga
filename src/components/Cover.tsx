import Link from "next/link";
import { PUBLISHED, seriesNumber, type Collection, type TextRow } from "../lib/corpus";
import { StatusTag, DoorTag } from "./Tags";

/** A book cover: the collection's cloth, or a dashed outline when the text has no general editor yet. */
export function Cover({ t, c }: { t: TextRow; c: Collection }) {
  const empty = !PUBLISHED[t.slug] && t.tier !== "launch" && t.tier !== "in_progress";
  const num = seriesNumber(t.slug);
  return (
    <article className="cover-card">
      <Link href={`/t/${t.slug}`} className="cover-link" aria-label={t.englishTitle ?? t.titleIast}>
        <div className={`cover ${empty ? "cover-empty" : "cover-cloth ht cloth"}`} style={empty ? undefined : { background: c.cloth }}>
          <span className="cover-eyebrow">
            {c.short.toUpperCase()}{num ? ` · ${String(num).padStart(2, "0")}` : ""}
          </span>
          <span className="cover-deva" lang="sa">{t.devanagariTitle}</span>
          <span className="cover-title">{t.englishTitle ?? t.titleIast}</span>
          {!empty && <span className="cover-author">{t.author}</span>}
          {!empty && <span className="cover-disc" aria-hidden="true" />}
          {empty && <span className="cover-wait">Planned</span>}
        </div>
      </Link>
      <p className="cover-status">
        <StatusTag t={t} /> <DoorTag t={t} />
      </p>
      <p className="cover-desc">{t.description}</p>
    </article>
  );
}
