import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "d1o6h00a1h5k7q.cloudfront.net",
      },
    ],
  },
};

export default nextConfig;