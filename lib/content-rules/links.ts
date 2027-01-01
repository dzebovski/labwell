/** Every link must lead to a public page and to a section that the page really has. */
import type { ContentFile, Finding, Site } from "./types.ts";
import { isRecord, quote, stringsOf, visibleTexts } from "./walk.ts";

/** Pages that always end with the contact form. */
const withContactForm = new Set(["home", "contacts", "direction", "brand"]);

function shown(block: unknown): Record<string, unknown> | undefined {
  return isRecord(block) && block.show === true ? block : undefined;
}

function idsIn(list: unknown, key: string, prefix = ""): string[] {
  if (!Array.isArray(list)) return [];
  return list.flatMap((item) => (isRecord(item) && typeof item[key] === "string" ? [prefix + item[key]] : []));
}

/** Sections of a page that can be linked: the ids its components render (components/product-page, static-page). */
export function sectionsOf(files: readonly ContentFile[]): Set<string> {
  const sections = new Set<string>();
  for (const { kind, data } of files) {
    if (withContactForm.has(kind)) sections.add("contact");
    if (!isRecord(data)) continue;
    if (shown(data.T12_contact)) sections.add("contact");
    if (shown(data.T4_specs)) sections.add("specs");
    if (shown(data.T6_items)) sections.add("items");
    if (shown(data.G2_compare) || shown(data.C2_compare)) sections.add("compare");
    if (shown(data.G2_sections)) sections.add("lines");
    if (shown(data.C2_cards)) sections.add("models");
    const groupItems = shown(data.G3_items);
    if (groupItems) ["items", ...idsIn(groupItems.items, "anchor")].forEach((id) => sections.add(id));
    if (kind === "tests") idsIn(data.groups, "id", "group-").forEach((id) => sections.add(id));
    if (kind === "services") idsIn(data.services, "id").forEach((id) => sections.add(id));
    if (kind === "privacy") idsIn(data.sections, "id").forEach((id) => sections.add(id));
    if (kind === "clinical") ["tests", "equipment", "qc"].filter((id) => shown(data[id])).forEach((id) => sections.add(id));
  }
  return sections;
}

type Problem = { message: string; fix: string };

export function checkHref(href: string, page: string | undefined, site: Site, sections: (path: string) => ReadonlySet<string>): Problem | undefined {
  const scheme = /^([a-z][a-z\d+.-]*):/i.exec(href)?.[1].toLowerCase();
  if (scheme || href.startsWith("//")) {
    if (scheme !== "mailto" && scheme !== "tel" && !/^https:\/\/[^\s/]+\.[^\s/]+/.test(href)) {
      return { message: `the link ${quote(href)} is not allowed`, fix: "Use a full https:// address, mailto: or tel:." };
    }
    return undefined;
  }

  const [address, section] = href.split("#");
  const path = address.split("?")[0] || page;
  if (!href.startsWith("/") && !href.startsWith("#")) {
    return { message: `${quote(href)} is not an address`, fix: "Start it with / (a page), # (a section) or https:// (another site)." };
  }
  // A section link in a block shared by several pages: each page decides.
  if (path === undefined) return undefined;
  if (/^\/(uk|en)(\/|$)/.test(path)) {
    return { message: `the link ${quote(href)} names the language`, fix: "Remove /uk or /en: the site adds the language itself." };
  }
  const isOwnPage = path === page;
  if (!isOwnPage && !site.publicPaths.has(path)) {
    if (/\.[a-z\d]+$/i.test(path)) {
      return site.hasPublicFile(path) ? undefined : { message: `there is no file ${quote(path)}`, fix: `Put the file at public${path}, or correct the address.` };
    }
    const target = site.redirects.get(path);
    if (target) {
      return { message: `the link leads to ${quote(path)}, which is hidden or retired`, fix: `Link to ${target}, where visitors are sent now, or to another public page.` };
    }
    return { message: `the link leads to ${quote(path)}, and there is no such page`, fix: "Use the address of an existing page: the folder names in content/products, groups and test-menus." };
  }
  if (section === undefined) return undefined;
  const known = sections(path);
  if (known.has(section)) return undefined;
  return {
    message: `the link leads to section "#${section}", and ${isOwnPage ? "this page" : path} has no such section`,
    fix: known.size ? `Use one of: ${[...known].map((id) => `#${id}`).join(", ")}.` : "Remove the # part.",
  };
}

export function checkLinks(site: Site): Finding[] {
  const filesByPath = Map.groupBy(
    site.files.filter((file) => file.path !== undefined && file.kind !== "entry"),
    (file) => file.path as string,
  );
  const sections = (path: string) => sectionsOf(filesByPath.get(path) ?? []);

  const findings: Finding[] = [];
  for (const file of site.files) {
    const links = stringsOf(file)
      .filter(({ key }) => key === "href")
      .map(({ field, value }) => ({ field, href: value }));
    // Links inside a text: [label](/privacy).
    for (const { field, value } of visibleTexts(file)) {
      for (const match of value.matchAll(/\[[^\]]+\]\(([^)]*)\)/gu)) links.push({ field, href: match[1] });
    }
    for (const { field, href } of links) {
      const problem = checkHref(href, file.path, site, sections);
      if (problem) findings.push({ rule: "link", level: "error", file: file.file, field, value: href, ...problem });
    }
  }
  return findings;
}

/** Redirects of retired and hidden pages must end on a public page. */
export function checkRedirects(site: Site): Finding[] {
  const filesByPath = Map.groupBy(site.files, (file) => file.path);
  return [...site.redirects].flatMap(([from, to]): Finding[] => {
    const problem = checkHref(to, undefined, site, (path) => sectionsOf(filesByPath.get(path) ?? []));
    if (!problem) return [];
    return [{ rule: "link", level: "error", file: "content/hidden.ts or lib/legacy-redirects.ts", field: from, value: to, ...problem }];
  });
}
