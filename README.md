# LabWell

The website of LabWell, official distributor of Snibe and Bio-Rad in Ukraine, built with [Next.js](https://nextjs.org).

## Getting started

Node 24 (see `.nvmrc`).

```bash
npm ci
npm run dev     # http://localhost:3000
npm run check   # types, lint, tests and content rules
npm run build
```

`/design`, the samples of the design system, exists only in `npm run dev`.

## Content and navigation

All catalog pages and the header menus are generated from files in `content/`:

| File | What it holds |
|---|---|
| `content/brands.ts` | Brands: id (URL segment), name, logo. Order = columns in the "Brands" menu. |
| `content/taxonomy.ts` | Groups and sections of the menu "Clinical directions". Ids are stable; labels can be edited freely. |
| `content/products/*.ts` | One file per product → `/products/{slug}` |
| `content/clinical/*.ts` | One file per clinical page → `/clinical-directions/{direction}/{slug}` |
| `content/brand-pages/*.ts` | Brand overview (`/brands/{brand}`) and brand topic pages (`/brands/{brand}/{slug}`) |
| `content/index.ts` | Registry of all files. The order in each list is the order in the menus. |

### Add a product

1. Copy an existing file, e.g. `content/products/maglumi-x8.ts`, to `content/products/{slug}.ts`.
2. Fill in `slug`, `brand`, texts and `catalog: { group, section }` — the editor autocompletes valid ids.
   - `navLabel` is the name in menus, cards and search.
   - `itemType` says what it is ("CLIA analyzer").
   - `keySpec` (optional) is one confirmed key figure ("up to 600 tests/h") for menus.
3. Write the page itself (h1, texts, title and description for search engines) in `content/products/{slug}/uk.json` and `en.json`.
4. Import it in `content/index.ts` and put it in the `products` list where it should appear in the menu.
5. Run `npm run check` — it checks unique URLs, valid menu places and that every file is registered.

To add a menu group or section, add it to `content/taxonomy.ts`; to add a brand, add it to `content/brands.ts` and put its logo in `public/`.

Every group with a live page gets a page of its own, `/clinical-directions/{direction}`; sections are headings on it.
