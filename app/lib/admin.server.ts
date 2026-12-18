import { asc, desc, eq, sql } from "drizzle-orm";
import { getDb } from "~/db/client";
import {
  vendors,
  packages,
  packageOptions,
  packageImages,
  bookings,
  user,
  guides,
  vehicles,
  vehicleInquiries,
  guideInquiries,
  hotels,
  hotelInquiries,
  flightInquiries,
} from "~/db/schema";
import { requireUserOrRedirect } from "~/lib/session.server";
import { withCoverImageUrl } from "~/lib/images.server";

export async function requireAdmin(request: Request) {
  const sessionUser = await requireUserOrRedirect(request);
  if (sessionUser.role !== "admin") {
    throw new Response("Forbidden", { status: 403 });
  }
  return sessionUser;
}

export async function getAdminStats() {
  const db = getDb();
  const [
    [vendorCount],
    [pendingVendorCount],
    [packageCount],
    [bookingCount],
    [userCount],
    [revenue],
    [newBookingsThisMonth],
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(vendors),
    db
      .select({ count: sql<number>`count(*)` })
      .from(vendors)
      .where(eq(vendors.status, "pending")),
    db.select({ count: sql<number>`count(*)` }).from(packages),
    db.select({ count: sql<number>`count(*)` }).from(bookings),
    db.select({ count: sql<number>`count(*)` }).from(user),
    db
      .select({ total: sql<number>`coalesce(sum(${bookings.totalCents}), 0)` })
      .from(bookings)
      .where(sql`${bookings.status} in ('confirmed', 'completed')`),
    db
      .select({ count: sql<number>`count(*)` })
      .from(bookings)
      .where(sql`strftime('%Y-%m', ${bookings.createdAt}, 'unixepoch') = strftime('%Y-%m', 'now')`),
  ]);

  return {
    vendorCount: vendorCount.count,
    pendingVendorCount: pendingVendorCount.count,
    packageCount: packageCount.count,
    bookingCount: bookingCount.count,
    userCount: userCount.count,
    totalRevenueCents: revenue.total,
    newBookingsThisMonth: newBookingsThisMonth.count,
  };
}

/** Confirmed/completed booking revenue for each of the last 6 calendar months. */
export async function getMonthlyRevenueSeries() {
  const db = getDb();
  const rows = await db
    .select({ createdAt: bookings.createdAt, totalCents: bookings.totalCents })
    .from(bookings)
    .where(sql`${bookings.status} in ('confirmed', 'completed')`);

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

export async function getBookingStatusBreakdown() {
  const db = getDb();
  const rows = await db
    .select({ status: bookings.status, count: sql<number>`count(*)` })
    .from(bookings)
    .groupBy(bookings.status);
  return rows;
}

export async function getPackageCategoryBreakdown() {
  const db = getDb();
  return db
    .select({ category: packages.category, count: sql<number>`count(*)` })
    .from(packages)
    .groupBy(packages.category)
    .orderBy(desc(sql`count(*)`));
}

export async function listLatestBookings(limit = 5) {
  const db = getDb();
  const rows = await db
    .select({
      id: bookings.id,
      voucherCode: bookings.voucherCode,
      travelDate: bookings.travelDate,
      totalCents: bookings.totalCents,
      currency: bookings.currency,
      status: bookings.status,
      customerName: bookings.customerName,
      createdAt: bookings.createdAt,
      packageTitle: packages.title,
      coverImageKey: packages.coverImageKey,
    })
    .from(bookings)
    .innerJoin(packages, eq(packages.id, bookings.packageId))
    .orderBy(desc(bookings.createdAt))
    .limit(limit);
  return withCoverImageUrl(rows);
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

export async function getVendorById(vendorId: string) {
  const db = getDb();
  return db.query.vendors.findFirst({ where: eq(vendors.id, vendorId) });
}

export async function adminUpdateVendor(
  vendorId: string,
  input: Partial<{
    businessName: string;
    slug: string;
    contactEmail: string;
    contactPhone: string;
    country: string;
    description: string;
  }>,
) {
  const db = getDb();
  await db
    .update(vendors)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(vendors.id, vendorId));
}

export async function getPackageById(packageId: string) {
  const db = getDb();
  const pkg = await db.query.packages.findFirst({ where: eq(packages.id, packageId) });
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

export async function adminUpdatePackage(
  packageId: string,
  input: Partial<{
    title: string;
    slug: string;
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
    .where(eq(packages.id, packageId));
}

export async function getGuideById(guideId: string) {
  const db = getDb();
  return db.query.guides.findFirst({ where: eq(guides.id, guideId) });
}

export async function adminUpdateGuide(
  guideId: string,
  input: Partial<{
    name: string;
    slug: string;
    type: "guide" | "porter" | "guide_porter";
    category: "tour_guide" | "trekking_guide" | "climbing_guide";
    gender: "male" | "female";
    bio: string;
    languages: string;
    expertise: string;
    yearsExperience: number;
    photoKey: string;
    contactEmail: string;
    contactPhone: string;
  }>,
) {
  const db = getDb();
  await db
    .update(guides)
    .set({ ...input, updatedAt: new Date() })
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

export async function listVehicleInquiries() {
  const db = getDb();
  return db
    .select({
      id: vehicleInquiries.id,
      customerName: vehicleInquiries.customerName,
      customerEmail: vehicleInquiries.customerEmail,
      customerPhone: vehicleInquiries.customerPhone,
      travelDate: vehicleInquiries.travelDate,
      pax: vehicleInquiries.pax,
      message: vehicleInquiries.message,
      status: vehicleInquiries.status,
      createdAt: vehicleInquiries.createdAt,
      vehicleTitle: vehicles.title,
    })
    .from(vehicleInquiries)
    .innerJoin(vehicles, eq(vehicles.id, vehicleInquiries.vehicleId))
    .orderBy(desc(vehicleInquiries.createdAt))
    .limit(200);
}

export async function adminSetVehicleInquiryStatus(
  inquiryId: string,
  status: "pending" | "contacted" | "closed",
) {
  const db = getDb();
  await db.update(vehicleInquiries).set({ status }).where(eq(vehicleInquiries.id, inquiryId));
}

export async function listGuideInquiries() {
  const db = getDb();
  return db
    .select({
      id: guideInquiries.id,
      customerName: guideInquiries.customerName,
      customerEmail: guideInquiries.customerEmail,
      customerPhone: guideInquiries.customerPhone,
      tripDate: guideInquiries.tripDate,
      message: guideInquiries.message,
      status: guideInquiries.status,
      createdAt: guideInquiries.createdAt,
      guideName: guides.name,
    })
    .from(guideInquiries)
    .innerJoin(guides, eq(guides.id, guideInquiries.guideId))
    .orderBy(desc(guideInquiries.createdAt))
    .limit(200);
}

export async function adminSetGuideInquiryStatus(
  inquiryId: string,
  status: "pending" | "contacted" | "closed",
) {
  const db = getDb();
  await db.update(guideInquiries).set({ status }).where(eq(guideInquiries.id, inquiryId));
}

export async function listHotelInquiries() {
  const db = getDb();
  return db
    .select({
      id: hotelInquiries.id,
      customerName: hotelInquiries.customerName,
      customerEmail: hotelInquiries.customerEmail,
      customerPhone: hotelInquiries.customerPhone,
      checkIn: hotelInquiries.checkIn,
      checkOut: hotelInquiries.checkOut,
      guests: hotelInquiries.guests,
      message: hotelInquiries.message,
      status: hotelInquiries.status,
      createdAt: hotelInquiries.createdAt,
      hotelName: hotels.name,
    })
    .from(hotelInquiries)
    .innerJoin(hotels, eq(hotels.id, hotelInquiries.hotelId))
    .orderBy(desc(hotelInquiries.createdAt))
    .limit(200);
}

export async function adminSetHotelInquiryStatus(
  inquiryId: string,
  status: "pending" | "contacted" | "closed",
) {
  const db = getDb();
  await db.update(hotelInquiries).set({ status }).where(eq(hotelInquiries.id, inquiryId));
}

export async function listFlightInquiries() {
  const db = getDb();
  return db
    .select()
    .from(flightInquiries)
    .orderBy(desc(flightInquiries.createdAt))
    .limit(200);
}

export async function adminSetFlightInquiryStatus(
  inquiryId: string,
  status: "pending" | "contacted" | "closed",
) {
  const db = getDb();
  await db.update(flightInquiries).set({ status }).where(eq(flightInquiries.id, inquiryId));
}

// Every signed-up account lives in this one list — customers, vendors, and
// admins alike (community posters included, since they're just customers
// who posted a question; there's no separate "community user" type).
export async function listAllUsers() {
  const db = getDb();
  return db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    })
    .from(user)
    .orderBy(desc(user.createdAt))
    .limit(300);
}

export async function adminUpdateUser(
  userId: string,
  input: { name: string; role: "customer" | "vendor" | "admin" },
) {
  const db = getDb();
  await db
    .update(user)
    .set({ name: input.name, role: input.role, updatedAt: new Date() })
    .where(eq(user.id, userId));
}
