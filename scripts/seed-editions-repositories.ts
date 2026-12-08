/** Loads or refreshes the repository registry (content/editions/repositories.json): `npx tsx scripts/seed-editions-repositories.ts`. Safe to run again. */
import postgres from "postgres";
import { registrySql } from "../src/lib/editions/registry";

async function main() {
const sql = postgres(process.env.DATABASE_URL!, { max: 1, prepare: false });
for (const s of registrySql()) await sql.unsafe(s);
console.log(`${registrySql().length} repositories loaded.`);
await sql.end();
}
main().catch((e) => { console.error(e); process.exit(1); });
