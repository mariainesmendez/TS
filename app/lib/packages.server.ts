import { and, asc, desc, eq, like, or, sql, inArray } from "drizzle-orm";
import { getDb } from "~/db/client";
import { packages, vendors, packageOptions, availability, packageImages } from "~/db/schema";
import { withCoverImageUrl } from "~/lib/images.server";

export type PackageFilters = {
  destination?: string;
  category?: string;
  subcategory?: string;
};

function packageFilterConditions(filters: PackageFilters) {
  const conditions = [eq(packages.status, "published")];
  if (filters.destination) {
    conditions.push(eq(packages.destination, filters.destination));
  }
  if (filters.category) {
    conditions.push(eq(packages.category, filters.category));
  }
  if (filters.subcategory) {
    conditions.push(eq(packages.subcategory, filters.subcategory));
  }
  return conditions;
}

export async function listPackages(filters: PackageFilters = {}) {
  const db = getDb();
  const rows = await db
    .select()
    .from(packages)
    .where(and(...packageFilterConditions(filters)))
    .orderBy(desc(packages.createdAt))
    .limit(24);
  return withCoverImageUrl(rows);
}

// Used for homepage region tiles ("42 packages") — a real count, not capped
// at listPackages' 24-row display limit.
export async function countPackages(filters: PackageFilters = {}) {
  const db = getDb();
  const [row] = await db
    .select({ count: sql<number>`count(*)` })
    .from(packages)
    .where(and(...packageFilterConditions(filters)));
  return row?.count ?? 0;
}

// Preserves the order of `ids` (most-recently-viewed first) — see the
// "recently viewed" cookie set in packages.$slug.tsx.
export async function getPackagesByIds(ids: string[]) {
  if (ids.length === 0) return [];
  const db = getDb();
  const rows = await db
    .select()
    .from(packages)
    .where(and(eq(packages.status, "published"), inArray(packages.id, ids)));
  const withImages = await withCoverImageUrl(rows);
  const byId = new Map(withImages.map((p) => [p.id, p]));
  return ids.map((id) => byId.get(id)).filter((p): p is NonNullable<typeof p> => !!p);
}

// Loose keyword match used by the taxonomy landing pages (/nepal/:slug) —
// those entries aren't foreign-keyed to packages, so this matches on title,
// destination, category, or subcategory containing the taxonomy entry's name.
export async function searchPackagesByKeyword(keyword: string) {
  const db = getDb();
  const pattern = `%${keyword}%`;
  const rows = await db
    .select()
    .from(packages)
    .where(
      and(
        eq(packages.status, "published"),
        or(
          like(packages.title, pattern),
          like(packages.destination, pattern),
          like(packages.category, pattern),
          like(packages.subcategory, pattern),
        ),
      ),
    )
    .orderBy(desc(packages.createdAt))
    .limit(24);
  return withCoverImageUrl(rows);
}

export async function getPackageBySlug(slug: string) {
  const db = getDb();
  const pkg = await db.query.packages.findFirst({
    where: (p, { eq }) => eq(p.slug, slug),
  });
  if (!pkg) return null;

  const [vendor, options, gallery] = await Promise.all([
    db.query.vendors.findFirst({ where: eq(vendors.id, pkg.vendorId) }),
    db
      .select()
      .from(packageOptions)
      .where(
        and(
          eq(packageOptions.packageId, pkg.id),
          eq(packageOptions.isActive, true),
        ),
      ),
    db
      .select()
      .from(packageImages)
      .where(eq(packageImages.packageId, pkg.id))
      .orderBy(asc(packageImages.position)),
  ]);

  const optionIds = options.map((o) => o.id);
  const slots = optionIds.length
    ? await db.query.availability.findMany({
        where: (a, { inArray }) => inArray(a.packageOptionId, optionIds),
      })
    : [];

  return { package: pkg, vendor, options, availability: slots, gallery };
}

/**
 * Keeps the auto-generated "Per Person" booking option in sync with a package's
 * base price. Packages need at least one active packageOptions row to be
 * bookable, so setting basePriceCents alone isn't enough to make a package
 * bookable — this is what wires the two together when a price is set via the
 * admin/vendor edit forms. Only acts on packages with no options yet (or ones
 * it already manages) — packages with curated option tiers (e.g. Adult/Child)
 * are left untouched rather than getting a redundant extra option.
 */
export async function syncStandardPackageOption(
  packageId: string,
  priceCents: number,
  currency: string,
) {
  const db = getDb();
  const optionId = `opt_${packageId}_std`;
  const existingOptions = await db
    .select({ id: packageOptions.id })
    .from(packageOptions)
    .where(eq(packageOptions.packageId, packageId));
  const managed = existingOptions.find((o) => o.id === optionId);
  if (existingOptions.length > 0 && !managed) return;

  if (priceCents > 0) {
    if (managed) {
      await db
        .update(packageOptions)
        .set({ priceCents, currency, isActive: true })
        .where(eq(packageOptions.id, optionId));
    } else {
      await db.insert(packageOptions).values({
        id: optionId,
        packageId,
        name: "Per Person",
        priceCents,
        currency,
        maxPax: 10,
        isActive: true,
      });
    }
  } else {
    await db.update(packageOptions).set({ isActive: false }).where(eq(packageOptions.id, optionId));
  }
}

/** Replaces a package's gallery with the given object keys, in order. */
export async function setPackageGallery(packageId: string, objectKeys: string[]) {
  const db = getDb();
  await db.delete(packageImages).where(eq(packageImages.packageId, packageId));
  if (objectKeys.length === 0) return;
  await db.insert(packageImages).values(
    objectKeys.map((objectKey, position) => ({
      id: crypto.randomUUID(),
      packageId,
      objectKey,
      position,
    })),
  );
}
