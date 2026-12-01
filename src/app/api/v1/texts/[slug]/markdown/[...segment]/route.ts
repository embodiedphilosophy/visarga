import { LIVE_SLUGS, pageKeys } from "../../../../../../../lib/keys";
import { segmentMarkdownFor } from "../../../../../../../lib/api";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => LIVE_SLUGS.flatMap((slug) => pageKeys(slug).map((k) => ({ slug, segment: k.split("/") })));

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string; segment: string[] }> }) {
  const { slug, segment } = await params;
  const md = segmentMarkdownFor(slug, segment.join("/"));
  if (!md) return new Response("not found", { status: 404 });
  return new Response(md, { headers: { "Content-Type": "text/markdown; charset=utf-8", "Access-Control-Allow-Origin": "*" } });
}
