import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // a stray lockfile exists higher up in the user folder; pin the root here
  outputFileTracingRoot: path.join(__dirname),
};

export default nextConfig;
