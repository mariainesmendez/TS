import { desc, eq, sql } from "drizzle-orm";
import { getDb } from "~/db/client";
import { vendors, packages, bookings, user, guides } from "~/db/schema";
import { requireUserOrRedirect } from "~/lib/session.server";

export async function requireAdmin(request: Request) {
  const sessionUser = await requireUserOrRedirect(request);
  if (sessionUser.role !== "admin") {
    throw new Response("Forbidden", { status: 403 });
  }
  return sessionUser;
}

export async function getAdminStats() {
  const db = getDb();
  const [[vendorCount], [pendingVendorCount], [packageCount], [bookingCount]] =
    await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(vendors),
      db
        .select({ count: sql<number>`count(*)` })
        .from(vendors)
        .where(eq(vendors.status, "pending")),
      db.select({ count: sql<number>`count(*)` }).from(packages),
      db.select({ count: sql<number>`count(*)` }).from(bookings),
    ]);

  return {
    vendorCount: vendorCount.count,
    pendingVendorCount: pendingVendorCount.count,
    packageCount: packageCount.count,
    bookingCount: bookingCount.count,
  };
}

export async function listAllVendors() {
  const db = getDb();
  return db
    .select({
      id: vendors.id,
      businessName: vendors.businessName,
      slug: vendors.slug,
      contactEmail: vendors.contactEmail,
      status: vendors.status,
      commissionRateBps: vendors.commissionRateBps,
      createdAt: vendors.createdAt,
      ownerEmail: user.email,
    })
    .from(vendors)
    .innerJoin(user, eq(user.id, vendors.userId))
    .orderBy(desc(vendors.createdAt));
}

export async function updateVendorStatus(
  vendorId: string,
  status: "approved" | "suspended" | "rejected" | "pending",
) {
  const db = getDb();
  await db
    .update(vendors)
    .set({ status, updatedAt: new Date() })
    .where(eq(vendors.id, vendorId));
}

export async function updateVendorCommission(vendorId: string, bps: number) {
  const db = getDb();
  await db
    .update(vendors)
    .set({ commissionRateBps: bps, updatedAt: new Date() })
    .where(eq(vendors.id, vendorId));
}

export async function listAllPackagesForModeration() {
  const db = getDb();
  return db
    .select({
      id: packages.id,
      title: packages.title,
      slug: packages.slug,
      destination: packages.destination,
      status: packages.status,
      basePriceCents: packages.basePriceCents,
      currency: packages.currency,
      vendorName: vendors.businessName,
    })
    .from(packages)
    .innerJoin(vendors, eq(vendors.id, packages.vendorId))
    .orderBy(desc(packages.createdAt));
}

export async function adminSetPackageStatus(
  packageId: string,
  status: "draft" | "published" | "archived",
) {
  const db = getDb();
  await db
    .update(packages)
    .set({ status, updatedAt: new Date() })
    .where(eq(packages.id, packageId));
}

export async function listAllBookings() {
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
      vendorName: vendors.businessName,
    })
    .from(bookings)
    .innerJoin(packages, eq(packages.id, bookings.packageId))
    .innerJoin(vendors, eq(vendors.id, packages.vendorId))
    .orderBy(desc(bookings.createdAt))
    .limit(200);
}

export async function listGuidesForModeration() {
  const db = getDb();
  return db.select().from(guides).orderBy(desc(guides.createdAt));
}

export async function adminSetGuideStatus(
  guideId: string,
  status: "pending" | "approved" | "rejected",
) {
  const db = getDb();
  await db
    .update(guides)
    .set({ status, updatedAt: new Date() })
    .where(eq(guides.id, guideId));
}

export async function adminSetBookingStatus(
  bookingId: string,
  status: "pending" | "confirmed" | "cancelled" | "completed" | "refunded",
) {
  const db = getDb();
  await db
    .update(bookings)
    .set({ status, updatedAt: new Date() })
    .where(eq(bookings.id, bookingId));
}
