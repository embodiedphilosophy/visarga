import { NextResponse } from "next/server";
import { LIVE_SLUGS, pageKeys } from "../../../../../../../lib/keys";
import { segmentDocFor } from "../../../../../../../lib/api";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => LIVE_SLUGS.flatMap((slug) => pageKeys(slug).map((k) => ({ slug, segment: k.split("/") })));

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string; segment: string[] }> }) {
  const { slug, segment } = await params;
  const doc = segmentDocFor(slug, segment.join("/"));
  if (!doc) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(doc, { headers: { "Access-Control-Allow-Origin": "*" } });
}
