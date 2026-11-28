# Yari Future Initiative (YFI)

Northern Nigeria Youth Opportunity Platform — a bilingual (**English** / **Hausa**) React + TypeScript + Tailwind CSS v4 Progressive Web App connecting young people across all **19 Northern Nigerian states** to **Education, Innovation, Technology, and Entrepreneurship** programmes.

## Features

- **Bilingual UI (EN / HA)**: Full English and Hausa localization persisted to `localStorage`.
- **Opportunities Directory & Application Flow**: Filter by category, status, deadline, and keyword; save programmes; set 24-hour deadline reminders; share deep-links via Web Share API; submit applications with instant `YFI-APP-YYYY-XXXX` tracking codes.
- **3-Step Youth Profile Onboarding**: Guided registration across the 19 Northern states with live `YFI-<STATE>-XXXX` ID preview.
- **Profile Portal & Application Tracker**: Track submission stages, export PDF application dossiers (`jspdf`), manage browser notifications, and protect profile details with a WebAuthn / simulated Biometric Gate.
- **19 Northern States Directory & Newsroom**: Browse states by geopolitical zone (`North-West`, `North-East`, `North-Central`), read dispatches, and explore the photo gallery.
- **Admin Management Console** (`/#/admin`, demo passcode: `YFI2026`): Recharts growth & demographic analytics, application review status updates, CMS for news/gallery/site banner/opportunities, member management, and CSV/PDF exports.
- **PWA Offline Support**: Installable web app with Workbox caching via `vite-plugin-pwa`.

## Project Structure

```text
├── index.html              # Vite entry HTML
├── vercel.json             # Vercel SPA rewrites, caching, and security headers
├── vite.config.ts          # Vite + React + Tailwind v4 + VitePWA config
├── public/
│   ├── images/             # Static editorial & brand imagery
│   └── *.png, icon.svg     # PWA & favicon assets
└── src/
    ├── main.tsx            # React root entry point (StrictMode + AppErrorBoundary)
    ├── App.tsx             # Root application state & hash/pathname router
    ├── index.css           # Tailwind v4 theme tokens & print styles
    ├── data/yfiData.ts     # 19 states, focus areas, seed data, EN/HA translations
    ├── hooks/              # useOnlineStatus, usePWAInstall
    ├── components/         # 28 modular UI & portal components
    └── utils/              # Core logic, storage, analytics, PDF, WebAuthn, tests
```

## Local Development

```bash
npm install
npm run dev       # Start Vite dev server on http://localhost:3000
npm run lint      # TypeScript type-check (tsc --noEmit)
npm run test      # Run unit test suites (node:test via tsx)
npm run build     # Build production bundle & PWA assets into dist/
npm run preview   # Preview production build locally
```

## Deploying to Vercel

This project is pre-configured for zero-config deployment on Vercel via `vercel.json`:

1. Push the repository to GitHub/GitLab/Bitbucket and import it in [Vercel](https://vercel.com/new), **or** deploy directly from the CLI:
   ```bash
   npx vercel --prod
   ```
2. Vercel automatically detects Vite (`npm run build` -> `dist/`), serves static assets with long-term caching, keeps PWA service worker files fresh (`must-revalidate`), and rewrites SPA paths to `/index.html`.
3. No environment variables are required to deploy.
