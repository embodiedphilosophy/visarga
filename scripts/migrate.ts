/**
 * Apply database migrations. Run at build time on Vercel (see the "build" script). Does nothing when no
 * database is configured, so local builds and tests are unaffected. Safe to run repeatedly.
 */
import path from "node:path";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";

async function main() {
  const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
  if (!url) {
    console.log("migrate: no DATABASE_URL, skipping");
    return;
  }
  const sql = postgres(url, { max: 1, prepare: false });
  try {
    await migrate(drizzle(sql), { migrationsFolder: path.join(process.cwd(), "src/db/migrations") });
    console.log("migrate: database is up to date");
  } finally {
    await sql.end({ timeout: 5 });
  }
}

main().catch((e) => {
  console.error("migrate failed:", e);
  process.exit(1);
});
