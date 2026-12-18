import { eq, and, ne } from "drizzle-orm";
import type { SQLiteColumn, SQLiteTable } from "drizzle-orm/sqlite-core";
import { getDb } from "~/db/client";
import { slugify } from "~/lib/vendor.server";

// Normalizes an admin-entered slug and checks it isn't already used by a
// different row, so two listings never collide on the same public URL.
export async function resolveAdminSlug(
  table: SQLiteTable,
  idColumn: SQLiteColumn,
  slugColumn: SQLiteColumn,
  currentId: string,
  rawSlug: string,
): Promise<{ slug: string; error?: undefined } | { slug?: undefined; error: string }> {
  const slug = slugify(rawSlug);
  if (!slug) return { error: "Slug is required." };

  const db = getDb();
  const rows = await db
    .select({ id: idColumn })
    .from(table)
    .where(and(eq(slugColumn, slug), ne(idColumn, currentId)))
    .limit(1);

  if (rows.length > 0) return { error: "That slug is already used by another listing." };
  return { slug };
}
