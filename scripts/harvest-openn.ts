/**
 * Reads Penn's Sanskrit manuscript descriptions from OPenn and loads them into the Editions catalogue.
 *   npx tsx scripts/harvest-openn.ts CACHE_DIR [--limit N] [--load]
 * Fetches each TEI record once into CACHE_DIR (rerun to resume), a few at a time. With --load, adds works,
 * witnesses and sources to the database in DATABASE_URL (safe to run again). Only addresses of images are kept.
 */
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { OPENN, isPennSanskrit, parsePennTei, pennCandidates, pennSql, type PennRecord } from "../src/lib/editions/openn";

async function main() {
const [, , cache, ...rest] = process.argv;
if (!cache) throw new Error("Usage: harvest-openn.ts CACHE_DIR [--limit N] [--load]");
const limit = rest.includes("--limit") ? Number(rest[rest.indexOf("--limit") + 1]) : Infinity;
mkdirSync(cache, { recursive: true });

async function get(url: string, tries = 3): Promise<string | null> {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": "Visarga-Editions-Finder (catalogue of Sanskrit manuscripts)" } });
      if (r.status === 404) return null;
      if (r.ok) return await r.text();
    } catch { /* retry */ }
    await new Promise((ok) => setTimeout(ok, 1000 * (i + 1)));
  }
  return null;
}

const contents = path.join(cache, "contents.csv");
if (!existsSync(contents)) writeFileSync(contents, (await get(`${OPENN.replace(/\/0002$/, "")}/0002_contents.csv`)) ?? "");
const paths = pennCandidates(readFileSync(contents, "utf8").split("\n").map((l) => l.split(",")[1] ?? "")).slice(0, limit);
console.log(`${paths.length} candidate records`);

const records: PennRecord[] = [];
let next = 0, done = 0;
async function worker() {
  while (next < paths.length) {
    const p = paths[next++];
    const file = path.join(cache, `${p}.xml`);
    let xml = existsSync(file) ? readFileSync(file, "utf8") : await get(`${OPENN}/${p}/data/${p}_TEI.xml`);
    if (xml && !existsSync(file)) writeFileSync(file, xml);
    const rec = xml ? parsePennTei(xml, p) : null;
    if (rec && isPennSanskrit(rec)) records.push(rec);
    if (++done % 200 === 0) console.log(`${done} read, ${records.length} Sanskrit`);
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
console.log(`${records.length} Sanskrit records of ${paths.length}`);
writeFileSync(path.join(cache, "records.json"), JSON.stringify(records));

if (rest.includes("--load")) {
  const postgres = (await import("postgres")).default;
  const sql = postgres(process.env.DATABASE_URL!, { max: 1, prepare: false });
  for (const s of pennSql(records)) await sql.unsafe(s);
  console.log("Loaded.");
  await sql.end();
}
}
main().catch((e) => { console.error(e); process.exit(1); });
