# NepaliPanchanga frontend — requirements

## Goals
- Public Nepali patro: month calendar, day panchanga, festivals by year, AD/BS conversion.
- Accuracy and transparency: show provisional/disputed status.
- Five sections: Panchanga, Jyotish, Religious, Communication, Account. The kundali form says that what is typed is saved on the server.

- संवाद: private chat and audio/video calls, end-to-end encrypted in the browser (`/ne/connect`, `/en/connect`). Private keys and message
  history stay in that browser. Cryptography is `@noble/*` plus WebCrypto; media is `livekit-client` frame encryption.

## Stack
Next.js 16 (App Router, Cache Components), React 19, TypeScript strict, Tailwind 4, shadcn/ui (base-nova),
Motion, Vitest. Data comes from the Go API in `../nepali-panchanga-be`.

## Constraints
- Never calculate dates, tithi or astronomy in JavaScript; only format API values.
- No third-party calendar data; say that values are calculated and unverified.
- Calculated data must never be presented as official.
- Server Components by default; initial route JS at most 200 KB gzip (171 KB on 2026-12-25).
- Nepali (default) and English UI with `next-intl`; the language is the first path segment. No Zustand, TanStack Query, React Hook Form or Zod until a feature needs them.
- The reader picks any province, district and local level (from the API); Kathmandu when unset. Needs the API database.

## Acceptance
`npm run typecheck`, `npm run lint`, `npm test`, `npm run test:feature` pass; no horizontal scroll at 390px.

## Not built yet
Muhurta, muhurta search, sitemap.
