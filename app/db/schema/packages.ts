import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
import { vendors } from "./vendors";

export const packages = sqliteTable(
  "packages",
  {
    id: text("id").primaryKey(),
    vendorId: text("vendor_id")
      .notNull()
      .references(() => vendors.id, { onDelete: "cascade" }),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    summary: text("summary"),
    description: text("description"),
    destination: text("destination").notNull(),
    category: text("category").notNull(), // e.g. "trekking", "peak_climbing", "tours", "vehicles"
    subcategory: text("subcategory"), // e.g. region (trek) or city (tour) — see SUBCATEGORIES in constants.ts
    coverImageKey: text("cover_image_key"), // R2 object key
    basePriceCents: integer("base_price_cents").notNull(),
    currency: text("currency").notNull().default("USD"),
    duration: text("duration"), // free text, e.g. "1 Day", "5 Hours", "15 Days"
    highlights: text("highlights"), // one bullet per line
    itinerary: text("itinerary"), // one day/entry per line
    costIncludes: text("cost_includes"), // one bullet per line
    costExcludes: text("cost_excludes"), // one bullet per line
    overviewFacts: text("overview_facts"), // JSON: [{ label, value, icon? }]
    faqs: text("faqs"), // JSON: [{ question, answer }]
    extraServices: text("extra_services"), // JSON: [{ name, priceCents, suffix?, icon? }]
    status: text("status", {
      enum: ["draft", "published", "archived"],
    })
      .notNull()
      .default("draft"),
    ratingAvg: integer("rating_avg").notNull().default(0), // stored as x100 (e.g. 480 = 4.80)
    ratingCount: integer("rating_count").notNull().default(0),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [
    index("packages_destination_idx").on(table.destination),
    index("packages_category_idx").on(table.category),
    index("packages_subcategory_idx").on(table.subcategory),
    index("packages_vendor_idx").on(table.vendorId),
    index("packages_status_idx").on(table.status),
  ],
);

export const packageImages = sqliteTable(
  "package_images",
  {
    id: text("id").primaryKey(),
    packageId: text("package_id")
      .notNull()
      .references(() => packages.id, { onDelete: "cascade" }),
    objectKey: text("object_key").notNull(), // R2 object key
    position: integer("position").notNull().default(0),
    alt: text("alt"),
  },
  (table) => [index("package_images_package_idx").on(table.packageId)],
);

// A sellable variant of a package, e.g. "Adult ticket", "Private tour - 4 pax".
export const packageOptions = sqliteTable(
  "package_options",
  {
    id: text("id").primaryKey(),
    packageId: text("package_id")
      .notNull()
      .references(() => packages.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    priceCents: integer("price_cents").notNull(),
    currency: text("currency").notNull().default("USD"),
    maxPax: integer("max_pax").notNull().default(1),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  },
  (table) => [index("package_options_package_idx").on(table.packageId)],
);

// Per-date, per-option capacity and seasonal pricing override.
export const availability = sqliteTable(
  "availability",
  {
    id: text("id").primaryKey(),
    packageOptionId: text("package_option_id")
      .notNull()
      .references(() => packageOptions.id, { onDelete: "cascade" }),
    date: text("date").notNull(), // YYYY-MM-DD
    capacity: integer("capacity").notNull(),
    booked: integer("booked").notNull().default(0),
    priceOverrideCents: integer("price_override_cents"),
  },
  (table) => [
    index("availability_option_date_idx").on(
      table.packageOptionId,
      table.date,
    ),
  ],
);
