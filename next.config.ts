import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // 85 for the full-width photo headers and bands, 75 (the default) everywhere else.
    qualities: [75, 85],
    // Uploads from the admin area live in Supabase storage.
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
  // The blog used to live at /posts.
  async redirects() {
    return [
      { source: "/posts", destination: "/blog", permanent: true },
      { source: "/posts/:slug", destination: "/blog/:slug", permanent: true },
      // Technical docs became the Learn section; refunds and cookies folded into privacy.
      { source: "/documentation", destination: "/learn", permanent: true },
      { source: "/refund", destination: "/privacy", permanent: true },
      { source: "/cookie", destination: "/privacy", permanent: true },
    ];
  },
  eslint: {
    // This allows production builds to successfully complete even if
    // your project has ESLint errors (like the unescaped entities).
    ignoreDuringBuilds: false,
  },
  typescript: {
    // This allows production builds to successfully complete even if
    // your project has TypeScript errors (like unused variables).
    ignoreBuildErrors: false,
  },
};

export default nextConfig;