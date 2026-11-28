import { defineConfig } from "drizzle-kit";

// Only used for `drizzle-kit generate` (schema -> SQL migration files).
// Migrations are applied with `wrangler d1 migrations apply`, not drizzle-kit,
// so no DB credentials are needed here.
export default defineConfig({
  dialect: "sqlite",
  schema: "./app/db/schema/index.ts",
  out: "./drizzle/migrations",
});
