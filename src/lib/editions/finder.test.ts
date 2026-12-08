import { describe, expect, it, beforeAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import { queryForms } from "../fold";
import { SQL_COUNTS, SQL_FACETS, SQL_RELATED, SQL_WITNESSES, SQL_WORKS, SQL_WORK, showsImages } from "./finder";
import { sampleSql } from "./sample";

let db: PGlite;
const ids = async (q: string) => (await db.query(SQL_WORKS.replace(/\$1/g, `'{${queryForms(q).join(",")}}'`))).rows.map((r) => (r as { title: string }).title);
beforeAll(async () => {
  db = new PGlite();
  for (const f of readdirSync("src/db/migrations").filter((x) => x.endsWith(".sql")).sort())
    for (const stmt of readFileSync(`src/db/migrations/${f}`, "utf8").split("--> statement-breakpoint")) if (stmt.trim()) await db.exec(stmt);
  for (const s of sampleSql()) await db.exec(s);
});

describe("query spellings", () => {
  it("reads IAST, plain, Devanāgarī and Harvard-Kyoto as the same word", () => {
    const a = queryForms("Spandakārikā")[0];
    expect(queryForms("spandakarika")).toContain(a);
    expect(queryForms("स्पन्दकारिका")).toContain(a);
    expect(queryForms("spandakArikA")).toContain(a);
    expect(queryForms("")).toEqual([]);
  });
});

describe("the Finder's queries", () => {
  it("finds a work under any spelling or alternative title, with its counts", async () => {
    for (const q of ["Spandakārikā", "spanda karika", "spandakarika", "spandakArikA"]) expect(await ids(q)).toContain("Spandakārikā");
    expect(await ids("स्पन्दनिर्णय")).toEqual(["Spandanirṇaya"]);
    expect(await ids("nonexistent")).toEqual([]);
    const [w] = (await db.query(SQL_WORKS.replace(/\$1/g, `'{spandakarika}'`))).rows as { witnesses: number; repositories: number; images: number }[];
    expect([w.witnesses, w.repositories, w.images]).toEqual([4, 3, 2]);
  });
  it("counts the catalogue, with images only where the library allows them", async () => {
    const [c] = (await db.query(SQL_COUNTS)).rows as Record<string, number>[];
    expect(c).toEqual({ works: 4, witnesses: 5, repositories: 3, images: 3 });
  });
  it("lists witnesses and narrows them by script, images and date", async () => {
    const q = (p: unknown[]) => db.query(SQL_WITNESSES.replace(/\$(\d)/g, (_m, i) => { const v = p[Number(i) - 1]; return v === null ? "null" : typeof v === "string" ? `'${v}'` : String(v); }));
    expect((await q([1, null, null, false, null, null, null])).rows).toHaveLength(4);
    expect((await q([1, "Śāradā", null, false, null, null, null])).rows).toHaveLength(2);
    expect((await q([1, null, null, true, null, null, null])).rows.map((r) => (r as { shelfmark: string }).shelfmark)).toEqual(["Sample MS 101", "Sample MS 102"]);
    expect((await q([1, null, null, false, null, 1801, null])).rows).toHaveLength(2);
  });
  it("offers filters with counts, related works, and one work by id", async () => {
    const f = (await db.query(SQL_FACETS.replace(/\$1/g, "1"))).rows as { facet: string; value: string; n: number }[];
    expect(f.filter((r) => r.facet === "script").map((r) => [r.value, r.n]).sort()).toEqual([["Devanāgarī", 2], ["Śāradā", 2]]);
    expect((await db.query(SQL_RELATED.replace("$1", "1"))).rows.map((r) => (r as { title: string }).title)).toEqual(["Spandanirṇaya", "Spandapradīpikā", "Spandasaṃdoha"]);
    expect(((await db.query(SQL_WORK.replace("$1", "2"))).rows[0] as { commentary_on: string }).commentary_on).toBe("Spandakārikā");
  });
  it("shows images only for an open witness that has a manifest", () => {
    expect(showsImages({ manifestUrl: "https://x", tier: "open" })).toBe(true);
    expect(showsImages({ manifestUrl: "https://x", tier: "closed" })).toBe(false);
    expect(showsImages({ manifestUrl: null, tier: "open" })).toBe(false);
  });
});
