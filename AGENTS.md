<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project
Frontend for NepaliPanchanga. Goals and constraints: `requirements.md`. API contract: `../nepali-panchanga-be/docs/api/openapi.yaml`.

## Feature → File Map
| Feature | Files |
|---|---|
| Code is grouped by feature; `src/components/` holds only what several share | `src/features/{calendar,kundali,documents,jyotish,account,official}/`, `src/components/connect/` |
| API calls, caching, types | `src/lib/api/{client,types}.ts` |
| Formatting (digits, clock, month stepping) | `src/lib/format.ts` |
| Home: today + current month | `src/app/[lang]/page.tsx`, `src/features/calendar/` |
| Month | `src/app/[lang]/patro/[year]/[month]/page.tsx` |
| Day panchanga, sunrise-to-sunrise bands, element table (official column), degrees | `src/app/[lang]/day/[date]/page.tsx`, `src/features/calendar/`, `src/components/{fact-list,graha-table,calculation-note}.tsx` |
| Festivals by year | `src/app/[lang]/festivals/` |
| AD/BS converter | `src/app/[lang]/converter/page.tsx` |
| Patrika (`/kundali/patrika`), dream and mole lists (`/kundali/beliefs/`), section links | `src/features/{documents,jyotish}/`, texts from the API |
| Birth chart | `src/app/[lang]/kundali/`, `src/features/kundali/` (a question's answer: `answer-view.tsx`, its reasons drawer `answer-why.tsx`); optional print details `china-names.tsx`, `gotra-select.tsx` and printed pages in `src/features/documents/`, `public/china/`, print CSS in `globals.css` |
| Five-section navigation, account page, daily timings | `src/lib/nav.ts`, `src/app/[lang]/account/`, `src/features/{account,calendar}/` |
| Gotra and surnames (`/account/gotra`) | `src/app/[lang]/account/gotra/`, `src/features/account/gotra-list.tsx` |
| Fit days, जुरेका दिन (`/account/days`) | `src/app/[lang]/account/days/` |
| Official panchanga upload (`/official`) and its values on the day page | `src/app/[lang]/official/`, `src/features/official/official-upload.tsx`, `src/lib/{official,official-fields}.ts` |
| Layout, fonts, nav, footer notice | `src/app/[lang]/layout.tsx`, `src/components/site-nav.tsx` (header and phone tab bar), `src/lib/nav.ts` |
| Place (header picker and birth form; list from `/api/locations`) and method choice, cookies | `src/lib/{places,place-state,choices,selected,choose}.ts`, `src/components/{place-picker,place-fields,choice-select}.tsx` |
| संवाद (`/connect`): accounts, contacts, groups, pujas, encrypted chat and calls | `src/app/[lang]/connect/`, `src/components/connect/`, `src/lib/single-tab.ts` (newest tab wins) |
| Country code picker for the sign-up number; admin activity list | `src/components/connect/dial-code.tsx`, `src/features/official/activity-log.tsx` |
| Browser encryption, key store, calling API client | `src/lib/secure/`; proxy `/calling/*` in `next.config.ts` |
| Calling, real-time and WSS technology list | `docs/realtime.md` |
| Languages (ne default, en): routing, Link, switch, wording | `src/i18n/`, `messages/{ne,en}.json`, `src/components/language-switch.tsx`, redirects in `next.config.ts`, `src/app/global-error.tsx` (`messages/fatal.json`) |
| Light/dark/system switch (`data-theme`, colours use `light-dark()`) | `src/components/theme-switch.tsx`, `globals.css` |
| Header sign-in / account link (name only, no keys) | `src/components/account-link.tsx`, `src/lib/signed-in.ts` |
| Admin page (upload, roles), shown by permission | `src/app/[lang]/official/`, `src/features/official/`, `src/lib/{permissions,signed-in}.ts` |
| Design system: tokens; `np-*` component classes; shadcn | `src/app/globals.css`; `src/app/patro.css`; `src/components/ui/` |
| Motion (lazy), copy button | `src/components/{motion-provider,motion-features,copy-button}.tsx` |
| Loading skeleton, empty state | `src/components/{loading,empty-state}.tsx` |

## Commands
- API first: `make up` in `../nepali-panchanga-be` (127.0.0.1:8081). Override with `API_URL`.
- `npm run dev` · `npm run typecheck` · `npm run lint` · `npm test` (unit) · `npm run test:feature` (build + pages)
- Calling test: `CALLING_API_URL=... CALLING_API_LOG=... npx vitest run tests/feature/secure.test.ts` (dev API, codes read from its log)
- The `/calling` proxy target is `API_URL` at **build** time. Set the API's `WS_ALLOWED_ORIGINS` to this site's host and
  `TRUSTED_PROXIES` to this server, or all users share one rate limit.
- Image: `docker build -t NepaliPanchanga-fe .`; run with `docker run --network host NepaliPanchanga-fe`.

## Conventions
- The china (`/kundali/china`) is Nepali in every language: its wording is in `ne.json` only.
- "Continue with Google" needs `NEXT_PUBLIC_GOOGLE_CLIENT_ID` at build and the same id in the API's `GOOGLE_CLIENT_IDS`.
- No wording in code: add a key to **both** `messages/ne.json` and `en.json` (`tests/unit/messages.test.ts` enforces it).
  Link with `Link` from `@/i18n/navigation`. Server fetches take `lang` and send `Accept-Language`; show `name`
  (the API localizes it), not `name_ne`.
- Look: the "NepaliPanchanga" design system, printed in red and filled in with blue. Solid red only for the day panel
  and today; blue only for official values; no letter spacing on Devanagari; 2px rule over tables, no cards.
- Tests only under `tests/unit` and `tests/feature`; recorded responses in `tests/fixtures`.
- Use `m` from `motion/react-m` (LazyMotion is strict), never `motion.*`.
- Request-time data goes inside `<Suspense>`; cached reads use `"use cache"` in the API client.
