import { readFileSync } from "node:fs";
import { checkManuscript } from "../src/import/manuscript-check";

const [file, unit] = process.argv.slice(2);
if (!file) {
  console.error("usage: npm run check:manuscript -- <manuscript.md> [Unit]   (Unit: Sūtra, Kārikā, Gāthā or Section)");
  process.exit(2);
}
const issues = checkManuscript(readFileSync(file, "utf8"), unit);
for (const i of issues) console.log(`line ${i.line}: ${i.message}`);
console.log(issues.length ? `\n${issues.length} problem(s). Fix them and run again.` : "The manuscript follows the standard layout.");
process.exit(issues.length ? 1 : 0);
