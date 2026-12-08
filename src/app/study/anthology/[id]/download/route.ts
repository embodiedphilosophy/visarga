import { canAccess, currentViewer } from "../../../../../lib/access";
import { getAnthology, renderMarkdown } from "../../../../../lib/anthology";
import { withSql } from "../../../../../lib/sql";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const viewer = await currentViewer();
  if (!viewer || !canAccess(viewer, "study:tools")) return new Response("Members only.", { status: 403 });
  const { id } = await params;
  const a = /^\d+$/.test(id) ? await getAnthology(Number(id), viewer.id) : null;
  if (!a || a.items.length === 0) return new Response("Not found.", { status: 404 });
  const md = renderMarkdown(a, a.items);
  const cited = Object.fromEntries(a.items.map((i) => [i.textSlug, i.version]));
  await withSql((sql) => sql.unsafe("insert into documents (owner_id, tool, item_id, format, file, versions_cited) values ($1, 'anthology', $2, 'md', 'made on request', $3)", [viewer.id, a.id, JSON.stringify(cited)] as never)).catch(() => {});
  const name = a.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "anthology";
  return new Response(md, { headers: { "Content-Type": "text/markdown; charset=utf-8", "Content-Disposition": `attachment; filename="${name}.md"`, "Cache-Control": "private, no-store" } });
}
