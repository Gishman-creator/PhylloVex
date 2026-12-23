import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  // Old addresses from before officers became reviewers and areas became countries.
  redirects: async () => [
    { source: "/officer/:path*", destination: "/reviewer/:path*", permanent: false },
    { source: "/admin/areas", destination: "/admin/countries", permanent: false },
  ],
  images: { loader: "custom", loaderFile: "./src/lib/image-loader.ts", deviceSizes: [640, 1600, 2400], imageSizes: [] },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
