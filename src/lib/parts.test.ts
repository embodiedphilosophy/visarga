import { describe, expect, it } from "vitest";
import { LIVE_SLUGS } from "./keys";
import { metaOf } from "../components/reader/models";
import { MAX_UNITS, locate, partsOf, readHref, readingPageKeys } from "./parts";

describe("reading pages (parts)", () => {
  for (const slug of LIVE_SLUGS) {
    const meta = metaOf(slug)!;
    const units = meta.keys.filter((k) => !k.startsWith("front/") && !k.startsWith("back/"));

    it(`${slug}: every unit is on exactly one page, in reading order`, () => {
      expect(partsOf(meta).flatMap((p) => p.keys)).toEqual(units);
    });

    it(`${slug}: no page holds more than ${MAX_UNITS} units`, () => {
      for (const p of partsOf(meta)) expect(p.keys.length).toBeLessThanOrEqual(MAX_UNITS);
    });

    it(`${slug}: every old verse link finds its page`, () => {
      for (const k of units) {
        const at = locate(meta, k)!;
        expect(partsOf(meta).find((p) => p.key === at.page)?.keys).toContain(k);
        expect(readHref(meta, k)).toBe(at.anchor ? `/t/${slug}/${at.page}#${k}` : `/t/${slug}/${k}`);
      }
      for (const k of readingPageKeys(meta)) expect(locate(meta, k)?.anchor).toBeNull();
    });
  }
});
