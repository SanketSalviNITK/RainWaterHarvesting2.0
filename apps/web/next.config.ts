import path from "node:path";
import type { NextConfig } from "next";

const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").trim();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  trailingSlash: true,
  basePath: basePath || undefined,
  assetPrefix: basePath ? `${basePath}/` : undefined,
  images: {
    unoptimized: true,
  },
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
