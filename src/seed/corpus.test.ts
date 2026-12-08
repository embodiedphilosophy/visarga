import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { eq, isNotNull, sql } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import { collections, texts } from "../db/schema";
import { CLOTH, loadCorpus, seedCorpus } from "./corpus";

const data = loadCorpus();

describe("corpus data", () => {
  it("has the 5 collections, 21 sections and 179 texts of the final sheet", () => {
    expect(data.collections).toHaveLength(5);
    expect(data.sections).toHaveLength(21);
    expect(data.texts).toHaveLength(179);
  });
  it("matches the per-collection counts in VERIFY.md (20 / 53 / 47 / 32 / 27)", () => {
    const by = [1, 2, 3, 4, 5].map((n) => data.texts.filter((t) => t.collectionNumber === n).length);
    expect(by).toEqual([20, 53, 47, 32, 27]);
  });
  it("keeps the facts the handoff and the sheet agree on", () => {
    const ph = data.texts.find((t) => t.slug === "pratyabhijnahrdaya")!;
    expect(ph).toMatchObject({ tier: "P1", wave: 1, featured: true, englishTitle: "The Heart of Recognition", generalEditor: "Jacob Kyle" });
    expect(data.texts.find((t) => t.slug === "isvarapratyabhijnavivrtivimarsini")!.doorLevel).toBe("deep_water");
  });
  it("stores 'to be confirmed' source editions as null", () => {
    expect(data.texts.some((t) => t.sourceEdition === "[to be confirmed by Jake]")).toBe(false);
    expect(data.texts.filter((t) => t.sourceEdition === null).length).toBe(121);
  });
});

describe("seeding a database", () => {
  let db: ReturnType<typeof drizzle>;
  beforeAll(async () => {
    const pg = new PGlite();
    const dir = "src/db/migrations";
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".sql")).sort()) {
      for (const stmt of readFileSync(`${dir}/${f}`, "utf8").split("--> statement-breakpoint")) if (stmt.trim()) await pg.exec(stmt);
    }
    db = drizzle(pg);
    await seedCorpus(db, data);
  });

  it("inserts every text, with the cloth colours from the handoff", async () => {
    const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(texts);
    expect(n).toBe(179);
    const cols = await db.select().from(collections);
    for (const c of cols) expect(c.clothColour).toBe(CLOTH[c.number]);
  });
  it("links every commentary to its root text", async () => {
    const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(texts).where(isNotNull(texts.commentaryOnId));
    expect(n).toBe(data.texts.filter((t) => t.commentaryOn).length);
    const [bhasya] = await db.select().from(texts).where(eq(texts.slug, "nyayabhasya"));
    const [sutra] = await db.select().from(texts).where(eq(texts.slug, "nyayasutra"));
    expect(bhasya.commentaryOnId).toBe(sutra.id);
  });
  it("refuses to seed twice", async () => {
    await expect(seedCorpus(db, data)).rejects.toThrow(/already seeded/);
  });
});
