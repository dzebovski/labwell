/** A small site for the tests of the rules. */
import type { ContentFile, FileKind, Finding, Locale, Site } from "./types.ts";

export function page(slug: string, locale: Locale, data: Record<string, unknown> = {}, more: Partial<ContentFile> = {}): ContentFile {
  return {
    file: `content/products/${slug}/${locale}.json`,
    kind: "product" satisfies FileKind,
    locale,
    path: `/products/${slug}`,
    hidden: false,
    data: {
      slug,
      brand: "Snibe",
      seo: {
        title: `${slug} ${locale} — analyzer | LabWell`,
        description: `${slug} ${locale}: ${"a description of the page for search results ".repeat(3)}`.slice(0, 130),
      },
      T1_breadcrumbs: ["Home", slug],
      T2_hero: { h1: slug, image: { alt: "The analyzer, front view" } },
      T12_contact: { show: true, h2: "Contact" },
      ...data,
    },
    ...more,
  };
}

export function entry(slug: string, more: Partial<ContentFile> = {}): ContentFile {
  return {
    file: `content/products/${slug}.ts`,
    kind: "entry",
    path: `/products/${slug}`,
    hidden: false,
    data: { kind: "product", slug, path: `/products/${slug}`, brand: { id: "snibe", name: "Snibe" }, navLabel: { uk: slug, en: slug } },
    ...more,
  };
}

export function site(files: readonly ContentFile[], more: Partial<Site> = {}): Site {
  return {
    files,
    publicPaths: new Set(["/", "/contacts", ...files.flatMap((file) => (file.path && !file.hidden ? [file.path] : []))]),
    redirects: new Map(),
    brandNames: ["Bio-Rad", "Snibe"],
    hasPublicFile: () => true,
    ...more,
  };
}

/** `rule field` of each finding: what the tests compare. */
export const places = (findings: readonly Finding[]) => findings.map(({ rule, field }) => `${rule} ${field}`);
