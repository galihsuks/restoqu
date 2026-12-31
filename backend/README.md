# Restoqu API v1

The TypeScript API uses Express 5 and MongoDB. Run commands from the backend directory with Node.js 22.14+ or Node.js 24 LTS.

## Local setup

1. Install dependencies with `npm ci` on a fresh checkout.
2. Copy `.env.example` to `.env`. Set `MONGODB_URI` to your intended database. The legacy DB_HOST, DB_PORT, DB_USER, DB_PASS and DB_NAME settings also work when MONGODB_URI is absent.
3. Set SECRET_KEY to a private random value of at least 32 characters. Generate one locally with `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"`. Keep it out of version control.
4. Set FRONTEND_URL to the exact browser origin without a trailing slash. Copy the frontend example into frontend/.env and set VITE_BACKEND_URL to the API origin without /api/v1. Use the same hostname for both during development.
5. Run `npm run seed:regions` once per database to populate the address dropdowns. This writes to MongoDB. The server does not seed on startup.
6. Start development with `npm run dev`. For deployment, run `npm run build` followed by `npm start`. Serve the frontend and API on the same site over HTTPS with NODE_ENV=production.

For manual checks, the repository provides `npm run typecheck`, `npm run lint`, `npm run format:check`, and `npm run format` (rewrites source formatting).

## Migration notes

- Existing MongoDB collection names, bcrypt password hashes, shipping snapshots and /image URLs are retained. New order and customer sequences start above the largest stored number. Avoid running the old and new writers concurrently.
- Sign in again after upgrading. Legacy tokens are ignored. Accounts must have distinct email addresses (case-insensitive). Duplicate emails or duplicate category/tag names can prevent index creation. Back up existing data before upgrading.
- Registration creates a customer. Admin access uses the existing admin role. On an empty database, provision an admin through your database administration workflow. Create categories and tags before uploading products. Run `npm run seed:catalog` from the backend directory to insert the five starter categories and ten tags, or use the Categories and Tags pages in the admin panel. The catalog seed is manual and independent of region seeding. Matching names are preserved case-insensitively. Re-running it restores missing starter names, including those renamed or deleted.
- The server calculates shipping from DELIVERY_FEE in rupiah. Customer confirmation sets payment_submitted_at. Staff verify payment by moving the order from waiting_payment to processing. The remaining transitions are in_delivery and delivered. There is no automatic bank reconciliation.
- Use a MongoDB replica set or sharded cluster for transactional writes. Standalone development uses per-process serialization and best-effort cleanup. A crash or multiple writers can leave partial records on standalone.
- Store public/images/products, public/images/categories and logs on persistent writable storage. Logs are local to each API instance.

## API reference

Set SWAGGER_ENABLED=true to expose [Swagger UI](http://localhost:3000/api/docs/) and [OpenAPI JSON](http://localhost:3000/api/docs.json). Leave it disabled for private deployments where documentation should not be public.

Sign in at POST /api/v1/auth/login. Copy data.token into Authorize. The browser receives a rotating HttpOnly refresh cookie. Access tokens last 15 minutes and refresh sessions renew for 7 days by default. POST /api/v1/auth/logout revokes the session. React automatically retries an authenticated request once after refreshing.

Lists of products, categories, tags, orders and logs use page (starting at 1), page_size (1–100, default 10) and sort_order. The pagination object contains page, page_size, total_items, total_pages, has_next and has_prev. Addresses, cart items and child regions are returned as complete lists.

Example admin request

```http
GET /api/v1/logs?date=2026-01-10&keywords=order&start_time=08:00:00&end_time=18:00:00&level=info&page=1&page_size=10
```

The date defaults to today in TIMEZONE (Asia/Jakarta). Both time bounds are inclusive. Levels are info, warning and error. Search covers the public log fields. JSON Lines files rotate daily. Files older than LOG_DAYS are removed on the first write of the day. Request bodies, URL query strings and credentials are excluded. Internal stack frames are omitted from API results.

## Local region data

The seeder reads [kode-wilayah-id 1.2.0](https://www.npmjs.com/package/kode-wilayah-id/v/1.2.0) (MIT package, 2025 BPS data) from installed dependencies. Codes are BPS strings of 2, 4, 7 and 10 digits. Province, regency, district and village records are upserted in batches of 500. Re-running the import keeps existing records that are absent from the package. No RajaOngkir account or external request is used during seeding or checkout. Postal codes may be missing and can be entered manually.

GET /api/v1/regions/provinces starts the hierarchy. Pass province_code to /regions/regencies, regency_code to /regions/districts, and district_code to /regions/villages under /api/v1. Each lookup accepts keywords.

## Product and category images

Admin create and edit requests accept either an image file in the multipart field `image` (JPEG, PNG or WebP up to 5 MB) or a public HTTP(S) link in `image_url`. Omit both to keep the current image. Remote images are loaded directly by browsers. Local filenames are resolved relative to /image/.

## Demo products

Run `npm run seed:catalog` first if the starter categories and tags are missing. Then run `npm run seed:products` to add 20 sample dishes and drinks from `src/database/product.data.ts`. The script resolves category and tag names before writing products. Existing products with matching names are skipped case-insensitively. Renaming or deleting a starter product allows its original name to be inserted again. Images use public Unsplash links and are not copied to local storage.
