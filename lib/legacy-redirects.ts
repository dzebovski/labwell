/**
 * Every address that redirects (without locale), in one place:
 * - old per-product addresses → group pages and test menus (permanent; the anchor is the old slug);
 * - listings of the former product catalog and the former clinical directions → the new directions (temporary);
 * - hidden pages (`content/hidden.ts`) → their stand-ins (temporary);
 * - the other hosts of the site → the real domain, once it is open (permanent).
 * A target is always followed to a live page, so no redirect leads to another redirect.
 */
import { brands } from "../content/brands.ts";
import { hiddenPages, isHiddenPath } from "../content/hidden.ts";
import { clinicalPages } from "../content/index.ts";
import { PUBLIC_ORIGIN, TEST_ORIGIN } from "./site-config.ts";

const groupMembers: Readonly<Record<string, readonly string[]>> = {
  satlars: ["satlars-t8", "satlars-tca", "satlars-mini-t8"],
  "molecision-mp": ["molecision-mp-32", "molecision-mp-96"],
  "id-card-equipment": ["ih-reader-24"],
  "immunohematology-reagents": ["gel-testing", "tube-testing", "ih-systems-reagents"],
  "culture-media": ["chromogenic-culture-media", "blood-agar-media"],
  "bio-rad-software": ["unityweb", "unity-real-time", "unity-next-peer-qc", "bricare", "ih-com"],
};

/** Old address → the page that replaced it, before hidden pages are taken into account. */
const replacedPages: Readonly<Record<string, string>> = {
  ...Object.fromEntries(
    Object.entries(groupMembers).flatMap(([group, slugs]) =>
      slugs.map((slug) => [`/products/${slug}`, `/products/${group}#${slug}`]),
    ),
  ),
  "/products/maglumi-clia-test-menu-278-parameters": "/test-menus/snibe-clia-test-menu",
  "/products/biochemistry-test-menu": "/test-menus/snibe-biochemistry-test-menu",
  "/clinical-directions/blood-banks/gel-tube-testing": "/products/immunohematology-reagents",
  "/clinical-directions/cardiology/cardiac-advance-qc": "/clinical-directions/cardiology",
};

const directionsRoot = "/clinical-directions";

/** Former clinical directions; one with a live page of its own is a direction again and does not redirect. */
const formerDirections: Readonly<Record<string, string>> = {
  "diabetes-and-metabolism": `${directionsRoot}/diabetes`,
  "thyroid-function": `${directionsRoot}/immunoassay`,
  oncology: `${directionsRoot}/immunoassay`,
  "infectious-diseases": `${directionsRoot}/immunoassay`,
  "autoimmune-diseases": directionsRoot,
  cardiology: `${directionsRoot}/immunoassay`,
  "blood-banks": `${directionsRoot}/immunohematology`,
};

function hasLiveClinicalPage(direction: string) {
  return clinicalPages.some(
    (page) => page.clinical.direction === direction && !isHiddenPath(`${directionsRoot}/${direction}/${page.slug}`),
  );
}

/** Listings that no longer exist → the nearest direction, or the page of the brand. */
export const retiredListings: Readonly<Record<string, string>> = {
  "/products": directionsRoot,
  "/products/equipment": directionsRoot,
  "/products/equipment/clia": `${directionsRoot}/immunoassay`,
  "/products/equipment/biochemistry": `${directionsRoot}/biochemistry`,
  "/products/equipment/hemostasis": directionsRoot,
  "/products/equipment/molecular": directionsRoot,
  "/products/equipment/automation": directionsRoot,
  "/products/equipment/hba1c": `${directionsRoot}/diabetes`,
  "/products/equipment/blood-group": `${directionsRoot}/immunohematology`,
  "/products/equipment/autoimmune-infectious": directionsRoot,
  "/products/reagents": directionsRoot,
  "/products/qc-software": `${directionsRoot}/quality-control`,
  "/products/qc-software/qc": `${directionsRoot}/quality-control`,
  "/products/qc-software/software": `${directionsRoot}/quality-control`,
  "/clinical-directions/diabetes-and-metabolism/hba1c-analyzers": `${directionsRoot}/diabetes`,
  ...Object.fromEntries(brands.map(({ id }) => [`/brands/${id}/products`, `/brands/${id}`])),
  ...Object.fromEntries(
    Object.entries(formerDirections)
      .filter(([id]) => !hasLiveClinicalPage(id))
      .map(([id, target]) => [`${directionsRoot}/${id}`, target]),
  ),
};

/** The live address behind `target`: hidden pages and retired listings are replaced by where they lead. */
function follow(target: string): string {
  const [path, hash] = target.split("#");
  const hidden = Object.hasOwn(hiddenPages, path) ? hiddenPages[path] : undefined;
  const next = hidden?.to ?? (Object.hasOwn(retiredListings, path) ? retiredListings[path] : undefined);
  if (next === undefined) return target;
  return follow((hash && hidden?.anchors?.[hash]) || next);
}

export type RedirectEntry = { from: string; to: string; permanent: boolean };

/** Every redirect of the site. Only a move to the page that really replaced the address is permanent. */
export const redirects: readonly RedirectEntry[] = [
  ...Object.entries(replacedPages).map(([from, target]) => {
    const to = follow(target);
    return { from, to, permanent: to === target };
  }),
  ...Object.entries(retiredListings).map(([from, target]) => ({ from, to: follow(target), permanent: false })),
  ...Object.keys(hiddenPages).map((from) => ({ from, to: follow(from), permanent: false })),
];

const redirectTargets: ReadonlyMap<string, string> = new Map(redirects.map(({ from, to }) => [from, to]));

/** Redirect rules for `next.config.ts`: one per address, for both locales. */
export function redirectRules() {
  return redirects.map(({ from, to, permanent }) => ({
    source: `/:locale(uk|en)${from}`,
    destination: `/:locale${to}`,
    permanent,
  }));
}

/**
 * Once the real domain is open, the test address and www lead to the same path on it, permanently.
 * Two things stay on the old host for a tab that was open during the switch: files under /_next (Next never
 * redirects them) and the contact form, whose request (header `next-action`) a browser does not follow to another host.
 */
export function hostRedirectRules(siteUrl: string) {
  if (siteUrl !== PUBLIC_ORIGIN) return [];
  return [new URL(TEST_ORIGIN).host, `www.${new URL(PUBLIC_ORIGIN).host}`].map((host) => ({
    source: "/:path*",
    has: [{ type: "host" as const, value: host }],
    missing: [{ type: "header" as const, key: "next-action" }],
    destination: `${PUBLIC_ORIGIN}/:path*`,
    permanent: true,
  }));
}

/** Addresses that menus, listings and the sitemap must not link to: they redirect, or their page is not ready. */
export function isRedirectedPath(path: string): boolean {
  return redirectTargets.has(path) || isHiddenPath(path);
}
