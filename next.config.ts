import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Uploads from the admin area live in Supabase storage.
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
  // The blog used to live at /posts.
  async redirects() {
    return [
      { source: "/posts", destination: "/blog", permanent: true },
      { source: "/posts/:slug", destination: "/blog/:slug", permanent: true },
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