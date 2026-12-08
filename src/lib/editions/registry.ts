/** The repository registry (from the Sheet "Visarga Manuscript Finder: Repository Registry", status of 8 Dec 2026). */
import path from "node:path";
import { readFileSync } from "node:fs";
import type { Tier } from "./finder";

export interface Repo { slug: string; name: string; priority: number; relevance: string; kind: string; holdings: string; online: string; access: string; machine: string; url: string | null; notes: string | null; status: string; tier: Tier; iiif: boolean }
let cache: Repo[] | null = null;
export const registry = (): Repo[] => (cache ??= JSON.parse(readFileSync(path.join(process.cwd(), "content/editions/repositories.json"), "utf8")) as Repo[]);

const q = (s: string | number | boolean | null) => (s === null ? "null" : typeof s === "number" || typeof s === "boolean" ? String(s) : `'${s.replace(/'/g, "''")}'`);
/** Statements that add each repository, or bring an existing one (by slug) up to date. */
export const registrySql = (): string[] => registry().map((r) =>
  `insert into ed_repositories (slug, name, iiif, tier, url, priority, relevance, kind, holdings, online, access, machine_access, notes, status) values (${[r.slug, r.name, r.iiif, r.tier, r.url, r.priority, r.relevance, r.kind, r.holdings, r.online, r.access, r.machine, r.notes, r.status].map(q).join(", ")}) ` +
  "on conflict (slug) do update set name = excluded.name, iiif = excluded.iiif, tier = excluded.tier, url = excluded.url, priority = excluded.priority, relevance = excluded.relevance, kind = excluded.kind, holdings = excluded.holdings, online = excluded.online, access = excluded.access, machine_access = excluded.machine_access, notes = excluded.notes, status = excluded.status");
