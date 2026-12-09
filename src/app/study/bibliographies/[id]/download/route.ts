import { canAccess, currentViewer } from "../../../../../lib/access";
import { getBibliography, renderBibMarkdown, toBibtex, toRis } from "../../../../../lib/bibliography";
import { renderBibDocx } from "../../../../../lib/bibliography-docx";
import { withSql } from "../../../../../lib/sql";

export const dynamic = "force-dynamic";
const TYPES: Record<string, [string, string]> = {
  docx: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", "docx"],
  md: ["text/markdown; charset=utf-8", "md"],
  bib: ["application/x-bibtex; charset=utf-8", "bib"],
  ris: ["application/x-research-info-systems; charset=utf-8", "ris"],
};

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const viewer = await currentViewer();
  if (!viewer || !canAccess(viewer, "study:tools")) return new Response("Members only.", { status: 403 });
  const { id } = await params;
  const b = /^\d+$/.test(id) ? await getBibliography(Number(id), viewer.id) : null;
  if (!b || b.entries.length === 0) return new Response("Not found.", { status: 404 });
  const format = new URL(req.url).searchParams.get("format") ?? "docx";
  const t = TYPES[format];
  if (!t) return new Response("Unknown format.", { status: 400 });
  const srcs = b.entries.map((e) => e.src);
  const body = format === "docx" ? new Uint8Array(await renderBibDocx(b, b.entries)) : format === "md" ? renderBibMarkdown(b, b.entries) : format === "bib" ? toBibtex(srcs) : toRis(srcs);
  await withSql((sql) => sql.unsafe("insert into documents (owner_id, tool, item_id, format, file, versions_cited) values ($1, 'annotated', $2, $3, 'made on request', '{}')", [viewer.id, b.id, format] as never)).catch(() => {});
  const name = b.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "bibliography";
  return new Response(body, { headers: { "Content-Type": t[0], "Content-Disposition": `attachment; filename="${name}.${t[1]}"`, "Cache-Control": "private, no-store" } });
}
