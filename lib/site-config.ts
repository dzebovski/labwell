/** The real domain: the only address search engines may read. */
export const PUBLIC_ORIGIN = "https://labwell.com.ua";

/** The test address, closed to search engines. */
export const TEST_ORIGIN = "https://labwell.vercel.app";

/**
 * NEXT_PUBLIC_SITE_URL decides which of the two addresses this build is for. Not set: the test address, so a
 * forgotten variable leaves the site closed. Anything else is a mistake and stops the build.
 */
export function resolveSiteUrl(value: string | undefined): string {
  const origin = value?.trim().replace(/\/$/, "") || TEST_ORIGIN;
  if (origin !== PUBLIC_ORIGIN && origin !== TEST_ORIGIN) {
    throw new Error(`NEXT_PUBLIC_SITE_URL is "${value}". Use ${PUBLIC_ORIGIN} (open site) or ${TEST_ORIGIN} (closed test site).`);
  }
  return origin;
}

/** Public origin of the site, for canonical URLs, the sitemap and JSON-LD. Fixed at build time. */
export const SITE_URL = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
