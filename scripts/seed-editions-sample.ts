/** Loads the placeholder Editions catalogue (all rows marked sample) into an empty database: `npx tsx scripts/seed-editions-sample.ts`. */
import postgres from "postgres";
import { sampleSql } from "../src/lib/editions/sample";

async function main() {
const sql = postgres(process.env.DATABASE_URL!, { max: 1, prepare: false });
const [{ n }] = await sql`select count(*)::int as n from ed_works`;
if (n > 0) { console.log("The catalogue is not empty; nothing loaded."); } else { for (const s of sampleSql()) await sql.unsafe(s); console.log("Sample catalogue loaded."); }
await sql.end();
}
main().catch((e) => { console.error(e); process.exit(1); });
