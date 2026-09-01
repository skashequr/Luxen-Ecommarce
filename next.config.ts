import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "cdn.luxen.com.bd" },
      { protocol: "https", hostname: "kazi-blubird.sfo2.cdn.digitaloceanspaces.com" },
    ],
    qualities: [50, 75, 90],
  },
  experimental: {
    turbopackFileSystemCacheForDev: true,
  },
};

export default nextConfig;
