"use server";
import { currentViewer } from "../../../lib/access";
import { loadPennBatch, loadRegistry, mergeWorks, type PennProgress } from "../../../lib/editions/harvest";

async function admin() {
  const v = await currentViewer();
  if (!v?.isAdmin) throw new Error("Admins only.");
  if (!process.env.DATABASE_URL) throw new Error("No database is connected.");
}
export async function loadRegistryAction(): Promise<number> { await admin(); return loadRegistry(); }
export async function loadPennAction(offset: number): Promise<PennProgress> { await admin(); return loadPennBatch(Math.max(0, Math.floor(offset))); }
export async function mergeWorksAction(): Promise<number> { await admin(); return mergeWorks(); }
