import { NextResponse } from "next/server";
import { HEART, sutras } from "../../../../../../../lib/heart";
import { SN, snSegmentKeys } from "../../../../../../../lib/spanda";
import { MM, mmGathas } from "../../../../../../../lib/mahartha";
import { RASA, rasaSections } from "../../../../../../../lib/rasa";
import { segmentDocFor } from "../../../../../../../lib/api";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => [
  { slug: HEART, segment: "opening" },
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
  const doc = segmentDocFor(slug, segment);
  if (!doc) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(doc, { headers: { "Access-Control-Allow-Origin": "*" } });
}
