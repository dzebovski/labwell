/** Walks the strings of a content file, whatever its format. */
import type { ContentFile, Locale } from "./types.ts";

export type TextAt = {
  /** `T4_specs.rows[0].value` */
  field: string;
  /** Last key of the field; an item of a list takes the key of the list. */
  key: string;
  value: string;
  locale?: Locale;
};

/** Codes and addresses, not prose: compared letter by letter and left out of the text rules. */
const technicalKeys = new Set([
  "anchor",
  "basePath",
  "catalogNumber",
  "catalogNumbers",
  "groupId",
  "href",
  "icon",
  "id",
  "kind",
  "menuSlug",
  "path",
  "productSlug",
  "slug",
  "src",
  "type",
  "url",
  "use",
]);

/** Notes for editors that no page shows. */
const internalKeys = new Set(["sourceUrl", "todoNote"]);

export function isTechnical(key: string): boolean {
  return technicalKeys.has(key);
}

export function childField(field: string, key: string | number): string {
  if (typeof key === "number") return `${field}[${key}]`;
  return field ? `${field}.${key}` : key;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Every string of the file with its place, notes for editors excluded. */
export function stringsOf(file: Pick<ContentFile, "data" | "locale">): TextAt[] {
  const found: TextAt[] = [];
  const visit = (value: unknown, field: string, key: string, locale: Locale | undefined) => {
    if (typeof value === "string") found.push({ field, key, value, locale });
    else if (Array.isArray(value)) value.forEach((item, index) => visit(item, childField(field, index), key, locale));
    else if (isRecord(value)) {
      for (const [name, item] of Object.entries(value)) {
        if (internalKeys.has(name)) continue;
        const own = !file.locale && (name === "uk" || name === "en") ? name : undefined;
        visit(item, childField(field, name), own ? key : name, own ?? locale);
      }
    }
  };
  visit(file.data, "", "", file.locale);
  return found;
}

/** The texts a visitor or a search engine can read. */
export function visibleTexts(file: Pick<ContentFile, "data" | "locale">): TextAt[] {
  return stringsOf(file).filter(({ key }) => !isTechnical(key));
}

/** Short quotation for a message. */
export function quote(value: string): string {
  return `"${value.length > 90 ? `${value.slice(0, 87)}...` : value}"`;
}
