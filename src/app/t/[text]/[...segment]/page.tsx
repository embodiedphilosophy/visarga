import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LIVE_SLUGS } from "../../../../lib/keys";
import { metaOf } from "../../../../components/reader/models";
import { readingPageKeys } from "../../../../lib/parts";
import { readerText } from "../../../../lib/reader";
import { readerPage, readerTitle } from "../../../../components/reader/readerPage";

/**
 * A text is read a page at a time: front matter, its parts (chapters or runs of short sections), back
 * matter. Only those pages are built; a verse URL (/t/<text>/1.23) is answered on demand with a
 * redirect to its part, and a text published from an upload is read from the database on demand.
 * Never build one page per verse here (see CLAUDE.md, "Build budget").
 */
export const dynamicParams = true;
export const generateStaticParams = () =>
  LIVE_SLUGS.flatMap((text) => readingPageKeys(metaOf(text)!).map((k) => ({ text, segment: k.split("/") })));

type Props = { params: Promise<{ text: string; segment: string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { text, segment } = await params;
  const r = await readerText(text);
  return r ? { title: readerTitle(r, segment.join("/")) } : {};
}

export default async function ReaderRoute({ params }: Props) {
  const { text, segment } = await params;
  const r = await readerText(text);
  if (!r) notFound();
  return readerPage(r, segment.join("/"));
}
