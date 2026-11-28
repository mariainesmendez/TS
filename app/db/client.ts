import { env } from "cloudflare:workers";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

let _db: ReturnType<typeof drizzle<typeof schema>> | undefined;

// Lazily create a single Drizzle client bound to the Worker's D1 binding.
// Safe to import from both route loaders/actions and the Hono API.
export function getDb() {
  if (!_db) {
    _db = drizzle(env.DB, { schema });
  }
  return _db;
}

export type Db = ReturnType<typeof getDb>;
