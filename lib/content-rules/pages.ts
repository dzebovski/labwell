/** Rules about a page as a whole: search texts, name, brand, photos, contacts, its place in the registry. */
import type { ContentFile, Finding, Locale, Site } from "./types.ts";
import { isRecord, quote, visibleTexts } from "./walk.ts";

/** What search results show without cutting. The title includes "| LabWell". */
export const seoLimits = { title: { min: 15, max: 60 }, description: { min: 110, max: 160 } } as const;

/** Kinds of files that are the text of one page. */
const pageKinds = new Set(["product", "group", "overview", "test-menu", "clinical", "direction", "brand", "home", "about", "services", "contacts", "privacy"]);
const isPage = (file: ContentFile) => pageKinds.has(file.kind);

type Seo = { title: string; description: string };
const seoOf = (file: ContentFile) => (file.data as { seo: Seo }).seo;

const fold = (text: string) => text.toLowerCase().replace(/['’ʼ]/gu, "'").replace(/\s+/gu, " ").trim();

export function checkSeo(files: readonly ContentFile[]): Finding[] {
  const findings: Finding[] = [];
  const owners = new Map<string, string>();
  // Public pages first, so that a copy on a hidden page is the one reported.
  for (const file of files.filter(isPage).sort((a, b) => Number(a.hidden) - Number(b.hidden))) {
    for (const key of ["title", "description"] as const) {
      const text = seoOf(file)[key];
      const { min, max } = seoLimits[key];
      if (text.length < min || text.length > max) {
        findings.push({
          rule: "seo",
          level: "error",
          file: file.file,
          field: `seo.${key}`,
          value: String(text.length),
          message: `the ${key} for search results has ${text.length} characters: ${quote(text)}`,
          fix: `Keep it between ${min} and ${max} characters${key === "title" ? ', "| LabWell" included' : ""}.`,
        });
      }
      const id = `${file.locale} ${key} ${fold(text).replace(/ \| labwell$/, "")}`;
      const owner = owners.get(id);
      if (owner) {
        findings.push({
          rule: "duplicate",
          level: "error",
          file: file.file,
          field: `seo.${key}`,
          value: text,
          message: `the same ${key} is in ${owner}: ${quote(text)}`,
          fix: "Give every page its own text.",
        });
      } else owners.set(id, file.file);
    }
  }
  return findings;
}

type Entry = { path: string; kind: string; slug: string; brand: { name: string }; navLabel?: Partial<Record<Locale, string>> };

function breadcrumbsOf(data: Record<string, unknown>): { field: string; names: string[] } | undefined {
  if (Array.isArray(data.T1_breadcrumbs)) return { field: "T1_breadcrumbs", names: data.T1_breadcrumbs };
  for (const block of ["G1_hero", "C1_hero", "C2_hero", "hero"]) {
    const hero = data[block];
    if (isRecord(hero) && Array.isArray(hero.breadcrumbs)) return { field: `${block}.breadcrumbs`, names: hero.breadcrumbs };
  }
  return undefined;
}

/** Each page has an entry (name, brand, menu place) and texts, and both call it the same. */
export function checkRegistry(site: Site): Finding[] {
  const findings: Finding[] = [];
  const entries = new Map(site.files.filter((file) => file.kind === "entry").map((file) => [file.path, file]));
  const pages = site.files.filter(isPage);

  const ownersByPath = new Map<string, string>();
  for (const file of pages) {
    const folder = file.file.replace(/\/[^/]+$/, "");
    const other = ownersByPath.get(file.path!);
    if (other && other !== folder) {
      findings.push({ rule: "duplicate", level: "error", file: file.file, field: "", message: `${file.path} has texts in two folders, ${other} and ${folder}`, fix: "Keep one of the folders." });
    }
    ownersByPath.set(file.path!, other ?? folder);

    if (!isRecord(file.data)) continue;
    for (const [field, brand] of [
      ["brand", file.data.brand],
      ["T2_hero.brand", isRecord(file.data.T2_hero) ? file.data.T2_hero.brand : undefined],
      ["C1_hero.brand", isRecord(file.data.C1_hero) ? file.data.C1_hero.brand : undefined],
    ] as const) {
      if (typeof brand === "string" && !site.brandNames.includes(brand)) {
        findings.push({ rule: "name", level: "error", file: file.file, field, value: brand, message: `there is no brand ${quote(brand)}`, fix: `Write ${site.brandNames.join(" or ")}.` });
      }
    }

    if (file.kind === "direction" || !/^\/(products|test-menus|clinical-directions|brands)\/./.test(file.path!)) continue;
    const entry = entries.get(file.path);
    if (!entry) {
      if (file.locale === "uk") {
        findings.push({ rule: "registry", level: "error", file: file.file, field: "", message: `the page ${file.path} is in no menu: it has texts, but no entry`, fix: "Create its .ts entry and import it in content/index.ts." });
      }
      continue;
    }
    const { navLabel, brand } = entry.data as Entry;
    if (typeof file.data.brand === "string" && site.brandNames.includes(file.data.brand) && file.data.brand !== brand.name) {
      findings.push({ rule: "name", level: "error", file: file.file, field: "brand", value: file.data.brand, message: `the brand is ${quote(file.data.brand)} here and ${quote(brand.name)} in ${entry.file}`, fix: "Write the same brand in both files." });
    }
    const crumbs = breadcrumbsOf(file.data);
    const name = crumbs?.names.at(-1);
    const menuName = navLabel?.[file.locale!];
    // A missing menu name is reported with the entry.
    if (crumbs && menuName && name !== undefined && name !== menuName) {
      findings.push({
        rule: "name",
        level: "error",
        file: file.file,
        field: `${crumbs.field}[${crumbs.names.length - 1}]`,
        value: name,
        message: `the page is called ${quote(name)}, the menu calls it ${quote(menuName)}`,
        fix: `Use one name: here and in navLabel of ${entry.file}.`,
      });
    }
  }

  for (const [path, entry] of entries) {
    for (const locale of ["uk", "en"] as const) {
      if (!(entry.data as Entry).navLabel?.[locale]?.trim()) {
        findings.push({ rule: "registry", level: "error", file: entry.file, field: `navLabel.${locale}`, message: "the page has no name for the menus", fix: "Write navLabel in both languages." });
      }
    }
    if (!ownersByPath.has(path!) && (entry.data as Entry).kind !== "brand") {
      findings.push({ rule: "registry", level: "error", file: entry.file, field: "", message: `the page ${path} has an entry, but no readable uk.json and en.json`, fix: "Write its texts, or list the page in content/hidden.ts." });
    }
  }
  return findings;
}

/** Folders of `public/products/` whose photo the page shows, with the field that describes the photo. */
function photosOf(file: ContentFile): { slug: string; field: string }[] {
  const data = file.data as Record<string, { models?: unknown; items?: unknown }>;
  const list = (items: unknown, field: string) =>
    Array.isArray(items) ? items.map((item: { productSlug: string }, index) => ({ slug: item.productSlug, field: `${field}[${index}].image` })) : [];
  if (file.kind === "product") return [{ slug: file.path!.split("/").at(-1)!, field: "T2_hero.image" }];
  if (file.kind === "group") return list(data.G3_items.items, "G3_items.items");
  if (file.kind === "overview") return list(data.C2_hero.models, "C2_hero.models");
  return [];
}

export function checkPhotos(site: Site): Finding[] {
  const findings: Finding[] = [];
  for (const file of site.files) {
    if (file.locale === "uk") {
      for (const { slug, field } of photosOf(file)) {
        const photo = `/products/${slug}/main.webp`;
        if (site.hasPublicFile(photo)) continue;
        findings.push({ rule: "photo", level: "error", file: file.file, field, value: slug, message: `there is no photo of ${slug}`, fix: `Put the photo at public${photo}.` });
      }
    }
    for (const { field, key, value } of visibleTexts(file)) {
      if (key === "alt" && (value.trim().length < 5 || /\.(webp|png|jpe?g|svg)$|^(photo|image|фото|зображення)$/iu.test(value.trim()))) {
        findings.push({ rule: "photo", level: "error", file: file.file, field, value, message: `${quote(value)} does not describe the photo`, fix: "Say in a few words what the photo shows." });
      }
    }
    if (file.kind === "entry" || file.file === "content/company.ts") {
      const source = file.data as { brand?: { logo?: { src: string } }; logo?: { src: string } };
      const logo = (source.brand ?? source).logo;
      if (logo && !site.hasPublicFile(logo.src)) {
        findings.push({ rule: "photo", level: "error", file: file.file, field: "logo.src", value: logo.src, message: `there is no logo at ${quote(logo.src)}`, fix: `Put the file at public${logo.src}.` });
      }
    }
  }
  return findings;
}

const digits = (phone: string) => phone.replace(/\D/gu, "");

/** One phone and one e-mail for the whole site: content/shared/uk.json and en.json. */
export function checkContacts(files: readonly ContentFile[]): Finding[] {
  const findings: Finding[] = [];
  const shared = files.filter((file) => file.kind === "shared");
  const report = (file: ContentFile, field: string, value: string, message: string, fix: string) =>
    findings.push({ rule: "contact", level: "error", file: file.file, field, value, message, fix });

  const contact = shared.map((file) => (file.data as { contact: { phone: string; email: string } }).contact);
  shared.forEach((file, index) => {
    const { phone, email } = contact[index];
    if (!/^\+[\d ()-]+$/u.test(phone) || !/^380\d{9}$/u.test(digits(phone))) {
      report(file, "contact.phone", phone, `${quote(phone)} is not a phone number`, "Write it as +38 (067) 123-45-67.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email)) report(file, "contact.email", email, `${quote(email)} is not an e-mail address`, "Write the full address.");
  });
  if (contact.length === 2) {
    for (const key of ["phone", "email"] as const) {
      if (contact[0][key] !== contact[1][key]) {
        report(shared[1], `contact.${key}`, contact[1][key], `uk.json has ${contact[0][key]}, en.json has ${contact[1][key]}`, "Write the same contact in both languages.");
      }
    }
  }
  if (!contact.length) return findings;

  const phones = new Set(contact.map(({ phone }) => digits(phone)));
  const emails = new Set(contact.map(({ email }) => email));
  for (const file of files) {
    if (file.kind === "shared") continue;
    for (const { field, value } of visibleTexts(file)) {
      for (const [email] of value.matchAll(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/gu)) {
        if (!emails.has(email)) report(file, field, email, `${email} is not the e-mail of LabWell in content/shared`, "Use the same e-mail everywhere.");
      }
      for (const [phone] of value.matchAll(/\+38[\d ()-]{10,}/gu)) {
        if (!phones.has(digits(phone))) report(file, field, phone, `${phone} is not the phone of LabWell in content/shared`, "Use the same phone everywhere.");
      }
    }
  }
  return findings;
}
