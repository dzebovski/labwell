# Content guide

How to change texts, numbers, photos, documents, products and addresses of the site. Written for the person or AI agent
that maintains it. Every recipe was followed on a copy of the repository.

## Rules that must never be broken

`npm run content:check` catches the rules marked (checked). The others depend on you.

1. LabWell is «офіційний дистриб'ютор Snibe і Bio-Rad в Україні» / "official distributor of Snibe and Bio-Rad in Ukraine".
   No other status: not exclusive, not a representative, not a manufacturer.
2. The MAGLUMI CLIA menu has **278** параметрів / parameters. Never 298, which is the number of rows in the list (checked),
   and never a number you counted yourself.
3. No ISO claims (checked). No number of employees (checked).
4. No «за даними виробника», "according to the manufacturer" or "according to Snibe" (checked). State the fact itself.
5. Tests are linked to instruments only at the level of a series ("the MAGLUMI menu"). Never write that a certain model runs a
   certain test; the site says that a manager confirms the list for the model.
6. Pages in `content/hidden.ts` stay hidden. Restore one only when LabWell asks for that page.
7. Never invent a price, date, certificate, figure, catalogue number, pack size or delivery time. A fact comes from LabWell, from
   Snibe or from Bio-Rad. No source: leave the fact out and ask.
8. `uk.json` and `en.json` change together and say the same (numbers, links and structure are checked).
9. The repository is public. No private contacts, contracts, passwords or keys in files, commits or pull requests.

Stop and ask before you: change a visible fact without a source, restore a page, rename an address, add a direction or a brand,
or change the design.

## Where things are

| What | File |
|---|---|
| Page of one product | `content/products/{slug}/uk.json`, `en.json` |
| Page of a group of products | `content/groups/{slug}/uk.json`, `en.json` |
| Test menu: page texts; list of tests | `content/test-menus/{slug}/uk.json`, `en.json`; `tests.json` (one file for both languages) |
| Name, type, key figure and short text in menus, cards and search; place in the menu | `content/products/{slug}.ts`, also for groups and test menus |
| Order in the menus | order of the lists in `content/index.ts` |
| Direction: name; page texts | `content/taxonomy.ts`; `content/directions/{id}/uk.json`, `en.json` |
| Brand page | `content/brand-pages/{brand}/uk.json`, `en.json` |
| Home; About, Services, Contacts, Privacy | `content/home/`; `content/pages/{page}/` |
| Phone, e-mail, form fields, "What LabWell does" | `content/shared/uk.json`, `en.json` |
| Legal name, address, company description | `content/company.ts` (the address is there twice: `address` and `postalAddress`) |
| Buttons, labels, messages; search texts of `/clinical-directions` and `/brands` | `i18n/dictionaries/uk.json`, `en.json` |
| Photos | `public/products/{photo}/main.webp` |
| Hidden pages; redirects | `content/hidden.ts`; `lib/legacy-redirects.ts` |

To find a text that you see on the site: `grep -rnF "the text" content i18n app`.

Blocks of the page files. `{ "show": false }` hides a block; a hidden block has no other fields.

| Product | Group | What it is |
|---|---|---|
| `seo` | `seo` | Title (15–60 characters, `\| LabWell` included) and description (110–160) for search engines |
| `T1_breadcrumbs` | `G1_hero.breadcrumbs` | Only the last name is used: it is the name of the page |
| `T2_hero` | `G1_hero` | First screen. `keyFacts` also appear on the cards of the direction and the brand; on a group page itself they do not |
| `T3_about`, `T4_specs`, `T5_benefits` | | About, specifications, benefits |
| `T6_items` | `G3_items.items[].ordering` | Order table |
| | `G2_compare` or `G2_sections` | Comparison of models or list of lines; never both |
| | `G3_items` | The items of the group, each with an `anchor` |
| `T7_storage`, `T9_documents` | | Storage, documents |
| `T8_related` | | `testMenu`: banner of the test menu; `models` or `cards`: related products |
| `T10_faq`, `T11_labwell`, `T12_contact` | the same | Questions, "What LabWell does", contact form |

Not shown anywhere: `T5_benefits.image`, and in test menus `C1_hero.eyebrow`, `C1_hero.h1` beyond search data, and every entry of
`C1_hero.stats` after the first. Keep them correct all the same.

A text with a note in square brackets, such as `[ТЕЛЕФОН]`, is not shown: the site hides its row, question or block.
`[label](/address)` is a link and works only in the consent text of the form.

## Check

```bash
npm run content:check   # texts, links, figures, photos; about a second
npm run check           # the same plus types, lint and tests; about ten seconds
```

Run the first after every edit and the second before every commit. Both must end without errors. To look at the page:
`npm run dev`, and restart it after a change in `content/`, because it reads the files once.

Files are JSON with two spaces, real letters (not `\u0456`) and a line break at the end. Change only the lines you need.

**Tests that name live products.** Some tests list the products of a menu by name, so adding, hiding or renaming a product fails them
although the site is right: `lib/breadcrumbs.test.ts`, `lib/catalog.test.ts`, `lib/site-navigation.test.ts`,
`lib/site-content/direction-model.test.ts`, sometimes others. Read `actual` and `expected` in the message. If they differ only by the
change you made on purpose, correct the expected value. If anything else differs, your change is wrong, not the test.

## Recipes

### Change a text

1. Find it with `grep -rnF`. Change the same field in both languages.
2. The same sentence often stands in several places: the page, its `seo`, the `description` in `content/products/{slug}.ts`.
3. The name of a product: `navLabel` in the `.ts` file and the last breadcrumb in both JSON files must be equal (checked). Change also
   the `h1`, which starts with it, and the cards that other pages show: `grep -rnF "Old name" content`.
4. The phone: `content/shared/` in both languages, and `errorPhone` in `app/error-texts.ts`, which **no check compares**. The expected
   phone in `lib/llms.test.ts` changes too. The e-mail: only `content/shared/`.

### Change a number

One figure stands in many places, and **the check compares the two languages, not one page with another or two places of one
page**. Find all of them first. Ukrainian writes `2 400` and `0,5`, English `2,400` and `0.5`; the dot finds them all:

```bash
grep -rnE '(^|[^0-9])2.?400([^0-9]|$)' content
```

Usual places for a product: `T2_hero.keyFacts`, `T4_specs`, `seo`, `T10_faq`, `T3_about`, `T5_benefits`; `keySpec` and `description` in
its `.ts` file; its card in `T8_related` of other products; the texts of its direction in `content/directions/`.

### Change or add a photo

1. Put one file at `public/products/{photo}/main.webp`, where `{photo}` is the slug of the product, or `productSlug` of an item in
   `G3_items`. The whole instrument, white or transparent background, no text. Only photos of the manufacturer or of LabWell.

   ```bash
   mkdir -p public/products/d-10
   node -e 'require("sharp")(process.argv[1]).resize({width:1600,height:1600,fit:"inside",withoutEnlargement:true}).webp({quality:82}).toFile(process.argv[2])' ~/Downloads/photo.png public/products/d-10/main.webp
   ```

2. Check that `alt` describes the new photo in both languages (`T2_hero.image.alt`, or `image.alt` of the item).
3. If the photo was missing before, `content:check` now warns about its entry in `lib/content-rules/known-issues.ts`: delete what it
   names.
4. A square photo with wide empty margins looks small: add its slug to `lib/wide-margin-photos.ts`.

### Change a document link

`T9_documents.items` in both languages. `href` is the same in both and starts with `https://`. `meta` names the format and the
language: «Брошура · PDF · англійською». Open the link yourself: the check does not. To remove the last document, replace the block with
`{ "show": false }`.

### Change or add an order item

Product page: `T6_items.rows`. Group page: `G3_items.items[].ordering.rows`. In both languages, at the same position.

- List: `catalogNumber`, `name`, `packSize`. Three `columns` when packs are given, two when none is.
- Levels (InteliQ): `name` and `catalogNumbers`, one number for each column after the first. Every row of the table has the same form.
- One catalogue number has the same name and pack on every page (checked): `grep -rn '"12000949"' content`.
- Unknown pack size: on a product page leave `packSize` out. On a group page the field is required: write
  `"[ФАСУВАННЯ НЕ ВКАЗАНО]"` in both languages (the cell stays empty) and add the two files to the `leftover` entry of
  `lib/content-rules/known-issues.ts`.
- Figures that count rows: `summary` ("15 позицій"), `keyFacts`, FAQ. The check knows only the five figures listed in
  `countedFacts` in `lib/content-rules/tables.ts`.

### Add a product

The slug is the address: lowercase Latin letters, digits and hyphens, forever. It must not be an address that redirects
(`grep -n "new-slug" lib/legacy-redirects.ts next.config.ts content/hidden.ts` finds nothing).

1. Copy the nearest product **that is not hidden**: `content/products/{old}.ts` and the folder `content/products/{old}/`.
2. In the `.ts` file: `slug`, `brand`, `navLabel`, `itemType`, `keySpec`, `description`, the source in the comment, `catalog`
   (direction and section from `content/taxonomy.ts`). `parent` only for reagents listed under their analyzer; otherwise remove it.
3. In both JSON files: `slug`, `url` (`/products/{slug}`), `brand` as in `content/brands.ts`, the last breadcrumb equal to `navLabel`,
   then every block. `kind` is `instrument`, `line` or `software`; lines use `shared.labwell.itemsForLine` in `T11_labwell`. Hide the
   blocks you have no facts for. Nothing of the old product may remain: search the new files for its name and its figures.
4. In `content/index.ts`: import it and put it in `products` where it belongs in the menu, above the line «ПРИХОВАНО».
5. Photo: see above. No photo yet: the page shows a frame that names it, and the check fails until you add the slug to the
   `photo` entries of `lib/content-rules/known-issues.ts`.
6. Where other pages name its neighbours: cards in `T8_related`, `C1_analyzers.links` of the test menu, texts of the direction
   and the brand.
7. `npm run check`; correct the tests that list the menu (see "Check").

Menus, lists, search, sitemap, `llms.txt`, preview cards and structured data follow by themselves.

### Add a group of products

The same steps with the folder `content/groups/{slug}/`; the `.ts` file is still in `content/products/`. In addition:

- `kind` is `group-series` (models of one series: `G1_hero.models`, `G2_compare`) or `group-lines` (`G2_sections`).
- Each item of `G3_items` has its own `anchor` and `productSlug`. `G1_hero.models`, `G2_compare.columns` and `G2_sections.items` refer to
  these anchors (checked). `productSlug` is the name of the photo folder, not a page.

A **direction or section of the menu** (after LabWell agrees):

- Section: a line in `sections` of its direction in `content/taxonomy.ts`. It is shown once a live product is placed in it.
- Direction: an entry in `content/taxonomy.ts`, at least one live product in it, and `content/directions/{id}/uk.json` and `en.json`
  (`seo`, `h1`, `lead`, `"faq": []`). `content:check` **does not notice that these two files are missing**; `npm run check` does.
  Change also the texts that count or list the directions: `content/pages/about/` (the figure, the text, `areas`), with the id in
  `aboutAreaIds` in `lib/site-content/schema-static-pages.ts`, and `metadata.clinicalDirections` in `i18n/dictionaries/`.

### Add a test to a menu

1. `content/test-menus/{slug}/tests.json`, in `tests` of its group: `{ "id": "…", "name": "…" }`. The name is exactly as Snibe writes
   it, in Latin letters. A new id: `node -p '"test-" + crypto.randomUUID().slice(-12)'`.
2. A test that stands in several groups has the same id and name in each. Never change an existing id, not even to correct a name:
   links lead to it.
3. Biochemistry menu: the number of tests and groups is checked in the menu's own texts. The same number stands also in the `.ts` file,
   the Biossays products and `content/directions/biochemistry/`: `grep -rnE '(^|[^0-9])114([^0-9]|$)' content`.
4. CLIA menu: the text stays at 278 whatever the list holds; LabWell gives this number. Correct only the number of groups, and the
   three figures in the test "the CLIA list keeps its…" in `lib/site-content/load-pages.test.ts`.
5. A new group: `id` (becomes `#group-{id}`), `name` in both languages, `tests`. Correct the number of groups as in 3 and 4.

### Hide a page

1. Add a line to `hiddenPages` in `content/hidden.ts`:
   `"/products/{slug}": { to: "/clinical-directions/{direction}", reason: "…" },`. `to` is a live page. Delete no files.
2. `npm run content:check` names every link to the page. Remove the card or link in both languages. A list may not become empty:
   when the last related card goes, remove the whole object `models` (or hide `T8_related`).
3. Names without a link are not reported: `grep -rnF "Product name" content`. The direction and the brand page often name it.
4. A hero photo of the home page is chosen in `HERO_PRODUCTS` in `lib/site-content/home-page.ts`.
5. `npm run check`; correct the tests that list the menu. Visitors of the old address are sent to `to`, temporarily.

### Restore a hidden page

1. Remove its line from `content/hidden.ts`.
2. `npm run content:check` now treats the page as public. Settle every error: remove «за даними виробника», links to other hidden
   pages, notes in brackets. `npm run content:check -- --hidden` shows the findings beforehand.
3. Move its line in `content/index.ts` above the line «ПРИХОВАНО», to its place in the menu, and remove the mark in the first line of
   its `.ts` file. If its direction was hidden, remove `hidden: true` in `content/taxonomy.ts` and see "direction" above.
4. Add it to the cards and texts of its neighbours. Remove it from the table in `docs/CLEANUP-BEFORE-HANDOVER.md`.
5. `npm run check`; correct the tests that list the menu. Some tests use `/products/maglumi-x10` as the example of a hidden page:
   if you restore it, put another hidden address there.

Brand topics (`/brands/{brand}/{topic}`) are drafts without a page text and cannot be restored this way. The old clinical pages
(`/clinical-directions/{direction}/{slug}`) also bring back their former direction, which needs its own texts.

### Rename an address

Only with a reason: search engines and printed materials keep the old one. Commit everything else first. Example for a product;
for a group `FOLDER=groups`; for a test menu `FOLDER=test-menus PREFIX=/test-menus`.

```bash
OLD=chemistry-controls NEW=clinical-chemistry-controls FOLDER=products PREFIX=/products
git mv content/products/$OLD.ts content/products/$NEW.ts
git mv content/$FOLDER/$OLD content/$FOLDER/$NEW
[ -d public/products/$OLD ] && git mv public/products/$OLD public/products/$NEW
# links, "url", redirect targets, tests
grep -rlE "$PREFIX/$OLD([^a-z0-9-]|\$)" content lib tools | xargs perl -pi -e "s#$PREFIX/$OLD(?=[^a-z0-9-])#$PREFIX/$NEW#g"
# the slug itself: correct these by hand
grep -rnE "\"$OLD\"|/$OLD(\.ts|/)" content lib tools
```

1. In the last list correct `slug` (`.ts` and both JSON files), the import in `content/index.ts`, `parent`, `menuSlug`, the files and values
   in `known-issues.ts`, and tests. Leave ids that only look the same: section `d-10` of the menu, groups in `tests.json`.
2. **After** the commands, add the redirect to `replacedPages` in `lib/legacy-redirects.ts`:
   `"/products/chemistry-controls": "/products/clinical-chemistry-controls",`. It is permanent, for both languages.
3. `npm run check`. It fails if a redirect leads to another redirect or to a page that does not exist.

An item of a group has an address too, its `anchor`: change it together with the links `#anchor` and `groupMembers` in
`lib/legacy-redirects.ts`. The id of a direction is also in `content/taxonomy.ts`, the folder in `content/directions/`, `group:` of its products,
`content/pages/about/`, `aboutAreaIds`, and in `lib/legacy-redirects.ts` in the form `${directionsRoot}/{id}`.

## Messages of content:check

```
  content/products/maglumi-x8/en.json                                  the file
    T4_specs.rows[2].value: the numbers differ (only in uk: 320; …)    the field (lists count from 0): what is wrong
      Fix: Check the figure with the source and write the same one …   what to do
```

- **ERRORS** stop the merge. **WARNINGS** do not, but settle yours.
- A file that breaks its format is left out of the other checks. Correct it first and run again: more messages may appear.
- "the .ts files of content/ cannot be loaded": a mistake in a `.ts` file; the message names it. Nothing else was checked.
- A mismatch between languages is reported in `en.json`, even when the mistake is in `uk.json`. Compare both with the source.
- "N hidden pages: M findings" is for information.

`lib/content-rules/known-issues.ts` lists the problems LabWell knows about and has yet to answer: missing photos, pack sizes, two names of one
product, English units. An entry names the rule, the files and the exact values, so a new mistake of the same kind is still reported.

- "… is no longer a problem": delete that value or file from the list; an entry without values goes completely.
- Add an entry only for a missing photo or pack size, or when LabWell has to decide. Never to silence `forbidden`, `link`, `parity` or `schema`.

## From a change to the live site

1. `git switch main && git pull && git switch -c content/short-name`. Never commit to `main`.
2. Make the change, `npm run check`, look at the page in both languages in `npm run dev`. Commit only your files.
3. `git push -u origin content/short-name`, then `gh pr create`. Say in plain words what a visitor will see differently and where
   the fact comes from.
4. Two things start by themselves: the check named `check` (the same as `npm run check`, plus the build and every page) and a
   preview of the site on Vercel, linked in the pull request.
5. Merge when `check` is green and the owner agrees. GitHub may let you merge earlier: do not.
6. The merge starts the production build; the change is live a few minutes later. If the build fails, the old version stays. Open the
   page on the live address; after changes of addresses or pages run `npm run check:live -- labwell.vercel.app`
   (or `labwell.com.ua` once the real domain is open).

### Undo

Not merged: close the pull request. Merged: make a new pull request that reverts it, and merge it the same way.

```bash
git switch main && git pull && git switch -c content/undo-short-name
git log --oneline --merges -5          # find the merge
git revert -m 1 <sha of the merge>     # without "-m 1" when the pull request was squashed into one commit
```

Urgent: in the Vercel project, Deployments, choose the previous production deployment, Instant Rollback. It works in seconds, but
later merges do not go live until the rollback is undone there, and the mistake is still in `main`: revert it as well.
