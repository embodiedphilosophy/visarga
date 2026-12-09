import { describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import { cleanSiglum, nextSiglum, parseLines, readiness, SQL_PROJECT, SQL_PROJECTS, SQL_PROJECT_WITNESSES, statusOf } from "./workbench";

describe("workbench helpers", () => {
  it("gives the next free siglum", () => {
    expect(nextSiglum([])).toBe("A");
    expect(nextSiglum(["A", "b"])).toBe("C");
    expect(nextSiglum("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""))).toBe("A2");
  });
  it("cleans sigla and lines, keeping the scribe's spelling", () => {
    expect(cleanSiglum(" N 1 ")).toBe("N1");
    expect(parseLines("śrī gaṇeśāya  \r\n\r\nnamaḥ\n\n")).toEqual(["śrī gaṇeśāya", "", "namaḥ"]);
  });
  it("reports readiness for collation", () => {
    expect(statusOf(0, false)).toBe("none");
    expect(statusOf(3, false)).toBe("in progress");
    expect(statusOf(3, true)).toBe("reviewed");
    const r = readiness([{ id: 1, siglum: "A", status: "reviewed", hasText: true }, { id: 2, siglum: "B", status: "none", hasText: false }]);
    expect(r).toMatchObject({ ready: 1, total: 2, canCollate: false });
    expect(r.missing).toEqual(["B: no transcription yet"]);
    expect(readiness([{ id: 1, siglum: "A", status: "reviewed", hasText: true }]).missing[0]).toBe("Add at least two witnesses.");
  });
});

describe("workbench storage", () => {
  it("scopes projects to their owner and counts typed lines", async () => {
    const db = new PGlite();
    for (const f of readdirSync("src/db/migrations").filter((x) => x.endsWith(".sql")).sort())
      for (const stmt of readFileSync(`src/db/migrations/${f}`, "utf8").split("--> statement-breakpoint")) if (stmt.trim()) await db.exec(stmt);
    await db.exec(`insert into ed_repositories (slug, name) values ('r','R');
      insert into ed_works (title, folded) values ('Spandakārikā','[]');
      insert into ed_witnesses (work_id, repository_id, shelfmark) values (1,1,'MS 1'),(1,1,'MS 2');
      insert into ed_projects (owner_id, title, work_id) values ('me','Mine',1),('you','Yours',1);
      insert into ed_project_witnesses (project_id, witness_id, siglum, position) values (1,1,'A',1),(1,2,'B',2);
      insert into ed_transcription_lines (project_witness_id, n, text) values (1,1,'x'),(1,2,'');`);
    expect((await db.query(SQL_PROJECTS.replace("$1", "'me'"))).rows).toHaveLength(1);
    expect((await db.query(SQL_PROJECT.replace("$1", "1").replace("$2", "'you'"))).rows).toHaveLength(0);
    const rows = (await db.query(SQL_PROJECT_WITNESSES.replace("$1", "1").replace("$2", "'me'"))).rows as { siglum: string; lines: number }[];
    expect(rows.map((r) => [r.siglum, r.lines])).toEqual([["A", 1], ["B", 0]]);
    expect((await db.query(SQL_PROJECT_WITNESSES.replace("$1", "1").replace("$2", "'you'"))).rows).toHaveLength(0);
  });
});
