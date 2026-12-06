import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";

export const guides = sqliteTable(
  "guides",
  {
    id: text("id").primaryKey(),
    slug: text("slug").unique(),
    name: text("name").notNull(),
    type: text("type", { enum: ["guide", "porter", "guide_porter"] }).notNull(),
    bio: text("bio").notNull(),
    languages: text("languages").notNull(), // comma-separated, e.g. "English, Nepali, Hindi"
    expertise: text("expertise").notNull(), // comma-separated, e.g. "Everest Region, High altitude trekking"
    yearsExperience: integer("years_experience"),
    photoKey: text("photo_key"), // R2 object key
    contactEmail: text("contact_email").notNull(),
    contactPhone: text("contact_phone"),
    status: text("status", { enum: ["pending", "approved", "rejected"] })
      .notNull()
      .default("pending"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("guides_status_idx").on(table.status)],
);

export const guideInquiries = sqliteTable(
  "guide_inquiries",
  {
    id: text("id").primaryKey(),
    guideId: text("guide_id")
      .notNull()
      .references(() => guides.id, { onDelete: "cascade" }),
    customerName: text("customer_name").notNull(),
    customerEmail: text("customer_email").notNull(),
    customerPhone: text("customer_phone"),
    tripDate: text("trip_date"), // YYYY-MM-DD
    message: text("message").notNull(),
    status: text("status", { enum: ["pending", "contacted", "closed"] })
      .notNull()
      .default("pending"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("guide_inquiries_guide_idx").on(table.guideId)],
);
