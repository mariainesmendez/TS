import { and, desc, eq, sql } from "drizzle-orm";
import { getDb } from "~/db/client";
import { reviews, bookings, packages, user } from "~/db/schema";

export async function listReviewsForPackage(packageId: string) {
  const db = getDb();
  return db
    .select({
      id: reviews.id,
      rating: reviews.rating,
      title: reviews.title,
      body: reviews.body,
      vendorReply: reviews.vendorReply,
      createdAt: reviews.createdAt,
      authorName: user.name,
    })
    .from(reviews)
    .innerJoin(user, eq(user.id, reviews.userId))
    .where(eq(reviews.packageId, packageId))
    .orderBy(desc(reviews.createdAt));
}

/** A completed booking of this package by this user that has no review yet. */
export async function getReviewableBooking(userId: string, packageId: string) {
  const db = getDb();
  const completed = await db.query.bookings.findFirst({
    where: and(
      eq(bookings.userId, userId),
      eq(bookings.packageId, packageId),
      eq(bookings.status, "completed"),
    ),
  });
  if (!completed) return null;

  const existingReview = await db.query.reviews.findFirst({
    where: eq(reviews.bookingId, completed.id),
  });
  if (existingReview) return null;

  return completed;
}

export async function createReview(input: {
  packageId: string;
  bookingId: string;
  userId: string;
  rating: number;
  title?: string;
  body?: string;
}) {
  const db = getDb();
  const id = crypto.randomUUID();

  await db.insert(reviews).values({
    id,
    packageId: input.packageId,
    bookingId: input.bookingId,
    userId: input.userId,
    rating: input.rating,
    title: input.title,
    body: input.body,
    createdAt: new Date(),
  });

  const [{ avg, count }] = await db
    .select({
      avg: sql<number>`avg(${reviews.rating})`,
      count: sql<number>`count(*)`,
    })
    .from(reviews)
    .where(eq(reviews.packageId, input.packageId));

  await db
    .update(packages)
    .set({ ratingAvg: Math.round(avg * 100), ratingCount: count })
    .where(eq(packages.id, input.packageId));

  return id;
}
