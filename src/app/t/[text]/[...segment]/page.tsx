import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LIVE_SLUGS, pageKeys } from "../../../../lib/keys";
import { getPage, metaOf } from "../../../../components/reader/models";
import { PageView } from "../../../../components/reader/PageView";
import { getPublished } from "../../../../lib/drafts";
import { stdMeta, stdPage } from "../../../../components/reader/standard";

/** Built texts are static; a text published from an upload is read from the database on demand. */
export const dynamicParams = true;
export const generateStaticParams = () =>
  LIVE_SLUGS.flatMap((text) => pageKeys(text).map((k) => ({ text, segment: k.split("/") })));

type Props = { params: Promise<{ text: string; segment: string[] }> };

async function resolve(text: string, key: string) {
  if ((LIVE_SLUGS as string[]).includes(text)) return { meta: metaOf(text), page: getPage(text, key) };
  const pub = await getPublished(text);
  if (!pub) return { meta: null, page: null };
  const meta = stdMeta(text, pub.std, pub.version);
  return { meta, page: stdPage(text, pub.std, meta, key) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { text, segment } = await params;
  const { meta } = await resolve(text, segment.join("/"));
  if (!meta) return {};
  return { title: `${meta.title} · ${meta.position(segment.join("/"))}` };
}

export default async function SegmentPage({ params }: Props) {
  const { text, segment } = await params;
  const { page } = await resolve(text, segment.join("/"));
  if (!page) notFound();
  return <PageView page={page} />;
}
