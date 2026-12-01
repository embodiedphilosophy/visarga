import { NextResponse } from "next/server";
import { HEART, sutras } from "../../../../../../../lib/heart";
import { segmentDoc } from "../../../../../../../lib/api";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => [
  { slug: HEART, segment: "opening" },
  ...sutras().map((s) => ({ slug: HEART, segment: String(s.n) })),
];

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string; segment: string }> }) {
  const { slug, segment } = await params;
  const doc = slug === HEART ? segmentDoc(segment) : null;
  if (!doc) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(doc, { headers: { "Access-Control-Allow-Origin": "*" } });
}
