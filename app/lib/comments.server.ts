import { and, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "~/db/client";
import { comments, user, packages, vehicles, guides, hotels } from "~/db/schema";

export type CommentEntityType = "package" | "vehicle" | "guide" | "hotel";

const ENTITY_PATH: Record<CommentEntityType, string> = {
  package: "/packages",
  vehicle: "/transport",
  guide: "/guides",
  hotel: "/hotels",
};

export async function createComment(input: {
  entityType: CommentEntityType;
  entityId: string;
  userId: string;
  rating?: number;
  body: string;
}) {
  const db = getDb();
  await db.insert(comments).values({
    id: crypto.randomUUID(),
    entityType: input.entityType,
    entityId: input.entityId,
    userId: input.userId,
    rating: input.rating,
    body: input.body,
    status: "pending",
    createdAt: new Date(),
  });
}

export async function listApprovedComments(entityType: CommentEntityType, entityId: string) {
  const db = getDb();
  return db
    .select({
      id: comments.id,
      rating: comments.rating,
      body: comments.body,
      createdAt: comments.createdAt,
      userName: user.name,
    })
    .from(comments)
    .innerJoin(user, eq(user.id, comments.userId))
    .where(
      and(
        eq(comments.entityType, entityType),
        eq(comments.entityId, entityId),
        eq(comments.status, "approved"),
      ),
    )
    .orderBy(desc(comments.createdAt));
}

export async function listCommentsForAdmin() {
  const db = getDb();
  const rows = await db
    .select({
      id: comments.id,
      entityType: comments.entityType,
      entityId: comments.entityId,
      rating: comments.rating,
      body: comments.body,
      status: comments.status,
      createdAt: comments.createdAt,
      userName: user.name,
      userEmail: user.email,
    })
    .from(comments)
    .innerJoin(user, eq(user.id, comments.userId))
    .orderBy(desc(comments.createdAt))
    .limit(300);

  const idsByType: Record<CommentEntityType, string[]> = {
    package: [],
    vehicle: [],
    guide: [],
    hotel: [],
  };
  for (const r of rows) idsByType[r.entityType as CommentEntityType].push(r.entityId);

  const [packageRows, vehicleRows, guideRows, hotelRows] = await Promise.all([
    idsByType.package.length
      ? db.select({ id: packages.id, title: packages.title, slug: packages.slug }).from(packages).where(inArray(packages.id, idsByType.package))
      : Promise.resolve([]),
    idsByType.vehicle.length
      ? db.select({ id: vehicles.id, title: vehicles.title, slug: vehicles.slug }).from(vehicles).where(inArray(vehicles.id, idsByType.vehicle))
      : Promise.resolve([]),
    idsByType.guide.length
      ? db.select({ id: guides.id, title: guides.name, slug: guides.slug }).from(guides).where(inArray(guides.id, idsByType.guide))
      : Promise.resolve([]),
    idsByType.hotel.length
      ? db.select({ id: hotels.id, title: hotels.name, slug: hotels.slug }).from(hotels).where(inArray(hotels.id, idsByType.hotel))
      : Promise.resolve([]),
  ]);

  const titleMap = new Map<string, { title: string; slug: string | null }>();
  for (const r of packageRows) titleMap.set(`package:${r.id}`, { title: r.title, slug: r.slug });
  for (const r of vehicleRows) titleMap.set(`vehicle:${r.id}`, { title: r.title, slug: r.slug ?? null });
  for (const r of guideRows) titleMap.set(`guide:${r.id}`, { title: r.title, slug: r.slug });
  for (const r of hotelRows) titleMap.set(`hotel:${r.id}`, { title: r.title, slug: r.slug });

  return rows.map((r) => {
    const match = titleMap.get(`${r.entityType}:${r.entityId}`);
    return {
      ...r,
      entityTitle: match?.title ?? "(deleted)",
      entityHref: match?.slug ? `${ENTITY_PATH[r.entityType as CommentEntityType]}/${match.slug}` : null,
    };
  });
}

export async function adminSetCommentStatus(
  commentId: string,
  status: "pending" | "approved" | "rejected",
) {
  const db = getDb();
  await db.update(comments).set({ status }).where(eq(comments.id, commentId));
}
