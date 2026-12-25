# PatroSetu frontend — requirements

## Goals
- Public Nepali patro: month calendar, day panchanga, festivals by year, AD/BS conversion.
- Accuracy and transparency: show provisional/disputed status.

## Stack
Next.js 16 (App Router, Cache Components), React 19, TypeScript strict, Tailwind 4, shadcn/ui (base-nova),
Motion, Vitest. Data comes from the Go API in `../nepali-panchanga-be`.

## Constraints
- Never calculate dates, tithi or astronomy in JavaScript; only format API values.
- No third-party calendar data; say that values are calculated and unverified.
- Calculated data must never be presented as official.
- Server Components by default; initial route JS at most 200 KB gzip (171 KB on 2026-12-25).
- Nepali UI. No Zustand, TanStack Query, React Hook Form or Zod until a feature needs them.

## Acceptance
`npm run typecheck`, `npm run lint`, `npm test`, `npm run test:feature` pass; no horizontal scroll at 390px.

## Not built yet
Tithi timeline view, location/method choice, muhurta, muhurta search, English UI, sitemap.
