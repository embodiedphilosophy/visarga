import { describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import { mergeSql, planMerges, workKey } from "./merge";

describe("work merging", () => {
  it("sees through catalogue decoration but keeps short titles whole", () => {
    expect(workKey("Athabhagavadgītāprāraṃbhaḥ".replace("prāraṃbhaḥ", "prārambhaḥ"))).toBe(workKey("Bhagavadgītā"));
    expect(workKey("Śrīlakṣmīstotra")).toBe(workKey("Lakṣmīstotra"));
    expect(workKey("Atha Gītā")).toBe("athagita");
  });
  it("plans merges, keeping the oldest work and never dropping one with a Pandit ID", () => {
    const plan = planMerges([
      { id: 1, panditId: null, titles: ["Bhagavadgītā"] },
      { id: 2, panditId: null, titles: ["Athabhagavadgītāprārambhaḥ"] },
      { id: 3, panditId: "P1", titles: ["Bhagavadgītā"] },
      { id: 4, panditId: null, titles: ["Other"] },
    ]);
    expect(plan).toEqual([{ keep: 1, drop: [2], key: "bhagavadgita" }]);
  });
  it("moves witnesses and titles to the kept work in the database", async () => {
    const db = new PGlite();
    for (const f of readdirSync("src/db/migrations").filter((x) => x.endsWith(".sql")).sort())
      for (const stmt of readFileSync(`src/db/migrations/${f}`, "utf8").split("--> statement-breakpoint")) if (stmt.trim()) await db.exec(stmt);
    await db.exec(`insert into ed_repositories (slug, name) values ('r','R');
      insert into ed_works (title, folded) values ('Bhagavadgītā','["bhagavadgita"]'), ('Athabhagavadgītāprārambhaḥ','["athabhagavadgitaprarambhah"]');
      insert into ed_work_titles (work_id, title, folded) values (1,'Bhagavadgītā','bhagavadgita'),(2,'Athabhagavadgītāprārambhaḥ','athabhagavadgitaprarambhah');
      insert into ed_witnesses (work_id, repository_id, shelfmark) values (1,1,'a'),(2,1,'b');`);
    for (const s of mergeSql({ keep: 1, drop: [2], key: "x" })) await db.exec(s);
    expect((await db.query("select count(*)::int n from ed_works")).rows[0]).toEqual({ n: 1 });
    expect((await db.query("select distinct work_id from ed_witnesses")).rows).toEqual([{ work_id: 1 }]);
    expect((await db.query("select count(*)::int n from ed_work_titles where work_id = 1")).rows[0]).toEqual({ n: 2 });
  });
});
