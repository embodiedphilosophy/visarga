import { describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { HELD, course, credits, handoutsOf, lessonImages, moduleByNumber, parseModule, workedImage } from "./rsas";
import { canOpenModule } from "./rsas-access";
import { SQL_DONE, SQL_MARK, SQL_UNMARK } from "./school-progress";

describe("Reading South Asian Scripts", () => {
  it("has ten modules, only the first free", () => {
    const c = course();
    expect(c.modules.map((m) => m.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(c.modules.filter((m) => m.free).map((m) => m.number)).toEqual([1]);
    expect(canOpenModule(true, false)).toBe(true);
    expect(canOpenModule(false, false)).toBe(false);
    expect(canOpenModule(false, true)).toBe(true);
  });
  it("reads module routes strictly", () => {
    expect([parseModule("module-4"), parseModule("module-10"), parseModule("module-11"), parseModule("module-0"), parseModule("4"), parseModule("module-4x")]).toEqual([4, 10, null, null, null, null]);
  });
  it("never lists or links a picture that is held back, and every picture it does list exists", () => {
    for (const m of course().modules) {
      for (const p of lessonImages(m.number)) { expect(HELD.has(p.id)).toBe(false); expect(existsSync(`public${p.src}`)).toBe(true); }
      for (const h of handoutsOf(m)) { expect(HELD.has(h.id)).toBe(false); expect(existsSync(`public${h.href}`)).toBe(true); }
      const w = workedImage(m);
      if (w) expect(existsSync(`public${w}`)).toBe(true);
    }
    const files = readdirSync("public/school/rsas/images").concat(readdirSync("public/school/rsas/manuscripts"), readdirSync("public/school/rsas/handouts")).join(" ");
    for (const held of [...HELD, "grantha-skanda", "newar-leaf"]) expect(files).not.toContain(held);
  });
  it("credits only manuscripts that ship, and the worked example of module 4 is a real photo", () => {
    const cs = credits().map((c) => c.file);
    expect(cs).toContain("manuscripts/sharada-rupavatara.jpg");
    expect(cs).not.toContain("manuscripts/grantha-skanda.jpg");
    expect(cs).not.toContain("manuscripts/newar-leaf.jpg");
    expect(workedImage(moduleByNumber(4)!)).toBe("/school/rsas/manuscripts/sharada-rupavatara.jpg");
  });
  it("keeps each learner's progress apart", async () => {
    const db = new PGlite();
    for (const f of readdirSync("src/db/migrations").filter((x) => x.endsWith(".sql")).sort())
      for (const stmt of readFileSync(`src/db/migrations/${f}`, "utf8").split("--> statement-breakpoint")) if (stmt.trim()) await db.exec(stmt);
    await db.query(SQL_MARK, ["a", "rsas", 1]); await db.query(SQL_MARK, ["a", "rsas", 1]); await db.query(SQL_MARK, ["a", "rsas", 4]); await db.query(SQL_MARK, ["b", "rsas", 2]);
    expect((await db.query(SQL_DONE, ["a", "rsas"])).rows).toEqual([{ module: 1 }, { module: 4 }]);
    await db.query(SQL_UNMARK, ["a", "rsas", 1]);
    expect((await db.query(SQL_DONE, ["a", "rsas"])).rows).toEqual([{ module: 4 }]);
  });
});
