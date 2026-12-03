import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";

export const journalCategories = sqliteTable("journal_categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const journalPosts = sqliteTable(
  "journal_posts",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    excerpt: text("excerpt"),
    content: text("content"), // HTML from the WYSIWYG editor
    featuredImageKey: text("featured_image_key"),
    categoryId: text("category_id").references(() => journalCategories.id),
    authorName: text("author_name"),
    status: text("status", { enum: ["draft", "published"] }).notNull().default("draft"),
    publishedAt: integer("published_at", { mode: "timestamp" }),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [
    index("journal_posts_status_idx").on(table.status),
    index("journal_posts_category_idx").on(table.categoryId),
  ],
);
