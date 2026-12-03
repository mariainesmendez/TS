import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";

export const hotels = sqliteTable(
  "hotels",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    destination: text("destination").notNull(), // e.g. Kathmandu, Pokhara
    starRating: integer("star_rating"),
    description: text("description"),
    address: text("address"),
    amenities: text("amenities"), // comma-separated
    coverImageKey: text("cover_image_key"),
    pricePerNightCents: integer("price_per_night_cents").notNull(),
    currency: text("currency").notNull().default("USD"),
    status: text("status", { enum: ["draft", "published"] }).notNull().default("draft"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [
    index("hotels_destination_idx").on(table.destination),
    index("hotels_status_idx").on(table.status),
  ],
);

export const hotelInquiries = sqliteTable(
  "hotel_inquiries",
  {
    id: text("id").primaryKey(),
    hotelId: text("hotel_id")
      .notNull()
      .references(() => hotels.id, { onDelete: "cascade" }),
    customerName: text("customer_name").notNull(),
    customerEmail: text("customer_email").notNull(),
    customerPhone: text("customer_phone"),
    checkIn: text("check_in"), // YYYY-MM-DD
    checkOut: text("check_out"), // YYYY-MM-DD
    guests: integer("guests"),
    message: text("message"),
    status: text("status", { enum: ["pending", "contacted", "closed"] })
      .notNull()
      .default("pending"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("hotel_inquiries_hotel_idx").on(table.hotelId)],
);
