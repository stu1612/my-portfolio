import type { NextConfig } from "next";
import { withContentCollections } from "@content-collections/next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // The CV is public from the About and Contact pages, but kept out of
  // search results (it can hold personal details). Headers apply before
  // public/ files are served.
  async headers() {
    return [
      {
        source: "/cv/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withContentCollections(nextConfig);
