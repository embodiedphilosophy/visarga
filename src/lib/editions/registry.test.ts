import { describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import { registry, registrySql } from "./registry";

describe("the repository registry", () => {
  it("has the 36 repositories of the Sheet, each with a unique slug and a valid priority", () => {
    const r = registry();
    expect(r).toHaveLength(36);
    expect(new Set(r.map((x) => x.slug)).size).toBe(36);
    expect(r.every((x) => [1, 2, 3].includes(x.priority) && x.name && x.holdings)).toBe(true);
    expect(r.filter((x) => x.tier !== "open").map((x) => x.slug).sort()).toEqual(["bori-pune", "efeo-pondicherry", "oriental-research-library-srinagar"]);
  });
  it("loads into the table, and loading again changes nothing", async () => {
    const db = new PGlite();
    for (const f of readdirSync("src/db/migrations").filter((x) => x.endsWith(".sql")).sort())
      for (const stmt of readFileSync(`src/db/migrations/${f}`, "utf8").split("--> statement-breakpoint")) if (stmt.trim()) await db.exec(stmt);
    for (let i = 0; i < 2; i++) for (const s of registrySql()) await db.exec(s);
    const [c] = (await db.query("select count(*)::int as n, count(*) filter (where iiif)::int as iiif from ed_repositories")).rows as { n: number; iiif: number }[];
    expect(c).toEqual({ n: 36, iiif: 8 });
  });
});
