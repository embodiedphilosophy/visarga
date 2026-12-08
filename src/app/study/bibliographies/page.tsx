import type { Metadata } from "next";
import { canAccess, currentViewer } from "../../../lib/access";
import { ToolInPreparation, ToolsGate } from "../../../components/study/ToolsGate";

export const metadata: Metadata = { title: "Annotated bibliography" };
export const dynamic = "force-dynamic";

export default async function BibliographiesPage() {
  const viewer = await currentViewer();
  if (!canAccess(viewer, "study:tools")) return <ToolsGate tool="annotated" viewer={viewer} />;
  return <ToolInPreparation tool="annotated" />;
}
