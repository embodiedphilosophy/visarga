import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export interface Module { n: number; title: string; aim: string | null; free: boolean }
const DIR = join(process.cwd(), "content/editions/school");

export function modules(): Module[] {
  return JSON.parse(readFileSync(join(DIR, "modules.json"), "utf8")) as Module[];
}
export const moduleByNumber = (n: number) => modules().find((m) => m.n === n) ?? null;

/** The lesson text the editors wrote for a module, or null while it is being prepared. */
export function lessonText(n: number): string | null {
  const f = join(DIR, `${String(n).padStart(2, "0")}.md`);
  return existsSync(f) ? readFileSync(f, "utf8") : null;
}

/** May this reader open the module? Module 1 is free; the rest are for members. */
export const canOpen = (m: Module, isMember: boolean) => m.free || isMember;
