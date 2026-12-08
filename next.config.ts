import type { NextConfig } from "next";

/** Keys used before the standard layout, and where they live now. */
const LEGACY: [string, string, string][] = [
  ["pratyabhijnahrdaya", "opening", "front/opening"],
  ["abhinavabharati", "introduction", "front/introduction"],
  ["maharthamanjari", "opening", "front/opening"],
  ["maharthamanjari", "closing", "back/closing"],
  ["spandanirnaya", "opening", "front/opening"],
  ["spandanirnaya", "epilogue", "back/epilogue"],
];

const config: NextConfig = {
  reactStrictMode: true,
  /** Editions is its own subdomain (set EDITIONS_HOST, for example editions.visarga.online); its pages live under /editions. */
  async rewrites() {
    const host = process.env.EDITIONS_HOST;
    if (!host) return [];
    return { beforeFiles: [
      { source: "/", has: [{ type: "host", value: host }], destination: "/editions" },
      { source: "/search", has: [{ type: "host", value: host }], destination: "/editions/search" },
      { source: "/witness/:id", has: [{ type: "host", value: host }], destination: "/editions/witness/:id" },
    ] };
  },
  async redirects() {
    return [
      { source: "/home", destination: "/", permanent: false },
      ...LEGACY.map(([slug, from, to]) => ({ source: `/t/${slug}/${from}`, destination: `/t/${slug}/${to}`, permanent: true })),
      ...LEGACY.map(([slug, from, to]) => ({ source: `/api/v1/texts/${slug}/segments/${from}`, destination: `/api/v1/texts/${slug}/segments/${to}`, permanent: true })),
      // The markdown of a segment used to sit under the segment; it now has its own path.
      { source: "/api/v1/texts/:slug/segments/:key/markdown", destination: "/api/v1/texts/:slug/markdown/:key", permanent: true },
    ];
  },
  // The corpus and the texts are read from files; make sure they are shipped with the pages.
  outputFileTracingIncludes: { "/**": ["./content/corpus/**", "./content/generated/**", "./content/study/**"] },
};

export default config;
