import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [{ source: "/home", destination: "/", permanent: false }];
  },
  // The corpus is read from files at build time; make sure they are shipped with the pages.
  outputFileTracingIncludes: { "/**": ["./content/corpus/**"] },
};

export default config;
