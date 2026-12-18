import { sqliteTable, text, integer, index, unique } from "drizzle-orm/sqlite-core";
import { user } from "./auth";

export const COMMUNITY_CATEGORIES = [
  "trekking",
  "visa-permits",
  "transport",
  "accommodation",
  "food-culture",
  "safety",
  "general",
] as const;

// Open Q&A forum, posted and published immediately (no pre-moderation,
// unlike the review-style `comments` table) — admins can remove a bad post
// after the fact via `status`.
export const communityPosts = sqliteTable(
  "community_posts",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    authorId: text("author_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    body: text("body").notNull(),
    category: text("category", { enum: COMMUNITY_CATEGORIES }).notNull().default("general"),
    viewCount: integer("view_count").notNull().default(0),
    answerCount: integer("answer_count").notNull().default(0),
    upvoteCount: integer("upvote_count").notNull().default(0),
    status: text("status", { enum: ["published", "removed"] }).notNull().default("published"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [
    index("community_posts_category_idx").on(table.category),
    index("community_posts_status_idx").on(table.status),
    index("community_posts_author_idx").on(table.authorId),
  ],
);

export const communityReplies = sqliteTable(
  "community_replies",
  {
    id: text("id").primaryKey(),
    postId: text("post_id")
      .notNull()
      .references(() => communityPosts.id, { onDelete: "cascade" }),
    authorId: text("author_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    upvoteCount: integer("upvote_count").notNull().default(0),
    isBestAnswer: integer("is_best_answer", { mode: "boolean" }).notNull().default(false),
    status: text("status", { enum: ["published", "removed"] }).notNull().default("published"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("community_replies_post_idx").on(table.postId)],
);

export const communityVotes = sqliteTable(
  "community_votes",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    targetType: text("target_type", { enum: ["post", "reply"] }).notNull(),
    targetId: text("target_id").notNull(),
    value: integer("value").notNull(), // 1 (upvote) — only upvotes, like most Q&A forums
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [
    index("community_votes_target_idx").on(table.targetType, table.targetId),
    unique("community_votes_user_target_unique").on(
      table.userId,
      table.targetType,
      table.targetId,
    ),
  ],
);
