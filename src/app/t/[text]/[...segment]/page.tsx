import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LIVE_SLUGS, pageKeys } from "../../../../lib/keys";
import { getPage, metaOf } from "../../../../components/reader/models";
import { PageView } from "../../../../components/reader/PageView";

export const dynamicParams = false;
export const generateStaticParams = () =>
  LIVE_SLUGS.flatMap((text) => pageKeys(text).map((k) => ({ text, segment: k.split("/") })));

type Props = { params: Promise<{ text: string; segment: string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { text, segment } = await params;
  const meta = metaOf(text);
  if (!meta) return {};
  return { title: `${meta.title} · ${meta.position(segment.join("/"))}` };
}

export default async function SegmentPage({ params }: Props) {
  const { text, segment } = await params;
  const page = getPage(text, segment.join("/"));
  if (!page) notFound();
  return <PageView page={page} />;
}
