import { and, asc, desc, eq, sql } from "drizzle-orm";
import { redirect } from "react-router";
import { getDb } from "~/db/client";
import {
  vendors,
  packages,
  packageOptions,
  packageImages,
  bookings,
  user,
} from "~/db/schema";
import { requireUserOrRedirect } from "~/lib/session.server";

/** For vendor-area loaders/actions: requires sign-in AND an approved-or-pending vendor profile. */
export async function requireVendor(request: Request) {
  const sessionUser = await requireUserOrRedirect(request);
  const vendor = await getVendorByUserId(sessionUser.id);
  if (!vendor) {
    throw redirect("/vendor");
  }
  return { user: sessionUser, vendor };
}

export async function getVendorByUserId(userId: string) {
  const db = getDb();
  return db.query.vendors.findFirst({
    where: eq(vendors.userId, userId),
  });
}

export async function createVendorApplication(input: {
  userId: string;
  businessName: string;
  slug: string;
  contactEmail: string;
  contactPhone?: string;
  country?: string;
  description?: string;
}) {
  const db = getDb();
  const id = crypto.randomUUID();
  const now = new Date();

  await db.insert(vendors).values({
    id,
    userId: input.userId,
    businessName: input.businessName,
    slug: input.slug,
    description: input.description,
    contactEmail: input.contactEmail,
    contactPhone: input.contactPhone,
    country: input.country,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  });

  // Elevate the account to the vendor role. This is a trusted, server-only
  // transition triggered by the applicant themselves — not a client-supplied
  // role (Better Auth's `role` field has `input: false` on signup).
  await db.update(user).set({ role: "vendor" }).where(eq(user.id, input.userId));

  return id;
}

export async function listVendorPackages(vendorId: string) {
  const db = getDb();
  return db
    .select()
    .from(packages)
    .where(eq(packages.vendorId, vendorId))
    .orderBy(desc(packages.createdAt));
}

export async function getVendorPackage(vendorId: string, packageId: string) {
  const db = getDb();
  const pkg = await db.query.packages.findFirst({
    where: and(eq(packages.id, packageId), eq(packages.vendorId, vendorId)),
  });
  if (!pkg) return null;

  const [options, gallery] = await Promise.all([
    db.select().from(packageOptions).where(eq(packageOptions.packageId, packageId)),
    db
      .select()
      .from(packageImages)
      .where(eq(packageImages.packageId, packageId))
      .orderBy(asc(packageImages.position)),
  ]);

  return { package: pkg, options, gallery };
}

export async function createVendorPackage(input: {
  vendorId: string;
  slug: string;
  title: string;
  summary?: string;
  description?: string;
  destination: string;
  category: string;
  subcategory?: string;
  coverImageKey?: string;
  basePriceCents: number;
  currency?: string;
  duration?: string;
  highlights?: string;
  itinerary?: string;
  costIncludes?: string;
  costExcludes?: string;
  overviewFacts?: string;
  faqs?: string;
  extraServices?: string;
}) {
  const db = getDb();
  const id = crypto.randomUUID();
  const now = new Date();
  const currency = input.currency ?? "USD";

  await db.insert(packages).values({
    id,
    vendorId: input.vendorId,
    slug: input.slug,
    title: input.title,
    summary: input.summary,
    description: input.description,
    destination: input.destination,
    category: input.category,
    subcategory: input.subcategory,
    coverImageKey: input.coverImageKey,
    basePriceCents: input.basePriceCents,
    currency,
    duration: input.duration,
    highlights: input.highlights,
    itinerary: input.itinerary,
    costIncludes: input.costIncludes,
    costExcludes: input.costExcludes,
    overviewFacts: input.overviewFacts,
    faqs: input.faqs,
    extraServices: input.extraServices,
    status: "draft",
    createdAt: now,
    updatedAt: now,
  });

  // Every package needs at least one bookable option; seed a default one
  // matching the base price so it's immediately bookable once published.
  await db.insert(packageOptions).values({
    id: crypto.randomUUID(),
    packageId: id,
    name: "Standard",
    priceCents: input.basePriceCents,
    currency,
    maxPax: 10,
    isActive: true,
  });

  return id;
}

export async function updateVendorPackage(
  vendorId: string,
  packageId: string,
  input: Partial<{
    title: string;
    summary: string;
    description: string;
    destination: string;
    category: string;
    subcategory: string;
    coverImageKey: string;
    basePriceCents: number;
    duration: string;
    highlights: string;
    itinerary: string;
    costIncludes: string;
    costExcludes: string;
    overviewFacts: string;
    faqs: string;
    extraServices: string;
    status: "draft" | "published" | "archived";
  }>,
) {
  const db = getDb();
  await db
    .update(packages)
    .set({ ...input, updatedAt: new Date() })
    .where(and(eq(packages.id, packageId), eq(packages.vendorId, vendorId)));
}

export async function listVendorBookings(vendorId: string) {
  const db = getDb();
  return db
    .select({
      id: bookings.id,
      voucherCode: bookings.voucherCode,
      travelDate: bookings.travelDate,
      pax: bookings.pax,
      totalCents: bookings.totalCents,
      currency: bookings.currency,
      status: bookings.status,
      customerName: bookings.customerName,
      customerEmail: bookings.customerEmail,
      createdAt: bookings.createdAt,
      packageTitle: packages.title,
    })
    .from(bookings)
    .innerJoin(packages, eq(packages.id, bookings.packageId))
    .where(eq(packages.vendorId, vendorId))
    .orderBy(desc(bookings.createdAt))
    .limit(100);
}

export async function getVendorStats(vendorId: string) {
  const db = getDb();
  const [[packageCount], [publishedCount], [bookingCount], [pendingBookingCount], [revenue]] =
    await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(packages).where(eq(packages.vendorId, vendorId)),
      db
        .select({ count: sql<number>`count(*)` })
        .from(packages)
        .where(and(eq(packages.vendorId, vendorId), eq(packages.status, "published"))),
      db
        .select({ count: sql<number>`count(*)` })
        .from(bookings)
        .innerJoin(packages, eq(packages.id, bookings.packageId))
        .where(eq(packages.vendorId, vendorId)),
      db
        .select({ count: sql<number>`count(*)` })
        .from(bookings)
        .innerJoin(packages, eq(packages.id, bookings.packageId))
        .where(and(eq(packages.vendorId, vendorId), eq(bookings.status, "pending"))),
      db
        .select({ total: sql<number>`coalesce(sum(${bookings.totalCents}), 0)` })
        .from(bookings)
        .innerJoin(packages, eq(packages.id, bookings.packageId))
        .where(
          and(
            eq(packages.vendorId, vendorId),
            sql`${bookings.status} in ('confirmed', 'completed')`,
          ),
        ),
    ]);

  return {
    packageCount: packageCount.count,
    publishedCount: publishedCount.count,
    bookingCount: bookingCount.count,
    pendingBookingCount: pendingBookingCount.count,
    totalRevenueCents: revenue.total,
  };
}

/** Confirmed/completed booking revenue for this vendor for each of the last 6 calendar months. */
export async function getVendorRevenueSeries(vendorId: string) {
  const db = getDb();
  const rows = await db
    .select({ createdAt: bookings.createdAt, totalCents: bookings.totalCents })
    .from(bookings)
    .innerJoin(packages, eq(packages.id, bookings.packageId))
    .where(
      and(eq(packages.vendorId, vendorId), sql`${bookings.status} in ('confirmed', 'completed')`),
    );

  const months: { key: string; label: string }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: d.toLocaleString("en-US", { month: "short" }),
    });
  }

  const totals = new Map(months.map((m) => [m.key, 0]));
  for (const row of rows) {
    const d = row.createdAt;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    if (totals.has(key)) {
      totals.set(key, (totals.get(key) ?? 0) + row.totalCents);
    }
  }

  return months.map((m) => ({ label: m.label, value: (totals.get(m.key) ?? 0) / 100 }));
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
