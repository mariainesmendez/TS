import { and, desc, eq } from "drizzle-orm";
import { getDb } from "~/db/client";
import { packages, vendors, packageOptions, availability } from "~/db/schema";

export type PackageFilters = {
  destination?: string;
  category?: string;
  subcategory?: string;
};

export async function listPackages(filters: PackageFilters = {}) {
  const db = getDb();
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

  return db
    .select()
    .from(packages)
    .where(and(...conditions))
    .orderBy(desc(packages.createdAt))
    .limit(24);
}

export async function getPackageBySlug(slug: string) {
  const db = getDb();
  const pkg = await db.query.packages.findFirst({
    where: (p, { eq }) => eq(p.slug, slug),
  });
  if (!pkg) return null;

  const [vendor, options] = await Promise.all([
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
  ]);

  const optionIds = options.map((o) => o.id);
  const slots = optionIds.length
    ? await db.query.availability.findMany({
        where: (a, { inArray }) => inArray(a.packageOptionId, optionIds),
      })
    : [];

  return { package: pkg, vendor, options, availability: slots };
}
