# Tripshor

Trip-packages marketplace (Klook-style) at tripshor.com.

## Stack (do not suggest alternatives that break these constraints)

- **Deploy target: Cloudflare Workers with static assets.** Not Pages, not Node.js, not any other host. One Worker (`workers/app.ts`) serves both the React Router SSR app and the Hono API.
- **Framework:** React Router v7 (SSR on), TypeScript.
- **UI:** Tailwind CSS v4 + shadcn/ui (Radix-based). Components live in `app/components/ui`; use `~/*` or `@/*` import aliases (both point at `app/*`).
- **API:** Hono, mounted at `/api/*` inside the same Worker (`workers/api/app.ts`). Keep handlers cheap — Workers Free gives 10ms CPU time per request.
- **Database:** Cloudflare D1 (SQLite) via Drizzle ORM. Schema lives in `app/db/schema/*`. Access it with `getDb()` from `app/db/client.ts`, which reads the `DB` binding via `cloudflare:workers`'s `env` — never pass D1 around manually.
- **Migrations:** `npx drizzle-kit generate` writes SQL to `drizzle/migrations/`. Apply with `wrangler d1 migrations apply <db-name>` (local: add `--local`), never with drizzle-kit's own `migrate` command.
- **Images:** Cloudflare R2. Store only the object key in D1 (e.g. `coverImageKey`), build the public URL at render time.
- **Cache/sessions:** Workers KV.
- **Auth:** Better Auth, backed by the `user`/`session`/`account`/`verification` tables in `app/db/schema/auth.ts`. Roles: `customer`, `vendor`, `admin`.
- **Payments:** Stripe/PayPal for international cards; Khalti/eSewa for Nepal.
- **No Node-only libraries.** Everything must run on `workerd`. Check before adding a dependency that needs `fs`, native bindings, or other Node APIs unavailable on Workers.

## Conventions

- Route loaders/actions get bindings via `import { env } from "cloudflare:workers"`, not via `context`/`AppLoadContext` threading.
- Money is stored as integer cents (`*_cents` columns), never floats.
- IDs are text (string) primary keys, not autoincrement integers.
- Add a D1 index (see `app/db/schema/packages.ts` for examples) for any column used in a `WHERE` on a listing/search page — D1 Free has a daily row-read cap.

## Commands

```bash
npm run dev        # local dev (wrangler-powered, bindings included)
npm run build       # production build
npm run deploy       # build + wrangler deploy
npx drizzle-kit generate   # generate a new migration after schema changes
```

## Bootstrapping an admin account

There's no UI to create an admin — `role` can only move customer → vendor
through the "become a vendor" flow. To make an existing account an admin,
sign up normally on the site, then run:

```bash
echo "UPDATE user SET role = 'admin' WHERE email = 'you@example.com';" \
  | npx wrangler d1 execute tripshor-db --remote --file=/dev/stdin
```

Drop `--remote` to do the same against the local dev database.
