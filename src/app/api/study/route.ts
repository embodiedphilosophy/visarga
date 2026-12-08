import { NextResponse } from "next/server";
import { canAccess, currentViewer } from "../../../lib/access";
import { readerText, studyData } from "../../../lib/reader";
import type { StudyData } from "../../../components/reader/StudyPanels";

/**
 * The full study of the units on one reading page, for a member. Reading pages are built once for
 * everyone with only the open previews; a member's browser asks here for the rest (StudyGate).
 * Anyone else gets { member: false } and nothing more.
 */
export const dynamic = "force-dynamic";

const MAX_KEYS = 80;

export async function GET(req: Request) {
  const url = new URL(req.url);
  const slug = url.searchParams.get("text") ?? "";
  const keys = (url.searchParams.get("keys") ?? "").split(",").filter(Boolean).slice(0, MAX_KEYS);
  const viewer = await currentViewer();
  const headers = { "Cache-Control": "private, no-store" };
  if (!canAccess(viewer, "study:editorial-reading")) return NextResponse.json({ member: false, study: {} }, { headers });
  const r = await readerText(slug);
  if (!r) return NextResponse.json({ member: true, study: {} }, { headers });
  const study: Record<string, StudyData> = {};
  for (const k of keys) {
    const p = r.page(k);
    const s = p?.kind === "segment" ? studyData(p.study, true) : null;
    if (s) study[k] = s;
  }
  return NextResponse.json({ member: true, study }, { headers });
}
