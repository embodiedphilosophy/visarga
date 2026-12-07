import { notFound, redirect } from "next/navigation";
import { locate, partsOf, pageLabel, readHref } from "../../lib/parts";
import type { ReaderText } from "../../lib/reader";
import { PageView } from "./PageView";
import { PartView } from "./PartView";
import type { SegmentModel } from "./types";

/**
 * What any reader URL shows. A page key (front matter, a part, back matter) renders that page.
 * A verse key that is not the start of its part redirects to its part, at its anchor: old links and
 * citations keep working.
 */
export function readerPage(r: ReaderText, rawKey: string) {
  const key = r.canonical(rawKey);
  const at = locate(r.meta, key);
  if (!at) notFound();
  if (at.anchor || key !== rawKey) redirect(readHref(r.meta, key));
  const part = partsOf(r.meta).find((p) => p.key === at.page);
  if (!part) {
    const page = r.page(at.page);
    if (!page) notFound();
    return <PageView page={page} />;
  }
  const units = part.keys.map((k) => r.page(k)).filter((p): p is SegmentModel => p?.kind === "segment");
  return <PartView meta={r.meta} part={part} units={units} />;
}

export function readerTitle(r: ReaderText, rawKey: string): string {
  const at = locate(r.meta, r.canonical(rawKey));
  return at ? `${r.meta.title} · ${pageLabel(r.meta, at.page)}` : r.meta.title;
}
