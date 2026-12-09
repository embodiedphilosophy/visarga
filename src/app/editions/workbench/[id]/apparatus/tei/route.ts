import { currentViewer } from "../../../../../../lib/access";
import { checks, toTei } from "../../../../../../lib/editions/apparatus";
import { collate } from "../../../../../../lib/editions/collate";
import { loadChoices } from "../../../../../../lib/editions/readings";
import { getProject, projectTexts } from "../../../../../../lib/editions/workbench";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await currentViewer();
  if (!viewer || !/^\d+$/.test(id)) return new Response("Not found", { status: 404 });
  const p = await getProject(Number(id), viewer.id);
  if (!p) return new Response("Not found", { status: 404 });
  const c = collate(await projectTexts(p.id, viewer.id), new URL(req.url).searchParams.get("base") ?? undefined);
  if (!c) return new Response("Nothing to export yet.", { status: 409 });
  const saved = await loadChoices(p.id, viewer.id, c.base);
  if (!checks(c, saved).ready) return new Response("Every place needs a reading before export.", { status: 409 });
  const xml = toTei(p.title, c, saved, p.witnesses.map((w) => ({ siglum: w.siglum, description: `${w.repository}, ${w.shelfmark}` })));
  const name = p.title.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "edition";
  return new Response(xml, { headers: { "Content-Type": "application/tei+xml; charset=utf-8", "Content-Disposition": `attachment; filename="${name}.xml"`, "Cache-Control": "private, no-store" } });
}
