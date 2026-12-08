/** Reading a IIIF Presentation manifest (v2 or v3) into a list of leaves the viewer can show. Pure, so it can be tested. */
export interface Leaf { label: string; /** IIIF Image API service base, if the library has one. */ service: string | null; /** A plain image URL, used when there is no service. */ image: string | null; thumb: string | null }

type J = Record<string, unknown>;
const arr = (v: unknown): J[] => (Array.isArray(v) ? (v as J[]) : v && typeof v === "object" ? [v as J] : []);
const str = (v: unknown): string => {
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return str(v[0]);
  if (v && typeof v === "object") { const o = v as J; if ("@value" in o) return str(o["@value"]); const first = Object.values(o)[0]; return str(first); }
  return "";
};
const base = (id: string) => id.replace(/\/(?:info\.json|full\/.*)$/, "").replace(/\/$/, "");

export function leavesOf(manifest: unknown): Leaf[] {
  const m = (manifest ?? {}) as J;
  const out: Leaf[] = [];
  // v3: items[] canvases → annotation pages → annotations → body
  if (Array.isArray(m.items)) {
    for (const c of arr(m.items)) {
      const body = arr(c.items).flatMap((p) => arr(p.items)).map((a) => (arr(a.body)[0] ?? {}) as J)[0];
      if (!body) continue;
      const svc = arr(body.service)[0];
      const service = svc ? base(str(svc.id ?? svc["@id"])) : null;
      out.push({ label: str(c.label) || String(out.length + 1), service, image: service ? null : str(body.id), thumb: str(arr(c.thumbnail)[0]?.id) || null });
    }
    return out;
  }
  // v2: sequences[0].canvases[] → images[] → resource
  for (const c of arr(arr(m.sequences)[0]?.canvases)) {
    const res = (arr(c.images)[0]?.resource ?? {}) as J;
    const svc = arr(res.service)[0];
    const service = svc ? base(str(svc["@id"] ?? svc.id)) : null;
    out.push({ label: str(c.label) || String(out.length + 1), service, image: service ? null : str(res["@id"]), thumb: str(c.thumbnail && ((c.thumbnail as J)["@id"] ?? c.thumbnail)) || null });
  }
  return out;
}

/** A thumbnail address for a leaf: the library's own, else a small size from its image service. */
export const thumbOf = (l: Leaf) => l.thumb ?? (l.service ? `${l.service}/full/120,/0/default.jpg` : l.image);

/** Only https manifests are fetched, and only from the address the catalogue records. */
export const safeManifest = (u: string | null | undefined): string | null => { try { const x = new URL(u ?? ""); return x.protocol === "https:" ? x.href : null; } catch { return null; } };
