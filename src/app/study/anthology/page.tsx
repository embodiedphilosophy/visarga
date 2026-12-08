import type { Metadata } from "next";
import { canAccess, currentViewer } from "../../../lib/access";
import { ToolInPreparation, ToolsGate } from "../../../components/study/ToolsGate";

export const metadata: Metadata = { title: "Make an anthology" };
export const dynamic = "force-dynamic";

export default async function AnthologyPage() {
  const viewer = await currentViewer();
  if (!canAccess(viewer, "study:tools")) return <ToolsGate tool="anthology" viewer={viewer} />;
  return <ToolInPreparation tool="anthology" />;
}
