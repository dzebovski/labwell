/** Reads `content/` and the registries for the rules; a file that breaks its schema is reported and left out. */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import type { z } from "zod";

import { brands } from "../../content/brands.ts";
import { company } from "../../content/company.ts";
import { directions } from "../../content/taxonomy.ts";
import { allPages, categories, type ContentPage } from "../catalog.ts";
import { clinicalSchema } from "../clinical-content.ts";
import { redirects } from "../legacy-redirects.ts";
import { listPublicPaths } from "../metadata-routes.ts";
import { directionSchema, homeSchema } from "../site-content/schema-directions.ts";
import { groupSchema, overviewSchema, testMenuSchema, testsSchema } from "../site-content/schema-pages.ts";
import { aboutPageSchema, contactsPageSchema, privacyPageSchema, servicesPageSchema } from "../site-content/schema-static-pages.ts";
import { productSchema, sharedSchema } from "../site-content/schema.ts";
import { checkSchema } from "./schema.ts";
import type { ContentFile, FileKind, Finding, Locale, Site } from "./types.ts";

const locales: readonly Locale[] = ["uk", "en"];

/** Folders with one sub-folder per page. */
const pageFolders: readonly { folder: string; kind: FileKind; schema: z.ZodType; pathOf: (slug: string) => string }[] = [
  { folder: "products", kind: "product", schema: productSchema, pathOf: (slug) => `/products/${slug}` },
  { folder: "groups", kind: "group", schema: groupSchema, pathOf: (slug) => `/products/${slug}` },
  { folder: "overviews", kind: "overview", schema: overviewSchema, pathOf: (slug) => `/products/${slug}` },
  { folder: "test-menus", kind: "test-menu", schema: testMenuSchema, pathOf: (slug) => `/test-menus/${slug}` },
  { folder: "directions", kind: "direction", schema: directionSchema, pathOf: (slug) => `/clinical-directions/${slug}` },
  { folder: "brand-pages", kind: "brand", schema: directionSchema, pathOf: (slug) => `/brands/${slug}` },
  {
    folder: "clinical-pages",
    kind: "clinical",
    schema: clinicalSchema,
    pathOf: (slug) => allPages.find((page) => page.kind === "clinical" && page.slug === slug)?.path ?? `/clinical-directions/${slug}`,
  },
];

const singlePages: readonly { folder: string; kind: FileKind; schema: z.ZodType; path?: string }[] = [
  { folder: "content/home", kind: "home", schema: homeSchema, path: "/" },
  { folder: "content/pages/about", kind: "about", schema: aboutPageSchema, path: "/about" },
  { folder: "content/pages/services", kind: "services", schema: servicesPageSchema, path: "/services" },
  { folder: "content/pages/contacts", kind: "contacts", schema: contactsPageSchema, path: "/contacts" },
  { folder: "content/pages/privacy", kind: "privacy", schema: privacyPageSchema, path: "/privacy" },
  { folder: "content/shared", kind: "shared", schema: sharedSchema },
];

const entryFolders: Readonly<Record<ContentPage["kind"], string>> = { product: "products", clinical: "clinical", brand: "brand-pages" };

function entryFile(page: ContentPage): string {
  const name = page.kind === "brand" ? [page.brand.id, page.slug].filter(Boolean).join("-") : page.slug;
  return `content/${entryFolders[page.kind]}/${name}.ts`;
}

/** @param root the repository; `lib/site-content/load.ts` reads the same `content/` from the working directory. */
export function readSite(root: string): { site: Site; findings: Finding[] } {
  const publicPaths = new Set(listPublicPaths());
  const files: ContentFile[] = [];
  const findings: Finding[] = [];
  const isHidden = (address: string | undefined) => address !== undefined && !publicPaths.has(address);

  const read = (file: string, kind: FileKind, schema: z.ZodType | undefined, locale?: Locale, address?: string) => {
    const report = (field: string, message: string, fix: string) =>
      findings.push({ rule: "schema", level: "error", file, field, message, fix });
    let data: unknown;
    try {
      data = JSON.parse(readFileSync(path.join(root, file), "utf8"));
    } catch (error) {
      const missing = (error as NodeJS.ErrnoException).code === "ENOENT";
      if (missing) report("", "the file is missing", "Create it: every page needs uk.json and en.json.");
      else report("", `the file is not valid JSON: ${(error as Error).message}`, "Look for a missing comma, quote or bracket near that place.");
      return;
    }
    const problems = schema ? checkSchema(file, data, schema) : [];
    findings.push(...problems);
    if (problems.length) return;

    const { slug, url } = data as { slug?: unknown; url?: unknown };
    const folder = file.split("/").at(-2);
    if (typeof slug === "string" && slug !== folder) {
      findings.push({ rule: "identity", level: "error", file, field: "slug", message: `"${slug}" differs from the folder "${folder}"`, fix: "Write the name of the folder." });
    }
    if (typeof url === "string" && url !== address) {
      findings.push({ rule: "identity", level: "error", file, field: "url", message: `"${url}" is not the address of this page`, fix: `Write ${address}.` });
    }
    files.push({ file, kind, locale, path: address, hidden: isHidden(address), data });
  };

  for (const { folder, kind, schema, pathOf } of pageFolders) {
    const directory = path.join(root, "content", folder);
    const slugs = existsSync(directory) ? readdirSync(directory, { withFileTypes: true }).filter((entry) => entry.isDirectory()) : [];
    for (const { name } of slugs) {
      for (const locale of locales) read(`content/${folder}/${name}/${locale}.json`, kind, schema, locale, pathOf(name));
      if (kind === "test-menu") read(`content/${folder}/${name}/tests.json`, "tests", testsSchema, undefined, pathOf(name));
    }
  }
  for (const { folder, kind, schema, path: address } of singlePages) {
    for (const locale of locales) read(`${folder}/${locale}.json`, kind, schema, locale, address);
  }
  for (const locale of locales) read(`i18n/dictionaries/${locale}.json`, "dictionary", undefined, locale);

  for (const page of allPages) {
    files.push({ file: entryFile(page), kind: "entry", path: page.path, hidden: isHidden(page.path), data: page });
  }
  const live = new Set(categories.map(({ group }) => group.id));
  files.push(
    { file: "content/taxonomy.ts", kind: "registry", hidden: false, data: directions.filter(({ id }) => live.has(id)) },
    { file: "content/company.ts", kind: "registry", hidden: false, data: company },
  );

  return {
    site: {
      files,
      publicPaths,
      redirects: new Map(redirects.map(({ from, to }) => [from, to])),
      brandNames: brands.map(({ name }) => name),
      hasPublicFile: (file) => {
        const stats = statSync(path.join(root, "public", file), { throwIfNoEntry: false });
        return stats !== undefined && stats.isFile() && stats.size > 0;
      },
    },
    findings,
  };
}
