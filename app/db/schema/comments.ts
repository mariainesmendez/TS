import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
import { user } from "./auth";

// A general, open comment any signed-in user can leave on any listing —
// distinct from the booking-verified `reviews` table (packages only, one
// per completed booking). Admin-moderated: only "approved" rows are shown
// publicly.
export const comments = sqliteTable(
  "comments",
  {
    id: text("id").primaryKey(),
    entityType: text("entity_type", {
      enum: ["package", "vehicle", "guide", "hotel"],
    }).notNull(),
    entityId: text("entity_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    rating: integer("rating"), // 1-5, optional
    body: text("body").notNull(),
    status: text("status", { enum: ["pending", "approved", "rejected"] })
      .notNull()
      .default("pending"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [
    index("comments_entity_idx").on(table.entityType, table.entityId),
    index("comments_status_idx").on(table.status),
  ],
);
