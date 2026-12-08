import { NextResponse } from "next/server";
import { allTexts } from "../../../../../lib/corpus";
import { textDoc } from "../../../../../lib/api";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => allTexts().map((t) => ({ slug: t.slug }));

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const doc = textDoc((await params).slug);
  if (!doc) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(doc, { headers: { "Access-Control-Allow-Origin": "*" } });
}
