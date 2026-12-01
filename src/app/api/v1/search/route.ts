import { NextResponse } from "next/server";
import { search } from "../../../../lib/api";

export function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q") ?? "";
  return NextResponse.json({ query: q, results: search(q) }, { headers: { "Access-Control-Allow-Origin": "*" } });
}
