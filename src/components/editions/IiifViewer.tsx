"use client";
import { useEffect, useRef, useState } from "react";
import { leavesOf, thumbOf, type Leaf } from "../../lib/editions/iiif";

/** How many leaves on each side of the current one are fetched ahead, so turning a page is instant. */
const AHEAD = 6;

/** Shows a witness from the holding library's own IIIF manifest. Nothing is copied or re-hosted; the browser fetches from the library. */
export function IiifViewer({ manifest, leaves: given }: { manifest?: string; leaves?: Leaf[] }) {
  const el = useRef<HTMLDivElement>(null);
  const osd = useRef<import("openseadragon").Viewer | null>(null);
  const [leaves, setLeaves] = useState<Leaf[] | null>(given ?? null);
  const [at, setAt] = useState(0);
  const [failed, setFailed] = useState(false);
  /** The viewer library has loaded and the viewer exists. */
  const [ready, setReady] = useState(false);
  /** The current leaf's full image has not arrived yet; its thumbnail stands in. */
  const [loading, setLoading] = useState(true);
  const [leafFailed, setLeafFailed] = useState(false);
  /** Plain image URLs already fetched into the browser's cache. */
  const fetched = useRef(new Set<string>());

  useEffect(() => {
    if (given || !manifest) return;
    let live = true;
    fetch(manifest).then((r) => (r.ok ? r.json() : Promise.reject())).then((j) => { if (!live) return; const l = leavesOf(j); if (l.length) setLeaves(l); else setFailed(true); }).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [manifest, given]);

  useEffect(() => {
    if (!leaves || !el.current) return;
    let gone = false;
    import("openseadragon").then((m) => {
      if (gone || !el.current) return;
      const OSD = m.default;
      const v = OSD({ element: el.current, prefixUrl: "https://cdn.jsdelivr.net/npm/openseadragon@6.1.1/build/openseadragon/images/", showNavigator: false, gestureSettingsMouse: { clickToZoom: false }, crossOriginPolicy: "Anonymous", drawer: "canvas", immediateRender: true });
      v.addHandler("open", () => { setLoading(false); setLeafFailed(false); });
      v.addHandler("open-failed", () => { setLoading(false); setLeafFailed(true); });
      osd.current = v;
      setReady(true);
    });
    return () => { gone = true; osd.current?.destroy(); osd.current = null; setReady(false); };
  }, [leaves]);

  // Open the current leaf. Runs once the viewer is ready too, so the first leaf is shown on arrival.
  useEffect(() => {
    const l = leaves?.[at];
    if (!l || !ready || !osd.current) return;
    setLeafFailed(false);
    setLoading(!(l.image && fetched.current.has(l.image)));
    // IIIF image services send CORS headers; many libraries' plain JPEGs (e.g. OpenN) do not,
    // so those are loaded without a CORS request or the browser refuses them.
    osd.current.open((l.service ? `${l.service}/info.json` : { type: "image", url: l.image!, crossOriginPolicy: false, ajaxWithCredentials: false }) as never);
  }, [leaves, at, ready]);

  // Fetch the neighbouring leaves' plain images in the background, nearest first and one at a time,
  // so they don't compete with the leaf being shown. The viewer then finds them in the browser's cache.
  useEffect(() => {
    if (!leaves || !ready) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;
    const order: string[] = [];
    for (let d = 1; d <= AHEAD; d++) for (const i of [at + d, at - d]) {
      const u = leaves[i]?.image;
      if (u && !leaves[i].service && !fetched.current.has(u)) order.push(u);
    }
    const cur = leaves[at]?.image;
    let stop = false;
    let img: HTMLImageElement | null = null;
    const next = () => {
      const u = order.shift();
      if (stop || !u) return;
      img = new Image();
      img.onload = () => { fetched.current.add(u); next(); };
      img.onerror = () => next();
      img.src = u;
    };
    // Start once the current leaf has arrived (or straight away if it was already cached).
    if (cur && !fetched.current.has(cur) && loading) return;
    if (cur) fetched.current.add(cur);
    next();
    return () => { stop = true; if (img) { img.onload = null; img.onerror = null; } };
  }, [leaves, at, ready, loading]);

  if (failed) return <p>The library&rsquo;s viewer could not be loaded here. <a href={manifest ?? "#"} style={{ color: "var(--gold)" }}>Open the manifest</a>.</p>;
  if (!leaves) return <p>Loading images from the library…</p>;
  const go = (n: number) => setAt(Math.min(leaves.length - 1, Math.max(0, n)));
  const t = thumbOf(leaves[at]);
  return (
    <div className="ed-iiif" onKeyDown={(e) => { if (e.key === "ArrowRight") go(at + 1); if (e.key === "ArrowLeft") go(at - 1); }}>
      <div className="ed-iiif__frame">
        <div ref={el} className="ed-iiif__stage" role="img" aria-label={`Leaf ${leaves[at].label}`} />
        {loading && (
          <div className="ed-iiif__wait" aria-live="polite">
            {t && /* eslint-disable-next-line @next/next/no-img-element */ <img src={t} alt="" />}
            <span>Loading fol. {leaves[at].label} from the library…</span>
          </div>
        )}
        {leafFailed && !loading && <div className="ed-iiif__wait"><span>This leaf could not be loaded from the library.</span></div>}
      </div>
      <div className="ed-iiif__bar">
        <button type="button" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Previous leaf">‹</button>
        <span>fol. {leaves[at].label} · {at + 1} of {leaves.length}</span>
        <button type="button" onClick={() => go(at + 1)} disabled={at === leaves.length - 1} aria-label="Next leaf">›</button>
        <button type="button" onClick={() => osd.current?.setFullScreen(true)}>Full screen</button>
      </div>
      <ol className="ed-iiif__strip">
        {leaves.slice(0, 200).map((l, i) => {
          const th = thumbOf(l);
          return <li key={i}><button type="button" onClick={() => setAt(i)} aria-current={i === at} aria-label={`Leaf ${l.label}`}>{th ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={th} alt="" loading="lazy" /> : l.label}</button></li>;
        })}
      </ol>
    </div>
  );
}
