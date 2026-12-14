import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["169.254.181.71", "localhost"],
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: process.env.NODE_ENV === "production" ? 60 : 0,
    localPatterns: [
      {
        pathname: "/images/**",
      },
    ],
  },
  // Enable strict mode for better React error detection
  reactStrictMode: true,
  // Note: Configure www <-> apex canonical redirect in Vercel Dashboard -> Settings -> Domains
  // so it never conflicts with Next.js redirects() and cause ERR_TOO_MANY_REDIRECTS.
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
        ],
      },
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value:
              process.env.NODE_ENV === "production"
                ? "public, max-age=31536000, immutable"
                : "no-store, must-revalidate",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
