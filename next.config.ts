import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  // The corpus is read from files at build time; make sure they are shipped with the pages.
  outputFileTracingIncludes: { "/**": ["./content/corpus/**"] },
};

export default config;
