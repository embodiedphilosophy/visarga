import { describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import { groupByWork, isPennSanskrit, parsePennTei, pennCandidates, pennSql } from "./openn";
import { SQL_COUNTS, SQL_WORKS } from "./finder";
import { queryForms } from "../fold";

const xml = readFileSync("src/lib/editions/fixtures/penn-mscoll390-item403.xml", "utf8");

describe("Penn OPenn records", () => {
  const r = parsePennTei(xml, "mscoll390_item403")!;
  it("reads a TEI description into a witness record", () => {
    expect(r).toMatchObject({ shelfmark: "Ms. Coll. 390 Item 403", title: "Lakṣmīstotra", vernacular: "लक्ष्मीस्तोत्र", script: "Devanāgarī", material: "paper", folios: 3, language: "In Sanskrit" });
    expect(r.dateText).toBe("śaka 1749 saṃvat 1884 (1827)");
    expect([r.dateFrom, r.dateTo]).toEqual([1827, 1827]);
    expect(r.leaves).toHaveLength(4);
    expect(r.leaves[0]).toMatchObject({ label: "1r", image: "https://openn.library.upenn.edu/Data/0002/mscoll390_item403/data/web/1904_0000_web.jpg" });
    expect(isPennSanskrit(r)).toBe(true);
    expect(parsePennTei("<TEI/>", "x")).toBeNull();
  });
  it("picks the Indic collections out of the contents list, and groups copies of a text as one work", () => {
    expect(pennCandidates(["0002/mscodex1", "0002/mscoll390_item9", "0002/msindic8", "0002/mscoll390_f1"])).toEqual(["mscoll390_item9", "msindic8"]);
    const b = { ...r, shelfmark: "Ms. Coll. 390 Item 404", title: "Laksmistotra" };
    expect([...groupByWork([r, b, { ...r, title: "Other", shelfmark: "x" }]).values()].map((g) => g.length).sort()).toEqual([1, 2]);
  });
  it("loads into the catalogue so a plain spelling finds it, and loading again adds nothing", async () => {
    const db = new PGlite();
    for (const f of readdirSync("src/db/migrations").filter((x) => x.endsWith(".sql")).sort())
      for (const stmt of readFileSync(`src/db/migrations/${f}`, "utf8").split("--> statement-breakpoint")) if (stmt.trim()) await db.exec(stmt);
    const b = { ...r, shelfmark: "Ms. Coll. 390 Item 404", path: "mscoll390_item404", title: "Laksmistotra." };
    for (let i = 0; i < 2; i++) for (const s of pennSql([r, b])) await db.exec(s);
    const [c] = (await db.query(SQL_COUNTS)).rows as Record<string, number>[];
    expect(c).toEqual({ works: 1, witnesses: 2, repositories: 1, images: 2 });
    const hit = (await db.query(SQL_WORKS.replace(/\$1/g, `'{${queryForms("laksmistotra").join(",")}}'`))).rows as { title: string; witnesses: number }[];
    expect(hit.map((h) => [h.title, h.witnesses])).toEqual([["Lakṣmīstotra", 2]]);
    expect((await db.query("select count(*)::int as n from ed_witness_sources")).rows).toEqual([{ n: 2 }]);
  });
});
