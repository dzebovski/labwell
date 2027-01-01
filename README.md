# LabWell

The website of LabWell, official distributor of Snibe and Bio-Rad in Ukraine: a catalog of laboratory instruments, reagents
and quality controls in Ukrainian (`/uk/…`, the main language) and English (`/en/…`), with a contact form that sends e-mail.
Next.js App Router, React, TypeScript; hosted on Vercel. There is no database and no CMS: all texts are files in `content/`.

**To change a text, number, photo, product or address, follow [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md).** It also describes
the rules for the texts and the way from a change to the live site.

## Run, check, build

Node 24 (`.nvmrc`).

```bash
npm ci
npm run dev             # http://localhost:3000; /design, the samples of the design system, exists only here
npm run content:check   # content only
npm run check           # types, lint, tests and content
npm run build           # needs the network: the font comes from Google Fonts
npm run start           # the built site
npm run check:bundle    # after a build: no server code in the files for the browser
npm run check:live -- labwell.vercel.app   # every public page of the live site, GET requests only
```

GitHub runs `check`, the build, `check:bundle` and a request to every public page for each pull request and each push to `main`
(`.github/workflows/check.yml`). Vercel publishes `main` and makes a preview for each pull request.

## Folders

| Folder | What it holds |
|---|---|
| `content/` | Texts, products, menus, brands, company data, the list of hidden pages |
| `i18n/` | Languages, and the words of the interface in `dictionaries/` |
| `app/` | Routes, the form action, sitemap, `robots.txt`, `llms.txt`, global styles |
| `components/` | See below |
| `lib/` | Catalog, menus, search, redirects, metadata, the form; tests stand next to the code |
| `lib/site-content/` | Formats of the files in `content/` and their preparation for the pages |
| `lib/content-rules/` | The rules of `npm run content:check` |
| `tools/` | Checks run from the command line, including comparison of page HTML (`snapshot.mjs`) and screenshots (`visual.mjs`) |
| `public/` | Product photos and brand logos |
| `assets/` | Fonts and the logo for the preview cards of social networks |
| `proxy.ts` | Sends an address without a language to `/uk` or `/en` |
| `docs/` | The content guide and working documents |

`/scripts/`, `/lib/content/` and root folders that start with `_` are ignored by git. Nothing the site needs may be there.

| Components | What they are |
|---|---|
| `components/ui/` | Small parts used everywhere: button, link, text field, section, photo. `shared.module.css` has the styles that several components use. |
| `components/blocks/` | Page sections that several page types use: first screen, FAQ, contact form, order table, comparison. |
| `components/patterns/` | The frame of the site (header, menus, search, footer, breadcrumbs) and the simple pages (list, 404). |
| `components/{home,product,group,test-menu,direction,static}-page/` | What only this type of page has. |
| `components/hidden/` | Templates of the hidden pages (`content/hidden.ts`) only. |

The styles of a component are in the `.module.css` next to it. Modules load in any order: when two of them set the same
property on one element, the one that has to win needs a stronger selector.

## Environment variables

Set in Vercel (Settings, Environment Variables); locally in `.env.local`, which is not in git. `.env.example` lists them.

| Name | What it is for |
|---|---|
| `RESEND_API_KEY` | Sends the e-mails of the contact form (Resend) |
| `CONTACT_FORM_TO` | Who receives them |
| `CONTACT_FORM_FROM` | Sender; optional, needs a domain verified in Resend |
| `NEXT_PUBLIC_SITE_URL` | Address of the site, see below |

Without the first two the form runs in test mode and tells the visitor that nothing was sent.

## Domain

The site is closed to search engines until `NEXT_PUBLIC_SITE_URL` is `https://labwell.com.ua`; the only other value allowed is
`https://labwell.vercel.app`, the default. To switch, connect the domain in Vercel first, then set the variable for Production,
redeploy and run `npm run check:live -- labwell.com.ua`.
