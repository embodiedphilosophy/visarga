import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { currentViewer } from "../../../../../../lib/access";
import { getDraft } from "../../../../../../lib/drafts";
import { parseStandard } from "../../../../../../import/standard";
import { stdMeta, stdPage } from "../../../../../../components/reader/standard";
import { PageView } from "../../../../../../components/reader/PageView";

export const metadata: Metadata = { title: "Draft preview", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function PreviewPage({ params }: { params: Promise<{ id: string; key: string[] }> }) {
  const v = await currentViewer();
  if (!v?.isEditor) notFound();
  const { id, key } = await params;
  const d = await getDraft(Number(id));
  if (!d) notFound();
  const std = parseStandard(d.markdown, d.unit);
  const meta = stdMeta(d.text_slug, std, "draft", `/desk/drafts/${d.id}/preview`, true);
  const page = stdPage(d.text_slug, std, meta, key.join("/"));
  if (!page) notFound();
  return (
    <>
      <p className="wrap notice draft-banner">Draft preview, visible only to editors. <a href={`/desk/drafts/${d.id}`}>Back to the draft</a></p>
      <PageView page={page} />
    </>
  );
}
