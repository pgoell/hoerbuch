import type { NextConfig } from "next";

const config: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  typescript: { ignoreBuildErrors: true },
  outputFileTracingExcludes: { "*": ["./src/**", "./tests/**", "./public/**", "./scripts/**"] },
};

export default config;
