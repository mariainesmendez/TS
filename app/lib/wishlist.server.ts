import { and, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "~/db/client";
import { wishlistItems, packages } from "~/db/schema";
import { withCoverImageUrl } from "~/lib/images.server";

export async function listWishlistedPackageIds(userId: string): Promise<Set<string>> {
  const db = getDb();
  const rows = await db
    .select({ packageId: wishlistItems.packageId })
    .from(wishlistItems)
    .where(eq(wishlistItems.userId, userId));
  return new Set(rows.map((r) => r.packageId));
}

export async function isPackageWishlisted(userId: string, packageId: string) {
  const db = getDb();
  const row = await db.query.wishlistItems.findFirst({
    where: and(eq(wishlistItems.userId, userId), eq(wishlistItems.packageId, packageId)),
  });
  return !!row;
}

export async function toggleWishlist(userId: string, packageId: string) {
  const db = getDb();
  const existing = await db.query.wishlistItems.findFirst({
    where: and(eq(wishlistItems.userId, userId), eq(wishlistItems.packageId, packageId)),
  });

  if (existing) {
    await db.delete(wishlistItems).where(eq(wishlistItems.id, existing.id));
    return { wishlisted: false };
  }

  await db.insert(wishlistItems).values({
    id: crypto.randomUUID(),
    userId,
    packageId,
    createdAt: new Date(),
  });
  return { wishlisted: true };
}

export async function listWishlistPackages(userId: string) {
  const db = getDb();
  const ids = await listWishlistedPackageIds(userId);
  if (ids.size === 0) return [];

  const rows = await db
    .select()
    .from(packages)
    .where(inArray(packages.id, [...ids]))
    .orderBy(desc(packages.createdAt));
  return withCoverImageUrl(rows);
}
