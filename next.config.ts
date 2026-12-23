import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/real-room",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;