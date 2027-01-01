/** What the content rules read and what they report. The rules are pure: files are read in `read-site.ts`. */
export const ruleIds = [
  "schema",
  "identity",
  "parity",
  "link",
  "forbidden",
  "leftover",
  "lookalike",
  "language",
  "units",
  "seo",
  "duplicate",
  "name",
  "registry",
  "photo",
  "table",
  "count",
  "pack",
  "contact",
] as const;
export type RuleId = (typeof ruleIds)[number];

export type Locale = "uk" | "en";

/** An error fails the check; a warning is only printed. */
export type Level = "error" | "warning";

export type Finding = {
  rule: RuleId;
  level: Level;
  /** Path from the repository root. */
  file: string;
  /** Where in the file, e.g. `T4_specs.rows[0].value`; empty for the whole file. */
  field: string;
  message: string;
  fix: string;
  /** The offending piece of text: what an entry of `known-issues.ts` names. */
  value?: string;
};

export type FileKind =
  | "product"
  | "group"
  | "overview"
  | "test-menu"
  | "tests"
  | "clinical"
  | "direction"
  | "brand"
  | "home"
  | "about"
  | "services"
  | "contacts"
  | "privacy"
  | "shared"
  | "dictionary"
  /** A page entry of content/index.ts: name, type and place in the menus. */
  | "entry"
  /** Other TypeScript data with visible texts: taxonomy and company. */
  | "registry";

export type ContentFile = {
  file: string;
  kind: FileKind;
  /** Language of the whole file; absent when it holds both. */
  locale?: Locale;
  /** Address of the page (without locale); absent for data shared by all pages. */
  path?: string;
  /** The page is not public (content/hidden.ts), so its findings are only counted. */
  hidden: boolean;
  data: unknown;
};

export type Site = {
  /** Files that passed their schema. */
  files: readonly ContentFile[];
  publicPaths: ReadonlySet<string>;
  /** Retired or hidden address → the live one that visitors are sent to. */
  redirects: ReadonlyMap<string, string>;
  /** Brand names as content/brands.ts spells them. */
  brandNames: readonly string[];
  /** Is there a non-empty file at this path of `public/`? */
  hasPublicFile: (path: string) => boolean;
};
