import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["169.254.181.71", "localhost"],
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60,
  },
  // Enable strict mode for better React error detection
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.aibizchamp.com" }],
        destination: "https://aibizchamp.com/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
