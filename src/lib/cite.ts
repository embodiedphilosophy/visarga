import { SITE, absolute } from "./site";

const EDITORS = "The Visarga editors";

/** One citation pattern for every text. "trans." once there is a translation, "ed." until then. */
export function citation(o: { title: string; version: string; unit: string; key: string; translated: boolean; slug: string; path: string }): string {
  return `${EDITORS}, ${o.translated ? "trans." : "ed."}, ${o.title}, ${o.version}, ${o.unit.toLowerCase()} ${o.key}. Visarga, ${SITE.year}. ${absolute(o.path)}`;
}

export function bibtex(o: { title: string; version: string; unit: string; key: string; slug: string; path: string }): string {
  const id = `visarga-${o.slug}-${o.key.replace(/[^a-z0-9]+/gi, "-")}`;
  return `@misc{${id},\n  author = {{${EDITORS}}},\n  title = {${o.title}, ${o.unit.toLowerCase()} ${o.key}},\n  year = {${SITE.year}},\n  edition = {${o.version}},\n  publisher = {Visarga},\n  url = {${absolute(o.path)}}\n}`;
}

/** The path of a page of a text under the standard keys. */
export const pathOf = (slug: string, key: string) => `/t/${slug}/${key}`;
