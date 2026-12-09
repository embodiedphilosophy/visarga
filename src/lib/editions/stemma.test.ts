import { describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import { collate } from "./collate";
import { layout, leavesOf, nextGroupName, SQL_GROUPS, sharedVariants, wouldLoop, type Group } from "./stemma";

const g = (id: number, name: string, parentId: number | null, members: number[], state: Group["state"] = "proposed"): Group => ({ id, name, parentId, members, state });
describe("stemma", () => {
  it("names groups with Greek letters", () => { expect(nextGroupName([])).toBe("α"); expect(nextGroupName(["α", "β"])).toBe("γ"); });
  it("collects leaves through nested groups and refuses loops", () => {
    const all = [g(1, "α", null, [1]), g(2, "β", 1, [2, 3])];
    expect(leavesOf(all[0], all).sort()).toEqual([1, 2, 3]);
    expect(wouldLoop(1, 2, all)).toBe(true);
    expect(wouldLoop(2, null, all)).toBe(false);
  });
  it("lists readings a group shares and nobody outside has", () => {
    const c = collate([
      { siglum: "A", text: "x jagataḥ z" }, { siglum: "B", text: "x jagatām z" }, { siglum: "C", text: "x jagatām z" }, { siglum: "D", text: "x jagatāt z" },
    ])!;
    expect(sharedVariants(c, ["B", "C"], ["A", "B", "C", "D"])).toEqual([{ label: "2", reading: "jagatām", sigla: ["B", "C"] }]);
    expect(sharedVariants(c, ["A", "B"], ["A", "B", "C", "D"])).toEqual([]);
    expect(sharedVariants(c, ["B"], ["A", "B"])).toEqual([]);
  });
  it("lays out ω, groups and loose witnesses", () => {
    const l = layout([g(1, "α", null, [1, 2], "accepted")], [{ id: 1, siglum: "A" }, { id: 2, siglum: "B" }, { id: 3, siglum: "C" }]);
    expect(l.nodes.map((n) => n.label).sort()).toEqual(["A", "B", "C", "α", "ω"]);
    expect(l.edges).toContainEqual({ from: "root", to: "g1", state: "accepted" });
    expect(l.edges).toContainEqual({ from: "root", to: "w3" });
  });
  it("keeps groups to their owner", async () => {
    const db = new PGlite();
    for (const f of readdirSync("src/db/migrations").filter((x) => x.endsWith(".sql")).sort())
      for (const stmt of readFileSync(`src/db/migrations/${f}`, "utf8").split("--> statement-breakpoint")) if (stmt.trim()) await db.exec(stmt);
    await db.exec(`insert into ed_projects (owner_id, title) values ('me','P'); insert into ed_stemma_groups (project_id, name, members) values (1,'α','[1,2]')`);
    expect((await db.query(SQL_GROUPS, [1, "me"])).rows).toHaveLength(1);
    expect((await db.query(SQL_GROUPS, [1, "you"])).rows).toHaveLength(0);
  });
});
