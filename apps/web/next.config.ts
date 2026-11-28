import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: path.resolve(process.cwd(), "../.."),
  transpilePackages: [
    "@varsha/rwh-engine",
    "@varsha/data-contracts",
    "@varsha/design-system",
    "@varsha/three-kit",
    "@varsha/map-kit",
    "@varsha/i18n",
  ],
};

export default nextConfig;
