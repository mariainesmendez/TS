import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";

export const pages = sqliteTable(
  "pages",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    content: text("content"), // HTML from the WYSIWYG editor
    featuredImageKey: text("featured_image_key"), // R2 object key
    status: text("status", { enum: ["draft", "published"] })
      .notNull()
      .default("draft"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("pages_status_idx").on(table.status)],
);
