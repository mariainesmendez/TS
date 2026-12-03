import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";

export const vehicleCategories = sqliteTable("vehicle_categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(), // Car, Jeep, Hiace, Bus
  maxPassengers: integer("max_passengers"),
  dailyRateCents: integer("daily_rate_cents"), // 5+ day hire
  halfDayRateCents: integer("half_day_rate_cents"),
  monthlyRateCents: integer("monthly_rate_cents"),
  overnightRateCents: integer("overnight_rate_cents"), // driver overnight, per night
  description: text("description"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const vehicles = sqliteTable(
  "vehicles",
  {
    id: text("id").primaryKey(),
    categoryId: text("category_id").references(() => vehicleCategories.id),
    slug: text("slug").unique(),
    vehicleTypeLabel: text("vehicle_type_label").notNull(), // e.g. "Jeep" or "Car, Jeep or Hiace"
    title: text("title").notNull(), // "Kathmandu → Pokhara" or a tour package name
    tripType: text("trip_type", { enum: ["transfer", "day_tour", "tour_package"] })
      .notNull()
      .default("transfer"),
    fromLocation: text("from_location"),
    toLocation: text("to_location"),
    distanceLabel: text("distance_label"), // "200 km · 6-8 hours"
    coverImageKey: text("cover_image_key"), // R2 object key
    description: text("description"),
    priceCents: integer("price_cents").notNull(),
    priceUnit: text("price_unit", { enum: ["vehicle", "person"] }).notNull().default("vehicle"),
    isFromPrice: integer("is_from_price", { mode: "boolean" }).notNull().default(false),
    status: text("status", { enum: ["draft", "published"] }).notNull().default("published"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [
    index("vehicles_trip_type_idx").on(table.tripType),
    index("vehicles_category_idx").on(table.categoryId),
  ],
);

export const vehicleInquiries = sqliteTable(
  "vehicle_inquiries",
  {
    id: text("id").primaryKey(),
    vehicleId: text("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    customerName: text("customer_name").notNull(),
    customerEmail: text("customer_email").notNull(),
    customerPhone: text("customer_phone"),
    travelDate: text("travel_date"), // YYYY-MM-DD
    pax: integer("pax"),
    message: text("message"),
    status: text("status", { enum: ["pending", "contacted", "closed"] })
      .notNull()
      .default("pending"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("vehicle_inquiries_vehicle_idx").on(table.vehicleId)],
);
