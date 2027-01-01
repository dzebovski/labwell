import type { NextConfig } from "next";

import { redirectRules } from "./lib/legacy-redirects.ts";

const isDevelopment = process.env.NODE_ENV === "development";

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const nextConfig: NextConfig = {
  // The 404 page is rendered on request, and the layout reads these files for the menu and the footer.
  outputFileTracingIncludes: {
    "/\\[locale\\]/\\[\\.\\.\\.rest\\]": ["./content/**/*.json", "./public/products/*/main.webp"],
  },
  async redirects() {
    // Category addresses of the first version of the site; the listings after it are in redirectRules().
    const categories = [
      { pattern: "reagents-tests|consumables-accessories", target: "/clinical-directions" },
      { pattern: "quality-control|software", target: "/clinical-directions/quality-control" },
    ];
    return [
      ...categories.flatMap(({ pattern, target }) =>
        ["", "/:area"].map((area) => ({
          source: `/:locale(uk|en)/products/:legacy(${pattern})${area}`,
          destination: `/:locale${target}`,
          permanent: false,
        })),
      ),
      // Replaced, retired and hidden pages.
      ...redirectRules(),
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy-Report-Only",
            value: contentSecurityPolicy,
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
