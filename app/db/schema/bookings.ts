import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
import { user } from "./auth";
import { packages, packageOptions } from "./packages";

export const bookings = sqliteTable(
  "bookings",
  {
    id: text("id").primaryKey(),
    voucherCode: text("voucher_code").notNull().unique(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    packageId: text("package_id")
      .notNull()
      .references(() => packages.id),
    packageOptionId: text("package_option_id")
      .notNull()
      .references(() => packageOptions.id),
    travelDate: text("travel_date").notNull(), // YYYY-MM-DD
    pax: integer("pax").notNull().default(1),
    totalCents: integer("total_cents").notNull(),
    currency: text("currency").notNull().default("USD"),
    status: text("status", {
      enum: ["pending", "confirmed", "cancelled", "completed", "refunded"],
    })
      .notNull()
      .default("pending"),
    customerName: text("customer_name").notNull(),
    customerEmail: text("customer_email").notNull(),
    customerPhone: text("customer_phone"),
    notes: text("notes"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [
    index("bookings_user_idx").on(table.userId),
    index("bookings_package_idx").on(table.packageId),
    index("bookings_status_idx").on(table.status),
  ],
);

export const payments = sqliteTable(
  "payments",
  {
    id: text("id").primaryKey(),
    bookingId: text("booking_id")
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    provider: text("provider", {
      enum: ["stripe", "paypal", "khalti", "esewa"],
    }).notNull(),
    providerRef: text("provider_ref"), // charge/session/transaction id
    amountCents: integer("amount_cents").notNull(),
    currency: text("currency").notNull().default("USD"),
    status: text("status", {
      enum: ["requires_action", "paid", "failed", "refunded"],
    })
      .notNull()
      .default("requires_action"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("payments_booking_idx").on(table.bookingId)],
);

export const reviews = sqliteTable(
  "reviews",
  {
    id: text("id").primaryKey(),
    packageId: text("package_id")
      .notNull()
      .references(() => packages.id, { onDelete: "cascade" }),
    bookingId: text("booking_id")
      .notNull()
      .references(() => bookings.id),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    rating: integer("rating").notNull(), // 1-5
    title: text("title"),
    body: text("body"),
    vendorReply: text("vendor_reply"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("reviews_package_idx").on(table.packageId)],
);
