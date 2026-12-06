import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  images: {
    localPatterns: [
      {
        pathname: "/api/uploads",
      },
      {
        pathname: "/ultron/**",
      },
    ],
  },
};

export default nextConfig;
