import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
    qualities: [70, 75],
  },
  async redirects() {
    // Old URLs from a previous site structure still earn impressions in
    // Search Console but 404 today. Send them permanently to the closest
    // live page so their ranking signals consolidate instead of dying.
    return [
      { source: "/occasions", destination: "/", permanent: true },
      { source: "/occasions/birthday", destination: "/", permanent: true },
      { source: "/occasions/anniversary", destination: "/", permanent: true },
      { source: "/create", destination: "/studio", permanent: true },
      {
        source: "/blog/long-distance-birthday-surprises",
        destination: "/blog/long-distance-birthday-surprise-ideas",
        permanent: true,
      },
      {
        source: "/blog/long-distance-anniversary-ideas",
        destination: "/blog/romantic-birthday-surprise-ideas-for-partner",
        permanent: true,
      },
      {
        source: "/blog/how-to-make-someone-feel-special-online",
        destination:
          "/blog/make-someone-feel-special-birthday-from-miles-away",
        permanent: true,
      },
      {
        // Title-derived variant of the article slug; observed 404ing.
        source:
          "/blog/how-to-make-someone-feel-special-on-birthday-from-afar",
        destination:
          "/blog/make-someone-feel-special-birthday-from-miles-away",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/p/:slug*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      },
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), geolocation=()",
          },
        ],
      },
    ];
  },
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
