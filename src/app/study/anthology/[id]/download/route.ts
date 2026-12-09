import { canAccess, currentViewer } from "../../../../../lib/access";
import { getAnthology, renderMarkdown } from "../../../../../lib/anthology";
import { renderDocx } from "../../../../../lib/anthology-docx";
import { withSql } from "../../../../../lib/sql";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const viewer = await currentViewer();
  if (!viewer || !canAccess(viewer, "study:tools")) return new Response("Members only.", { status: 403 });
  const { id } = await params;
  const a = /^\d+$/.test(id) ? await getAnthology(Number(id), viewer.id) : null;
  if (!a || a.items.length === 0) return new Response("Not found.", { status: 404 });
  const docx = new URL(req.url).searchParams.get("format") === "docx";
  const cited = Object.fromEntries(a.items.map((i) => [i.textSlug, i.version]));
  await withSql((sql) => sql.unsafe("insert into documents (owner_id, tool, item_id, format, file, versions_cited) values ($1, 'anthology', $2, $4, 'made on request', $3)", [viewer.id, a.id, JSON.stringify(cited), docx ? "docx" : "md"] as never)).catch(() => {});
  const name = a.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "anthology";
  const headers = (type: string, ext: string) => ({ "Content-Type": type, "Content-Disposition": `attachment; filename="${name}.${ext}"`, "Cache-Control": "private, no-store" });
  if (docx) return new Response(new Uint8Array(await renderDocx(a, a.items)), { headers: headers("application/vnd.openxmlformats-officedocument.wordprocessingml.document", "docx") });
  return new Response(renderMarkdown(a, a.items), { headers: headers("text/markdown; charset=utf-8", "md") });
}
