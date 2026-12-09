/** The second School course, Reading South Asian Scripts. Content comes from content/school/reading-south-asian-scripts; images and handouts from public/school/rsas. */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const SLUG = "reading-south-asian-scripts";
const DIR = join(process.cwd(), "content/school", SLUG);
const PUBLIC = join(process.cwd(), "public/school/rsas");
const read = <T,>(f: string) => JSON.parse(readFileSync(join(DIR, f), "utf8")) as T;

export interface RModule {
  slug: string; number: number; title: string; subtitle: string; free: boolean; script: string;
  lesson: { video: { caption: string; src: string | null }; paragraphs: string[]; placeholder: string };
  workedExample: { title: string; image: string | null; imageIsStandIn: boolean; note: string | null; board: string };
  exercise: { title: string; description: string; button: string };
  handouts: string[];
}
export interface RCourse { slug: string; title: string; overview: string; membershipNote: string; modules: RModule[] }
export interface Board { file: string; title: string; kind: string }
export interface Credit { file: string; manuscript: string; script?: string; heldBy?: string; licence?: string; usedIn?: string; status: string }

/** Pictures that must not be published until the editors clear them (see HANDOFF §6): they are left out of the site and of its files. */
export const HELD = new Set(["MS-SouthernLeaves", "M3-Evolution"]);

export const course = () => read<RCourse>("course.json");
export const moduleByNumber = (n: number) => course().modules.find((m) => m.number === n) ?? null;
export const boards = () => read<Board[]>("boards.json");
const modImages = () => read<Record<string, string[]>>("module-images.json");

/** "module-4" → 4, or null. */
export const parseModule = (s: string): number | null => { const m = /^module-(\d{1,2})$/.exec(s); const n = m ? Number(m[1]) : NaN; return n >= 1 && n <= 10 ? n : null; };

export const boardTitle = (id: string) => boards().find((b) => b.file === id)?.title.replace(/^[AM]S?\d*\s*[·–-]\s*/, "").replace(/^M\d+[–-]\d+\s*·\s*/, "") ?? id;
export const imageUrl = (id: string) => `/school/rsas/images/${id}.webp`;
export const handoutUrl = (id: string) => `/school/rsas/handouts/${id}.pdf`;
export const cardUrl = (n: number) => `/school/rsas/cards/module-${n}.webp`;

/** The lesson pictures for a module that may be shown. */
export const lessonImages = (n: number) => (modImages()[String(n)] ?? []).filter((id) => !HELD.has(id) && existsSync(join(PUBLIC, "images", `${id}.webp`))).map((id) => ({ id, title: boardTitle(id), src: imageUrl(id) }));
/** The handouts listed on a module's page that may be shown. */
export const handoutsOf = (m: RModule) => m.handouts.filter((id) => !HELD.has(id) && existsSync(join(PUBLIC, "handouts", `${id}.pdf`))).map((id) => ({ id, title: boardTitle(id), href: handoutUrl(id) }));
/** The worked example's picture: the manuscript photo if there is one, otherwise its board. */
export function workedImage(m: RModule): string | null {
  const e = m.workedExample;
  if (e.image && existsSync(join(PUBLIC, e.image))) return `/school/rsas/${e.image}`;
  return !HELD.has(e.board) && existsSync(join(PUBLIC, "images", `${e.board}.webp`)) ? imageUrl(e.board) : null;
}

/** Lines still in square brackets are staging notes, not lesson text, and never go to production. */
export const showPlaceholders = () => process.env.VERCEL_ENV !== "production";

/** Credits for every manuscript photo that ships. Held photos are not listed because they are not published. */
export const credits = (): Credit[] => read<Credit[]>("image-register.json").filter((c) => existsSync(join(PUBLIC, c.file)) && c.status !== "CHECK BEFORE PUBLISHING" && c.status !== "see companion entry");
