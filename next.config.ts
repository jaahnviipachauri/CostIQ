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
  /**
   * Basic protections on every page and API reply: browsers must not guess file types, other sites may not
   * frame COSTIQ, cross-site links get only the origin, and the page asks for no camera, microphone or location.
   */
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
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

export default nextConfig;
