import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

const dir = "src/db/migrations";
let db: PGlite;

beforeAll(async () => {
  db = new PGlite();
  const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
  for (const f of files) {
    for (const stmt of readFileSync(`${dir}/${f}`, "utf8").split("--> statement-breakpoint")) {
      if (stmt.trim()) await db.exec(stmt);
    }
  }
  await db.exec(`
    INSERT INTO collections (number, slug, title) VALUES (1, 'c', 'C');
    INSERT INTO texts (slug, collection_id, title_iast) VALUES ('t', 1, 'T');
    INSERT INTO segments (text_id, key, kind, ordinal) VALUES (1, 'ph.1', 'root', 1);
    INSERT INTO segment_revisions (segment_id, iast) VALUES (1, 'citiḥ');
  `);
});

describe("migrations", () => {
  it("apply cleanly to an empty database", async () => {
    const r = await db.query("select count(*)::int as n from information_schema.tables where table_schema='public'");
    expect((r.rows[0] as { n: number }).n).toBeGreaterThan(15);
  });

  it("let an unpublished release and its revisions be edited", async () => {
    await db.exec(`INSERT INTO releases (text_id, version) VALUES (1, 'v0.1')`);
    await db.exec(`INSERT INTO release_revisions (release_id, revision_id) VALUES (1, 1)`);
    await db.exec(`UPDATE segment_revisions SET iast = 'citiḥ svatantrā' WHERE id = 1`);
    await db.exec(`UPDATE releases SET changelog = 'draft' WHERE id = 1`);
  });

  it("freeze a release once it is published", async () => {
    await db.exec(`UPDATE releases SET published_at = now() WHERE id = 1`);
    await expect(db.exec(`UPDATE segment_revisions SET iast = 'x' WHERE id = 1`)).rejects.toThrow(/published release/);
    await expect(db.exec(`DELETE FROM segment_revisions WHERE id = 1`)).rejects.toThrow(/published release/);
    await expect(db.exec(`UPDATE releases SET changelog = 'x' WHERE id = 1`)).rejects.toThrow(/published/);
    await expect(db.exec(`DELETE FROM releases WHERE id = 1`)).rejects.toThrow(/published/);
    await expect(db.exec(`DELETE FROM release_revisions WHERE release_id = 1`)).rejects.toThrow(/published release/);
  });

  it("still allow a new revision for the next version", async () => {
    await db.exec(`INSERT INTO segment_revisions (segment_id, iast) VALUES (1, 'citiḥ svatantrā viśva-siddhi-hetuḥ')`);
  });

  it("keeps one place per reader per text, and updates it", async () => {
    const { UPSERT_PLACE, SELECT_PLACES } = await import("../lib/progress");
    await db.query(UPSERT_PLACE, ["u1", "pratyabhijnahrdaya", "3"]);
    await db.query(UPSERT_PLACE, ["u1", "pratyabhijnahrdaya", "5"]);
    await db.query(UPSERT_PLACE, ["u1", "abhinavabharati", "12"]);
    await db.query(UPSERT_PLACE, ["u2", "pratyabhijnahrdaya", "1"]);
    const r = await db.query(SELECT_PLACES, ["u1"]);
    expect(r.rows.map((x) => `${(x as { text_slug: string }).text_slug}:${(x as { page_key: string }).page_key}`).sort()).toEqual(["abhinavabharati:12", "pratyabhijnahrdaya:5"]);
  });
});
