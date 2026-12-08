import { describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import { anthologyStatus, annotatedStatus, researchStatus, SELECT_ANTHOLOGIES, SELECT_BIBLIOGRAPHIES, toolOf } from "./documents";
import { currentVersion } from "./passages";

describe("Your documents", () => {
  it("calls an anthology a draft until a document is made, then up to date, then in need of remaking when a cited text has a newer version", () => {
    expect(anthologyStatus(null)).toEqual({ status: "draft", stale: [] });
    expect(anthologyStatus({ versionsCited: { yogasutra: currentVersion("yogasutra")! } }).status).toBe("up-to-date");
    expect(anthologyStatus({ versionsCited: { yogasutra: "v0.0", kiranatantra: currentVersion("kiranatantra")! } })).toEqual({ status: "needs-remaking", stale: ["yogasutra"] });
  });
  it("calls a research bibliography older after a month, and an annotated one by its unannotated sources", () => {
    const now = new Date("2026-12-08T00:00:00Z");
    expect(researchStatus(new Date("2026-11-20T00:00:00Z"), now)).toBe("refreshed");
    expect(researchStatus(new Date("2026-10-01T00:00:00Z"), now)).toBe("older");
    expect(annotatedStatus(0)).toBe("up-to-date");
    expect(annotatedStatus(3)).toBe("notes-missing");
  });
  it("takes any unknown tool for the first", () => {
    expect(toolOf("research")).toBe("research");
    expect(toolOf("nonsense")).toBe("anthology");
  });
  it("lists a member's work from the tables the migration makes, without anyone else's or what was deleted", async () => {
    const db = new PGlite();
    for (const f of readdirSync("src/db/migrations").filter((x) => x.endsWith(".sql")).sort())
      for (const stmt of readFileSync(`src/db/migrations/${f}`, "utf8").split("--> statement-breakpoint")) if (stmt.trim()) await db.exec(stmt);
    await db.exec(`
      insert into anthologies (owner_id, title) values ('u1', 'The guru'), ('u1', 'Gone'), ('u2', 'Not mine');
      update anthologies set deleted_at = now() where title = 'Gone';
      insert into anthology_items (anthology_id, text_slug, page_key, version) values (1, 'yogasutra', '1.2', 'v0.1'), (1, 'kiranatantra', '1.2', 'v0.1'), (1, 'yogasutra', '1.3', 'v0.1');
      insert into documents (owner_id, tool, item_id, format, file, versions_cited) values ('u1', 'anthology', 1, 'pdf', 'f.pdf', '{"yogasutra": "v0.0"}');
      insert into bibliographies (owner_id, kind, title) values ('u1', 'annotated', 'Reading list'), ('u1', 'research', 'Guru');
      insert into bibliography_entries (bibliography_id, annotation) values (1, 'a note'), (1, '');
    `);
    const a = (await db.query(SELECT_ANTHOLOGIES.replace("$1", "'u1'"))).rows as { title: string; n: number; texts: number; versions_cited: Record<string, string> }[];
    expect(a.map((r) => [r.title, r.n, r.texts])).toEqual([["The guru", 3, 2]]);
    expect(a[0].versions_cited).toEqual({ yogasutra: "v0.0" });
    const b = (await db.query(SELECT_BIBLIOGRAPHIES.replace("$1", "'u1'").replace("$2", "'annotated'"))).rows as { title: string; n: number; without_note: number }[];
    expect(b.map((r) => [r.title, r.n, r.without_note])).toEqual([["Reading list", 2, 1]]);
  });
});
