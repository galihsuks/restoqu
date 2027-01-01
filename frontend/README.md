# Restoqu frontend

React 19, TypeScript, Vite, React Router, TanStack Query, Axios, Zustand, React Hook Form and Zod.

## Local setup

Use Node.js 22.14+ or Node.js 24. Run `npm ci` from this folder. Copy `.env.example` to `.env` and set `VITE_BACKEND_URL` to the API origin without `/api/v1`. The default is `http://localhost:3000`. Use the same hostname as the API and match the Vite origin with the backend's `FRONTEND_URL` so refresh cookies work.

Follow [backend setup](../backend/README.md) for MongoDB, region data and the existing admin role. Start the frontend with `npm run dev`. Set `VITE_SITE_URL` to the public site origin (default `https://restoqu.galihsuks.com`) and use a public HTTPS API origin for production.

## Search and sharing

Serve static files first. Map `/`, `/about` and `/product` to their respective index.html files without redirecting to a trailing slash. Use `/spa.html` for other application routes. The public HTML contains a short introduction until React loads. Product detail metadata needs JavaScript. Link previews for those pages use the generic site card on crawlers without JavaScript.

Vite supplies `/robots.txt` and `/sitemap.xml` in development and emits them at build time. The sitemap lists the three public entry points. Products are linked from the paginated menu. After deployment, verify ownership in Google Search Console and submit the sitemap.

## Code organization

- `src/routes` defines lazy routes and role guards. The API enforces authorization.
- `src/pages` groups customer, authentication and admin pages. Keep feature-only components beside their pages.
- `src/api` groups requests and React Query hooks by domain. Query keys are shared across lists and mutations.
- `src/store` keeps the active session in memory. Reloading restores the session with the HttpOnly refresh cookie.
- `src/interfaces` describes API responses. Form types come from `src/schemas`.
- Tailwind v4 tokens live in src/index.css. Use primary for brand actions, secondary for headings and navigation, dark for text, muted for supporting copy, surface and light for backgrounds, line for borders and accent for highlights. Use info, success, warning and danger for feedback. Shared UI components are in src/components/ui. Keep customer-facing copy in English and preserve API values.

Manual commands include `npm run typecheck`, `npm run lint`, `npm run format`, `npm run build` and `npm run preview`.
