import { canAccess, currentViewer } from "../../../../../lib/access";
import { getBibliography, toBibtex, toRis } from "../../../../../lib/bibliography";
import { renderResearchMarkdown, researchGroups } from "../../../../../lib/research";
import { renderResearchDocx } from "../../../../../lib/research-docx";
import { withSql } from "../../../../../lib/sql";

export const dynamic = "force-dynamic";
const TYPES: Record<string, [string, string]> = {
  docx: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", "docx"],
  md: ["text/markdown; charset=utf-8", "md"], bib: ["application/x-bibtex; charset=utf-8", "bib"], ris: ["application/x-research-info-systems; charset=utf-8", "ris"],
};

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const viewer = await currentViewer();
  if (!viewer || !canAccess(viewer, "study:tools")) return new Response("Members only.", { status: 403 });
  const { id } = await params;
  const b = /^\d+$/.test(id) ? await getBibliography(Number(id), viewer.id, "research") : null;
  const format = new URL(req.url).searchParams.get("format") ?? "docx";
  const t = TYPES[format];
  if (!b || !t) return new Response("Not found.", { status: 404 });
  const picked = researchGroups(b.entries).flatMap((g) => g.entries);
  if (!picked.length) return new Response("Nothing is ticked.", { status: 404 });
  const leftOut = Number(b.raw.leftOut) || 0;
  const body = format === "docx" ? new Uint8Array(await renderResearchDocx(b.title, b.style, b.entries, leftOut)) : format === "md" ? renderResearchMarkdown(b.title, b.style, b.entries, leftOut) : format === "bib" ? toBibtex(picked.map((e) => e.src)) : toRis(picked.map((e) => e.src));
  await withSql((sql) => sql.unsafe("insert into documents (owner_id, tool, item_id, format, file, versions_cited) values ($1, 'research', $2, $3, 'made on request', '{}')", [viewer.id, b.id, format] as never)).catch(() => {});
  const name = b.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "research-bibliography";
  return new Response(body, { headers: { "Content-Type": t[0], "Content-Disposition": `attachment; filename="${name}.${t[1]}"`, "Cache-Control": "private, no-store" } });
}
