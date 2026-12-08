import Link from "next/link";
import type { Collection } from "../lib/corpus";

export function Spine({ c, count }: { c: Collection; count: number }) {
  return (
    <Link href={`/shelf/${c.slug}`} className="spine cloth" style={{ background: c.cloth }}>
      <span className="spine-count">{count}</span>
      <span className="spine-title">{c.short}</span>
      <span className="spine-num">{String(c.number).padStart(2, "0")}</span>
      <span className="sr-only"> — {c.title}, {count} texts</span>
    </Link>
  );
}
