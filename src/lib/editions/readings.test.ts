import { describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import { collate } from "./collate";
import { editedText, needsChoice, progress, SQL_CHOICES, SQL_SAVE_CHOICE, stateOf } from "./readings";

const c = collate([
  { siglum: "A", text: "yasya jagataḥ pralayodayau" },
  { siglum: "B", text: "yasya jagatām pralayodayau" },
  { siglum: "C", text: "yasya jagataḥ pralayodayau" },
])!;
describe("choosing readings", () => {
  it("asks for a decision only where the difference is substantive", () => {
    expect(c.columns.filter(needsChoice).map((x) => x.label)).toEqual(["2"]);
  });
  it("tracks open, chosen and stale choices, and marks undecided places in the edited text", () => {
    expect(progress(c, [])).toEqual({ total: 1, chosen: 0, stale: 0, open: 1 });
    const ok = { base: "A", position: 1, baseWord: "jagataḥ", chosen: "jagatām", note: "" };
    expect(stateOf(c.columns[1], ok)).toBe("chosen");
    expect(stateOf(c.columns[1], { ...ok, baseWord: "other" })).toBe("stale");
    expect(stateOf(c.columns[1], { ...ok, chosen: "nowhere" })).toBe("stale");
    expect(editedText(c, [ok]).map((x) => x.text).join(" ")).toBe("yasya jagatām pralayodayau");
    expect(editedText(c, []).find((x) => x.index === 1)!.state).toBe("open");
    const o = collate([{ siglum: "A", text: "yasya jagataḥ pralayodayau" }, { siglum: "B", text: "yasya pralayodayau" }])!;
    expect(editedText(o, [{ base: "A", position: 1, baseWord: "jagataḥ", chosen: "—", note: "" }]).map((x) => x.text)).toEqual(["yasya", "pralayodayau"]);
  });
  it("stores one choice per place per owner, and replaces it when changed", async () => {
    const db = new PGlite();
    for (const f of readdirSync("src/db/migrations").filter((x) => x.endsWith(".sql")).sort())
      for (const stmt of readFileSync(`src/db/migrations/${f}`, "utf8").split("--> statement-breakpoint")) if (stmt.trim()) await db.exec(stmt);
    await db.exec("insert into ed_projects (owner_id, title) values ('me','P')");
    const save = (owner: string, chosen: string) => db.query(SQL_SAVE_CHOICE, [1, owner, "A", 1, "jagataḥ", chosen, "n"]);
    await save("me", "jagatām"); await save("me", "jagataḥ"); await save("you", "x");
    const mine = (await db.query(SQL_CHOICES, [1, "me", "A"])).rows as { chosen: string }[];
    expect(mine.map((r) => r.chosen)).toEqual(["jagataḥ"]);
    expect((await db.query(SQL_CHOICES, [1, "you", "A"])).rows).toHaveLength(0);
  });
});
