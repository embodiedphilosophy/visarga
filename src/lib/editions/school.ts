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

export interface Lesson { n: number; title: string; eyebrow: string; standfirst: string; lesson: string; keyTerms: string; workedExample: string; exercise: string; exerciseLabel: string }
export interface Figure { id: string; title: string; type: string; shows: string }
export const SCHOOL_SLUG = "creating-critical-editions";

/** The lesson text for a module (supplied by the editors), or null. */
export function lesson(n: number): Lesson | null {
  const f = join(DIR, "lessons", `${String(n).padStart(2, "0")}.json`);
  return existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as Lesson) : null;
}
export function figures(): Figure[] {
  const f = join(DIR, "figures.json");
  return existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as Figure[]) : [];
}
/** The finished artwork for a figure, if it has been added to public/school/figures. */
export function figureImage(id: string): string | null {
  for (const ext of ["svg", "webp", "png"]) if (existsSync(join(process.cwd(), "public/school/figures", `${id}.${ext}`))) return `/school/figures/${id}.${ext}`;
  return null;
}
export function sources(): string { const f = join(DIR, "sources.md"); return existsSync(f) ? readFileSync(f, "utf8") : ""; }
