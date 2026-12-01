import { HEART, sutras } from "../../../../../../../../lib/heart";
import { SN, snSegmentKeys } from "../../../../../../../../lib/spanda";
import { MM, mmGathas } from "../../../../../../../../lib/mahartha";
import { RASA, rasaSections } from "../../../../../../../../lib/rasa";
import { mmMarkdown, snMarkdown, rasaMarkdown, sutraMarkdown } from "../../../../../../../../lib/api";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => [
  ...sutras().map((s) => ({ slug: HEART, segment: String(s.n) })),
  { slug: RASA, segment: "introduction" },
  ...rasaSections().map((s) => ({ slug: RASA, segment: String(s.n) })),
  { slug: MM, segment: "opening" },
  ...mmGathas().map((g) => ({ slug: MM, segment: String(g.n) })),
  { slug: MM, segment: "closing" },
  ...snSegmentKeys().map((k) => ({ slug: SN, segment: k })),
];

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string; segment: string }> }) {
  const { slug, segment } = await params;
  const md = slug === HEART ? sutraMarkdown(Number(segment)) : slug === RASA ? rasaMarkdown(segment) : slug === MM ? mmMarkdown(segment) : slug === SN ? snMarkdown(segment) : null;
  if (!md) return new Response("not found", { status: 404 });
  return new Response(md, { headers: { "Content-Type": "text/markdown; charset=utf-8", "Access-Control-Allow-Origin": "*" } });
}
