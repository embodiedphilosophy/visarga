import { describe, expect, it } from "vitest";
import { leavesOf, safeManifest, thumbOf } from "./iiif";

describe("IIIF manifests", () => {
  it("reads a v3 manifest: label, image service and thumbnail", () => {
    const m = { items: [{ label: { none: ["1r"] }, items: [{ items: [{ body: { id: "https://l.org/img/1/full/max/0/default.jpg", service: [{ id: "https://l.org/img/1/", type: "ImageService3" }] } }] }] }, { label: { en: ["1v"] }, items: [{ items: [{ body: { id: "https://l.org/p2.jpg" } }] }] }] };
    const l = leavesOf(m);
    expect(l).toHaveLength(2);
    expect(l[0]).toMatchObject({ label: "1r", service: "https://l.org/img/1", image: null });
    expect(thumbOf(l[0])).toBe("https://l.org/img/1/full/120,/0/default.jpg");
    expect(l[1]).toMatchObject({ label: "1v", service: null, image: "https://l.org/p2.jpg" });
  });
  it("reads a v2 manifest", () => {
    const m = { sequences: [{ canvases: [{ label: "fol. 2", images: [{ resource: { "@id": "https://l.org/a.jpg", service: { "@id": "https://l.org/iiif/a/info.json" } } }] }, { label: "fol. 3", images: [] }] }] };
    const l = leavesOf(m);
    expect(l[0]).toMatchObject({ label: "fol. 2", service: "https://l.org/iiif/a" });
  });
  it("gives nothing for anything else, and fetches only https", () => {
    expect(leavesOf({})).toEqual([]);
    expect(leavesOf(null)).toEqual([]);
    expect(safeManifest("https://l.org/m.json")).toBe("https://l.org/m.json");
    expect(safeManifest("http://l.org/m.json")).toBeNull();
    expect(safeManifest("javascript:alert(1)")).toBeNull();
    expect(safeManifest(null)).toBeNull();
  });
});
