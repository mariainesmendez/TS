import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

// `slug` and `title` back the public, SEO-indexable landing page for each
// taxonomy entry at /nepal/:slug (see routes/nepal.$slug.tsx) — `name` stays
// the short internal label shown in admin lists and dropdowns, `title` is
// the on-page/meta title (e.g. "City Tours in Nepal"), and `description`
// doubles as that page's short intro/meta description. Both are nullable so
// existing rows keep working before an admin fills them in; `slug` is
// unique but SQLite allows multiple NULLs so unslugged rows don't collide.
export const destinations = sqliteTable("destinations", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
  slug: text("slug").unique(),
  title: text("title"),
  description: text("description"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const activities = sqliteTable("activities", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
  slug: text("slug").unique(),
  title: text("title"),
  description: text("description"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const packageTypes = sqliteTable("package_types", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
  slug: text("slug").unique(),
  title: text("title"),
  description: text("description"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const services = sqliteTable("services", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
  slug: text("slug").unique(),
  title: text("title"),
  description: text("description"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const pricingCategories = sqliteTable("pricing_categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
  slug: text("slug").unique(),
  title: text("title"),
  description: text("description"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});
