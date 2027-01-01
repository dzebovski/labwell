<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Build verification in this workspace

- The production build fetches the Onest font from Google Fonts. Run build commands with network access enabled on the first attempt; do not first repeat a network-restricted build that is expected to fail with `ENOTFOUND`.
- Turbopack cannot bind its internal helper port in the current sandbox and fails with `Operation not permitted`. For local production verification in this workspace, run `npx next build --webpack` once instead of retrying the same Turbopack build. Keep the project's normal `npm run build` script unchanged for Vercel unless the user explicitly requests otherwise.

## Testing policy

- Add tests for frontend and UI work only when the user explicitly requests them.
- Always add or update focused tests for backend behavior, including API routes, Server Actions, data access, authentication, authorization, and webhooks.
- Run only the smallest relevant test set for the feature or behavior changed. Do not run the full test suite after every code change.
- Expand verification only when a focused test fails, a concrete cross-cutting risk requires it, or the user explicitly requests broader testing.

## Content and site rules

- Before changing a text, number, photo, product, page address or hidden page, read `docs/CONTENT-GUIDE.md` and follow its recipe. `README.md` has the folder map.
- Never write: ISO claims, number of employees, «за даними виробника» / "according to the manufacturer", 298 (it is 278 параметрів), or prices, dates and certificates LabWell did not give. LabWell is «офіційний дистриб'ютор» of Snibe and Bio-Rad. Link tests to an instrument series, never to one model. Hidden pages (`content/hidden.ts`) stay hidden.
- Make every content change in both languages. Run `npm run content:check` after it and `npm run check` before a pull request.
- `/_*/`, `/scripts/` and `/lib/content/` are local and not in git: nothing the site needs goes there.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
