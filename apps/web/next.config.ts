import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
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
