import type { NextConfig } from "next";

import { hostRedirectRules, redirectRules } from "./lib/legacy-redirects.ts";
import { PUBLIC_ORIGIN, SITE_URL, TEST_ORIGIN } from "./lib/site-config.ts";

const isDevelopment = process.env.NODE_ENV === "development";
const isOpenSite = SITE_URL === PUBLIC_ORIGIN;

// Vercel's system variables; absent in local builds and in CI.
const { VERCEL, VERCEL_ENV, VERCEL_PROJECT_PRODUCTION_URL: productionHost } = process.env;
const isPreview = VERCEL_ENV === "preview";

/** Stops a production build whose NEXT_PUBLIC_SITE_URL does not fit the domains connected to the Vercel project. */
function checkProductionDomain() {
  if (VERCEL_ENV !== "production" || !productionHost) return;
  // Vercel names the shortest custom domain here, and a vercel.app address only when there is none.
  const hasDomain = !productionHost.endsWith(".vercel.app");
  if (isOpenSite && (!hasDomain || productionHost.startsWith("www."))) {
    throw new Error(
      `NEXT_PUBLIC_SITE_URL is ${PUBLIC_ORIGIN}, but this domain is not connected to the Vercel project (found ${productionHost}). ` +
        "Every visitor would be redirected to an address that does not answer. Connect the domain first.",
    );
  }
  if (hasDomain && !process.env.NEXT_PUBLIC_SITE_URL) {
    throw new Error(
      `${productionHost} is connected, but NEXT_PUBLIC_SITE_URL is not set, so the site would stay closed to search engines. ` +
        `Set it for Production to ${PUBLIC_ORIGIN} to open the site, or to ${TEST_ORIGIN} to keep it closed on purpose.`,
    );
  }
}
checkProductionDomain();

/** Sources for the Vercel toolbar: https://vercel.com/docs/vercel-toolbar/managing-toolbar. Previews only. */
const toolbar = (...sources: string[]) => (isPreview ? ["https://vercel.live", ...sources] : []);

/**
 * Scripts keep 'unsafe-inline': Next writes React data into inline scripts that differ on every page. A nonce would
 * make every page dynamic, one header cannot hold the hashes of all pages, and `experimental.sri` covers only files.
 */
const contentSecurityPolicy = [
  ["default-src", "'self'"],
  ["script-src", "'self'", "'unsafe-inline'", ...(isDevelopment ? ["'unsafe-eval'"] : []), ...toolbar()],
  ["script-src-attr", "'none'"],
  ["style-src", "'self'", "'unsafe-inline'", ...toolbar()],
  ["img-src", "'self'", "data:", ...toolbar("https://vercel.com", "blob:")],
  ["font-src", "'self'", ...toolbar("https://assets.vercel.com")],
  ["connect-src", "'self'", ...toolbar("wss://ws-us3.pusher.com")],
  ["frame-src", "'self'", ...toolbar()],
  ["object-src", "'none'"],
  ["base-uri", "'none'"],
  ["form-action", "'self'"],
  ["frame-ancestors", "'none'"],
  // Safari would also upgrade http://localhost of a local `next start`.
  ...(VERCEL ? [["upgrade-insecure-requests"]] : []),
]
  .map((directive) => directive.join(" "))
  .join("; ");

const nextConfig: NextConfig = {
  // `*.dev.tsx` routes (the design samples, /design) exist only in `next dev`.
  pageExtensions: isDevelopment ? ["dev.tsx", "tsx", "ts"] : ["tsx", "ts"],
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
      ...hostRedirectRules(SITE_URL),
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
    const noindex = { source: "/(.*)", headers: [{ key: "X-Robots-Tag", value: "noindex" }] };
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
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
      ...(isPreview ? [noindex] : []),
      // An open build also answers on the addresses Vercel generates for the deployment: only the real domain is indexed.
      ...(isOpenSite && !isPreview ? [{ ...noindex, missing: [{ type: "host" as const, value: new URL(PUBLIC_ORIGIN).host }] }] : []),
    ];
  },
};

export default nextConfig;
