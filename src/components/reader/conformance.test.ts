import { describe, expect, it } from "vitest";
import { LIVE_SLUGS, pageKeys } from "../../lib/keys";
import { getPage, metaOf, neighbours } from "./models";
import { PUBLISHED } from "../../lib/corpus";

/**
 * A text meets the standard layout (docs/text-layout) when these hold. Adding a text to LIVE_SLUGS
 * without meeting them fails the build.
 */
describe("every live text meets the standard layout", () => {
  it("is listed as published, and every published text is covered", () => {
    expect([...LIVE_SLUGS].sort()).toEqual(Object.keys(PUBLISHED).sort());
  });

  for (const slug of LIVE_SLUGS) {
    describe(slug, () => {
      const meta = metaOf(slug)!;
      const keys = pageKeys(slug);

      it("uses the standard keys", () => {
        expect(keys.length).toBeGreaterThan(2);
        for (const k of keys) expect(k, k).toMatch(/^(?:(?:front|back)\/[a-z-]+|\d+(?:\.\d+)?)$/);
        expect(new Set(keys).size).toBe(keys.length);
      });

      it("lists every page in the contents, once", () => {
        const inToc = [...meta.toc.front, ...meta.toc.groups.flatMap((g) => g.items), ...meta.toc.back].map((i) => i.key);
        expect(inToc.sort()).toEqual([...keys].sort());
      });

      it("builds every page with one citation pattern", () => {
        for (const k of keys) {
          const p = getPage(slug, k);
          expect(p, k).not.toBeNull();
          expect(p!.citation, k).toMatch(new RegExp(`^The Visarga editors, (trans|ed)\\., ${meta.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}, ${meta.version}, `));
          expect(p!.citation, k).toContain(`/t/${slug}/${k}`);
        }
      });

      it("fills the slots of every segment the same way", () => {
        for (const k of keys.filter((x) => /^\d/.test(x))) {
          const p = getPage(slug, k)!;
          if (p.kind !== "segment") throw new Error(k);
          expect(p.source.iast.length, k).toBeGreaterThan(0);
          expect(p.source.devanagari.length, k).toBeGreaterThan(0);
          expect(p.referenceLabel, k).toMatch(new RegExp(`^${meta.unit} `));
          // a translation exists exactly when the text has one
          expect(!!p.translation, k).toBe(meta.hasTranslation);
          // notes are anchored to a paragraph that exists
          for (const para of Object.keys(p.notesByParagraph)) expect(Number(para), k).toBeLessThan(p.translation?.length ?? 0);
          // the text says "ed." until it has a translation
          expect(p.citation.includes(", trans., "), k).toBe(meta.hasTranslation);
        }
      });

      it("chains previous and next through every page", () => {
        let seen = 0;
        let key: string | undefined = keys[0];
        while (key) {
          seen++;
          key = neighbours(meta, key).next?.key;
        }
        expect(seen).toBe(keys.length);
      });

      it("leaves nothing the public text drops", () => {
        for (const k of keys) {
          const p = getPage(slug, k)!;
          const strings = [p.citation, ...(p.kind === "segment" ? [p.heading ?? "", ...p.notes.map((n) => n.text)] : [p.title])].join(" ");
          expect(strings, k).not.toMatch(/Tasting Together|Catechism/);
        }
      });
    });
  }
});
