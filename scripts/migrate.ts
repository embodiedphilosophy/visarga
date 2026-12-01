/**
 * Apply database migrations. Run at build time on Vercel (see the "build" script). Does nothing when no
 * database is configured, so local builds and tests are unaffected. Safe to run repeatedly.
 */
import path from "node:path";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) {
  console.log("migrate: no DATABASE_URL, skipping");
  process.exit(0);
}
const sql = postgres(url, { max: 1, prepare: false });
try {
  await migrate(drizzle(sql), { migrationsFolder: path.join(process.cwd(), "src/db/migrations") });
  console.log("migrate: database is up to date");
} finally {
  await sql.end({ timeout: 5 });
}
