import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { LIVE_SLUGS } from "./keys";
import { metaOf } from "../components/reader/models";
import { readingPageKeys } from "./parts";

/**
 * The build budget. In December 2026 the site built one page per verse, three times over (reader,
 * JSON, markdown): 13,607 pages and a 16-minute build that grew with every text. These tests fail if
 * that comes back. If one fails, do not raise the limit: build fewer pages and render the rest on demand.
 */
const READER_PAGE_BUDGET = 600;

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]));

describe("build budget", () => {
  it(`the reader builds at most ${READER_PAGE_BUDGET} pages ahead of time`, () => {
    const n = LIVE_SLUGS.reduce((a, s) => a + readingPageKeys(metaOf(s)!).length, 0);
    expect(n).toBeLessThanOrEqual(READER_PAGE_BUDGET);
  });

  it("no route builds one page per verse ahead of time", () => {
    const routes = files(join(__dirname, "..", "app")).filter((f) => /\/(page|route)\.tsx?$/.test(f));
    const offenders = routes.filter((f) => {
      const src = readFileSync(f, "utf8");
      const gsp = src.match(/generateStaticParams[\s\S]*?(?:\n\n|\n};?\n|$)/)?.[0] ?? "";
      return /pageKeys\(|\.keys\.map|segmentKeys\(/.test(gsp);
    });
    expect(offenders).toEqual([]);
  });
});
