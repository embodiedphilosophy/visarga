import { NextResponse } from "next/server";
import { segmentDocFor } from "../../../../../../../lib/api";

/**
 * One segment, answered on demand and then cached: nothing is built ahead of time, so the build does
 * not grow with the corpus (see CLAUDE.md, "Build budget"). Unknown keys answer 404.
 */
export const dynamic = "force-static";
export const dynamicParams = true;
export const generateStaticParams = () => [];

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string; segment: string[] }> }) {
  const { slug, segment } = await params;
  const doc = segmentDocFor(slug, segment.join("/"));
  if (!doc) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(doc, { headers: { "Access-Control-Allow-Origin": "*" } });
}
