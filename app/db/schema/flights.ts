import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";

export const flightRoutes = sqliteTable(
  "flight_routes",
  {
    id: text("id").primaryKey(),
    type: text("type", { enum: ["domestic", "international"] }).notNull(),
    airline: text("airline").notNull(),
    fromCity: text("from_city").notNull(),
    fromCode: text("from_code"), // IATA code, e.g. KTM
    toCity: text("to_city").notNull(),
    toCode: text("to_code"), // IATA code, e.g. PKR
    toCountry: text("to_country"), // set for international routes
    durationLabel: text("duration_label"), // "25 min" or "3h 10m"
    coverImageKey: text("cover_image_key"), // R2 object key, mainly for international destination cards
    priceCents: integer("price_cents").notNull(),
    currency: text("currency").notNull().default("USD"),
    isFromPrice: integer("is_from_price", { mode: "boolean" }).notNull().default(true),
    status: text("status", { enum: ["draft", "published"] }).notNull().default("published"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [
    index("flight_routes_type_idx").on(table.type),
    index("flight_routes_status_idx").on(table.status),
    index("flight_routes_from_city_idx").on(table.fromCity),
    index("flight_routes_to_city_idx").on(table.toCity),
  ],
);

export const flightInquiries = sqliteTable(
  "flight_inquiries",
  {
    id: text("id").primaryKey(),
    routeId: text("route_id").references(() => flightRoutes.id, { onDelete: "set null" }),
    tripType: text("trip_type", { enum: ["one_way", "round_trip"] })
      .notNull()
      .default("one_way"),
    fareType: text("fare_type", { enum: ["regular", "student", "labor"] })
      .notNull()
      .default("regular"),
    fromCity: text("from_city").notNull(),
    toCity: text("to_city").notNull(),
    departureDate: text("departure_date"), // YYYY-MM-DD
    returnDate: text("return_date"), // YYYY-MM-DD
    passengers: integer("passengers"),
    customerName: text("customer_name").notNull(),
    customerEmail: text("customer_email").notNull(),
    customerPhone: text("customer_phone"),
    message: text("message"),
    status: text("status", { enum: ["pending", "contacted", "closed"] })
      .notNull()
      .default("pending"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("flight_inquiries_route_idx").on(table.routeId)],
);
