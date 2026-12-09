import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SITE } from "../site";
import { course as rsasCourse, SLUG as RSAS } from "./rsas";
import { SCHOOL_SLUG, lesson, modules as editingModules } from "./school";

const landing = JSON.parse(readFileSync(join(process.cwd(), "content/school/landing.json"), "utf8"));
export const schoolText = landing.school as {
  title: string; intro: string; membership: string;
  whichFirst: { heading: string; before: string; middle: string; after: string };
  how: { icon: "play" | "lines" | "doc"; title: string; line: string }[];
};

export interface CModule { n: number; title: string; line: string; free: boolean; href: string; glyph: string | null; script: string | null }
export interface CCourse {
  slug: string; kicker: string; title: string; summary: string; landingSummary: string; facts: string[]; art: "lines" | "scripts";
  columns: { h: string; t: string }[]; goes: { h: string; title: string; paras: string[] } | null;
  modules: CModule[]; leadImage: string | null; secondImage: string | null; href: string; membershipNote: string;
}

const first = (s: string) => (/^(.+?[.!?])(\s|$)/.exec(s)?.[1] ?? s);

export function courses(): CCourse[] {
  const L = landing.courses;
  const edit = L[SCHOOL_SLUG], read = L[RSAS];
  const rs = rsasCourse();
  return [
    {
      slug: SCHOOL_SLUG, kicker: edit.kicker, title: edit.title, summary: edit.summary, landingSummary: edit.summary, facts: edit.facts, art: edit.art,
      columns: edit.columns ?? [], goes: edit.goes ?? null, leadImage: null, secondImage: null, href: `/editions/school/${SCHOOL_SLUG}`,
      membershipNote: "Modules 2–10 come with membership.",
      modules: editingModules().map((m) => ({ n: m.n, title: m.title, line: first(lesson(m.n)?.standfirst ?? m.aim ?? ""), free: m.free, href: `/editions/school/${SCHOOL_SLUG}/module-${m.n}`, glyph: null, script: null })),
    },
    {
      slug: RSAS, kicker: read.kicker, title: read.title, summary: read.summary, landingSummary: read.landingSummary, facts: read.facts, art: read.art,
      columns: read.columns, goes: read.goes, leadImage: "/school/rsas/images/A1-FamilyTree.webp", secondImage: "/school/rsas/images/A2-Map.webp", href: `/editions/school/${RSAS}`,
      membershipNote: rs.membershipNote,
      modules: rs.modules.map((m) => ({ n: m.number, title: m.title, line: read.tiles[String(m.number)]?.line ?? "", free: m.free, href: `/editions/school/${RSAS}/module-${m.number}`, glyph: read.tiles[String(m.number)]?.g ?? null, script: read.tiles[String(m.number)]?.s ?? null })),
    },
  ];
}
export const courseBySlug = (slug: string) => courses().find((c) => c.slug === slug) ?? null;
export const handoutMeta = (id: string) => (landing.courses[RSAS].handoutMeta as Record<string, { t: string; l: string }>)[id] ?? null;
export const prices = () => SITE.prices;
