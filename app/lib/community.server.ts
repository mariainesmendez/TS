import { and, desc, eq, sql, inArray } from "drizzle-orm";
import { getDb } from "~/db/client";
import { communityPosts, communityReplies, communityVotes, user } from "~/db/schema";
import { slugify } from "~/lib/vendor.server";
import type { CommunityCategory } from "~/lib/community";

async function uniquePostSlug(title: string) {
  const db = getDb();
  const base = slugify(title) || "question";
  let slug = base;
  let suffix = 1;
  while (await db.query.communityPosts.findFirst({ where: eq(communityPosts.slug, slug) })) {
    suffix += 1;
    slug = `${base}-${suffix}`;
  }
  return slug;
}

export async function listCommunityPosts(input: {
  category?: CommunityCategory;
  q?: string;
  sort?: "new" | "top";
  limit?: number;
}) {
  const db = getDb();
  const limit = input.limit ?? 30;

  const conditions = [eq(communityPosts.status, "published")];
  if (input.category) conditions.push(eq(communityPosts.category, input.category));
  if (input.q) conditions.push(sql`${communityPosts.title} LIKE ${`%${input.q}%`}`);

  return db
    .select({
      id: communityPosts.id,
      slug: communityPosts.slug,
      title: communityPosts.title,
      body: communityPosts.body,
      category: communityPosts.category,
      answerCount: communityPosts.answerCount,
      upvoteCount: communityPosts.upvoteCount,
      viewCount: communityPosts.viewCount,
      createdAt: communityPosts.createdAt,
      authorName: user.name,
    })
    .from(communityPosts)
    .innerJoin(user, eq(user.id, communityPosts.authorId))
    .where(and(...conditions))
    .orderBy(
      input.sort === "top"
        ? desc(communityPosts.upvoteCount)
        : desc(communityPosts.createdAt),
    )
    .limit(limit);
}

export async function getCommunityPostBySlug(slug: string) {
  const db = getDb();
  const rows = await db
    .select({
      id: communityPosts.id,
      slug: communityPosts.slug,
      title: communityPosts.title,
      body: communityPosts.body,
      category: communityPosts.category,
      answerCount: communityPosts.answerCount,
      upvoteCount: communityPosts.upvoteCount,
      viewCount: communityPosts.viewCount,
      createdAt: communityPosts.createdAt,
      authorId: communityPosts.authorId,
      authorName: user.name,
    })
    .from(communityPosts)
    .innerJoin(user, eq(user.id, communityPosts.authorId))
    .where(and(eq(communityPosts.slug, slug), eq(communityPosts.status, "published")))
    .limit(1);
  return rows[0] ?? null;
}

export async function countCommunityPostsByCategory() {
  const db = getDb();
  const rows = await db
    .select({ category: communityPosts.category, count: sql<number>`count(*)` })
    .from(communityPosts)
    .where(eq(communityPosts.status, "published"))
    .groupBy(communityPosts.category);
  return new Map(rows.map((r) => [r.category, r.count]));
}

export async function incrementPostViewCount(postId: string) {
  const db = getDb();
  await db
    .update(communityPosts)
    .set({ viewCount: sql`${communityPosts.viewCount} + 1` })
    .where(eq(communityPosts.id, postId));
}

export async function listRepliesForPost(postId: string) {
  const db = getDb();
  return db
    .select({
      id: communityReplies.id,
      body: communityReplies.body,
      upvoteCount: communityReplies.upvoteCount,
      isBestAnswer: communityReplies.isBestAnswer,
      createdAt: communityReplies.createdAt,
      authorName: user.name,
    })
    .from(communityReplies)
    .innerJoin(user, eq(user.id, communityReplies.authorId))
    .where(and(eq(communityReplies.postId, postId), eq(communityReplies.status, "published")))
    .orderBy(desc(communityReplies.isBestAnswer), desc(communityReplies.upvoteCount), communityReplies.createdAt);
}

export async function createCommunityPost(input: {
  authorId: string;
  title: string;
  body: string;
  category: CommunityCategory;
}) {
  const db = getDb();
  const id = crypto.randomUUID();
  const slug = await uniquePostSlug(input.title);
  const now = new Date();
  await db.insert(communityPosts).values({
    id,
    slug,
    authorId: input.authorId,
    title: input.title,
    body: input.body,
    category: input.category,
    createdAt: now,
    updatedAt: now,
  });
  return { id, slug };
}

export async function createCommunityReply(input: { postId: string; authorId: string; body: string }) {
  const db = getDb();
  const id = crypto.randomUUID();
  await db.insert(communityReplies).values({
    id,
    postId: input.postId,
    authorId: input.authorId,
    body: input.body,
    createdAt: new Date(),
  });
  await db
    .update(communityPosts)
    .set({ answerCount: sql`${communityPosts.answerCount} + 1`, updatedAt: new Date() })
    .where(eq(communityPosts.id, input.postId));
  return { id };
}

export async function markBestAnswer(input: { postId: string; replyId: string; requesterId: string }) {
  const db = getDb();
  const post = await db.query.communityPosts.findFirst({
    where: eq(communityPosts.id, input.postId),
  });
  if (!post || post.authorId !== input.requesterId) {
    throw new Response("Forbidden", { status: 403 });
  }
  await db
    .update(communityReplies)
    .set({ isBestAnswer: false })
    .where(eq(communityReplies.postId, input.postId));
  await db
    .update(communityReplies)
    .set({ isBestAnswer: true })
    .where(eq(communityReplies.id, input.replyId));
}

export async function listUserVotedTargetIds(
  userId: string,
  targetType: "post" | "reply",
  targetIds: string[],
) {
  if (targetIds.length === 0) return new Set<string>();
  const db = getDb();
  const rows = await db
    .select({ targetId: communityVotes.targetId })
    .from(communityVotes)
    .where(
      and(
        eq(communityVotes.userId, userId),
        eq(communityVotes.targetType, targetType),
        inArray(communityVotes.targetId, targetIds),
      ),
    );
  return new Set(rows.map((r) => r.targetId));
}

// --- Admin moderation (list/edit/add questions & answers, same user table) ---

export async function adminListCommunityPosts() {
  const db = getDb();
  return db
    .select({
      id: communityPosts.id,
      slug: communityPosts.slug,
      title: communityPosts.title,
      category: communityPosts.category,
      status: communityPosts.status,
      answerCount: communityPosts.answerCount,
      upvoteCount: communityPosts.upvoteCount,
      createdAt: communityPosts.createdAt,
      authorName: user.name,
      authorEmail: user.email,
    })
    .from(communityPosts)
    .innerJoin(user, eq(user.id, communityPosts.authorId))
    .orderBy(desc(communityPosts.createdAt))
    .limit(300);
}

export async function adminGetCommunityPostById(id: string) {
  const db = getDb();
  const post = await db.query.communityPosts.findFirst({ where: eq(communityPosts.id, id) });
  if (!post) return null;

  const replies = await db
    .select({
      id: communityReplies.id,
      body: communityReplies.body,
      isBestAnswer: communityReplies.isBestAnswer,
      status: communityReplies.status,
      createdAt: communityReplies.createdAt,
      authorName: user.name,
    })
    .from(communityReplies)
    .innerJoin(user, eq(user.id, communityReplies.authorId))
    .where(eq(communityReplies.postId, id))
    .orderBy(desc(communityReplies.createdAt));

  return { post, replies };
}

export async function adminSetCommunityPostStatus(id: string, status: "published" | "removed") {
  const db = getDb();
  await db
    .update(communityPosts)
    .set({ status, updatedAt: new Date() })
    .where(eq(communityPosts.id, id));
}

export async function adminUpdateCommunityPost(
  id: string,
  input: {
    title: string;
    slug: string;
    body: string;
    category: CommunityCategory;
    status: "published" | "removed";
  },
) {
  const db = getDb();
  await db
    .update(communityPosts)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(communityPosts.id, id));
}

export async function adminUpdateReply(id: string, body: string) {
  const db = getDb();
  await db.update(communityReplies).set({ body }).where(eq(communityReplies.id, id));
}

// Keeps the post's answerCount in sync with published replies, since
// removing a reply through the admin shouldn't leave a stale count (the
// count also feeds the QAPage schema's answerCount).
export async function adminSetReplyStatus(
  id: string,
  postId: string,
  status: "published" | "removed",
) {
  const db = getDb();
  await db.update(communityReplies).set({ status }).where(eq(communityReplies.id, id));
  const rows = await db
    .select({ count: sql<number>`count(*)` })
    .from(communityReplies)
    .where(and(eq(communityReplies.postId, postId), eq(communityReplies.status, "published")));
  await db
    .update(communityPosts)
    .set({ answerCount: rows[0]?.count ?? 0 })
    .where(eq(communityPosts.id, postId));
}

export async function toggleCommunityVote(input: {
  userId: string;
  targetType: "post" | "reply";
  targetId: string;
}) {
  const db = getDb();
  const existing = await db.query.communityVotes.findFirst({
    where: and(
      eq(communityVotes.userId, input.userId),
      eq(communityVotes.targetType, input.targetType),
      eq(communityVotes.targetId, input.targetId),
    ),
  });

  const table = input.targetType === "post" ? communityPosts : communityReplies;

  if (existing) {
    await db.delete(communityVotes).where(eq(communityVotes.id, existing.id));
    await db
      .update(table)
      .set({ upvoteCount: sql`${table.upvoteCount} - 1` })
      .where(eq(table.id, input.targetId));
    return { voted: false };
  }

  await db.insert(communityVotes).values({
    id: crypto.randomUUID(),
    userId: input.userId,
    targetType: input.targetType,
    targetId: input.targetId,
    value: 1,
    createdAt: new Date(),
  });
  await db
    .update(table)
    .set({ upvoteCount: sql`${table.upvoteCount} + 1` })
    .where(eq(table.id, input.targetId));
  return { voted: true };
}
