import { HEART, sutras } from "../../../../../../../../lib/heart";
import { RASA, rasaSections } from "../../../../../../../../lib/rasa";
import { rasaMarkdown, sutraMarkdown } from "../../../../../../../../lib/api";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => [
  ...sutras().map((s) => ({ slug: HEART, segment: String(s.n) })),
  { slug: RASA, segment: "introduction" },
  ...rasaSections().map((s) => ({ slug: RASA, segment: String(s.n) })),
];

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string; segment: string }> }) {
  const { slug, segment } = await params;
  const md = slug === HEART ? sutraMarkdown(Number(segment)) : slug === RASA ? rasaMarkdown(segment) : null;
  if (!md) return new Response("not found", { status: 404 });
  return new Response(md, { headers: { "Content-Type": "text/markdown; charset=utf-8", "Access-Control-Allow-Origin": "*" } });
}
