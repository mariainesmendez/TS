import { eq, desc } from "drizzle-orm";
import { getDb } from "~/db/client";
import { bookings, packages } from "~/db/schema";

export async function listUserBookings(userId: string) {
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
      createdAt: bookings.createdAt,
      packageTitle: packages.title,
      packageSlug: packages.slug,
    })
    .from(bookings)
    .innerJoin(packages, eq(packages.id, bookings.packageId))
    .where(eq(bookings.userId, userId))
    .orderBy(desc(bookings.createdAt))
    .limit(50);
}
