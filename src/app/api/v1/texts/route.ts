import { NextResponse } from "next/server";
import { listTexts } from "../../../../lib/api";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json({ texts: listTexts() }, { headers: { "Access-Control-Allow-Origin": "*" } });
}
