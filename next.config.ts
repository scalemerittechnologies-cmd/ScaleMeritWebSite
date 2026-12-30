import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const config: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  // Images are already sized. Cloudflare serves them as plain static files.
  images: { unoptimized: true },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "scalemerit.in" }],
        destination: "https://www.scalemerit.in/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    const headers = {
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
      "Content-Security-Policy":
        "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'",
      "Strict-Transport-Security": "max-age=31536000",
    };
    return [
      {
        source: "/:path*",
        headers: Object.entries(headers).map(([key, value]) => ({
          key,
          value,
        })),
      },
    ];
  },
};
export default config;
// Gives "npm run dev" a local copy of the D1 database.
initOpenNextCloudflareForDev();
