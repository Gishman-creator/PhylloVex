import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  // The dashboards wait for sign-in before they show, so the "instant page" warning does not apply to them.
  experimental: { instantInsights: { validationLevel: "manual-warning" } },
  // The backend stays private: visitors only see this website, which passes "/api" on.
  rewrites: async () => [{ source: "/api/:path*", destination: `${process.env.BACKEND_URL ?? "http://localhost:4100"}/api/:path*` }],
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
