import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  /**
   * The workbench is one page, /workload, with steps 01-06. The step names in the brief point into it,
   * and /r/<id> is a short link to a saved report. Temporary (307) so the routes can still change.
   */
  async redirects() {
    const workbench = ["/analyze", "/review", "/analysis", "/compare", "/report"].map((source) => ({
      source,
      destination: "/workload",
      permanent: false,
    }));
    return [...workbench, { source: "/r/:reportId", destination: "/report/:reportId", permanent: false }];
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

export default nextConfig;
