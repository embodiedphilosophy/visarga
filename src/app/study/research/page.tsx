import type { Metadata } from "next";
import { canAccess, currentViewer } from "../../../lib/access";
import { ToolInPreparation, ToolsGate } from "../../../components/study/ToolsGate";

export const metadata: Metadata = { title: "Research bibliography" };
export const dynamic = "force-dynamic";

export default async function ResearchPage() {
  const viewer = await currentViewer();
  if (!canAccess(viewer, "study:tools")) return <ToolsGate tool="research" viewer={viewer} />;
  return <ToolInPreparation tool="research" />;
}
