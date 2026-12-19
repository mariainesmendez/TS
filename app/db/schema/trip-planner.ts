import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
import { user } from "./auth";

export const TRAVELER_TYPES = ["solo", "couple", "family", "friends"] as const;
export const BUDGET_TIERS = ["budget", "standard", "premium", "luxury", "custom"] as const;
export const BUDGET_SCOPES = ["total", "per_person"] as const;
export const TRIP_STATUSES = ["generating", "ready", "failed"] as const;
export const RECOMMENDATION_CATEGORIES = ["package", "vehicle", "hotel", "guide"] as const;
export const BUDGET_CATEGORIES = [
  "transportation",
  "accommodation",
  "food",
  "activities",
  "packages",
  "guides_porters",
  "permits_fees",
  "misc",
] as const;
export const CHAT_ROLES = ["user", "assistant"] as const;

// One row per AI-generated trip. Guests can generate and view a trip with no
// userId set; it's "claimed" (userId attached) either immediately at
// generation time (already signed in) or later via the pending-trip cookie
// set when a guest signs up/in after generating — see trip-planner.server.ts.
export const aiTrips = sqliteTable(
  "ai_trips",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
    shareSlug: text("share_slug").unique(),
    title: text("title").notNull(),
    status: text("status", { enum: TRIP_STATUSES }).notNull().default("generating"),
    failureReason: text("failure_reason"),

    // Wizard inputs, kept verbatim so "regenerate" can re-run with the same
    // preferences and so an edited trip still shows what was originally asked for.
    destinationsJson: text("destinations_json").notNull(), // string[]
    startDate: integer("start_date", { mode: "timestamp" }),
    endDate: integer("end_date", { mode: "timestamp" }),
    flexibleDates: integer("flexible_dates", { mode: "boolean" }).notNull().default(false),
    departureCity: text("departure_city"),
    adults: integer("adults").notNull().default(1),
    children: integer("children").notNull().default(0),
    travelerType: text("traveler_type", { enum: TRAVELER_TYPES }).notNull().default("solo"),
    budgetTier: text("budget_tier", { enum: BUDGET_TIERS }).notNull().default("standard"),
    budgetAmountCents: integer("budget_amount_cents"),
    budgetCurrency: text("budget_currency").notNull().default("NPR"),
    budgetScope: text("budget_scope", { enum: BUDGET_SCOPES }).notNull().default("total"),
    interestsJson: text("interests_json").notNull(), // string[]
    transportPreference: text("transport_preference"),
    accommodationPreference: text("accommodation_preference"),
    additionalPreferencesJson: text("additional_preferences_json"), // free-form optional fields

    // Filled in once generation succeeds.
    estimatedTotalBudgetCents: integer("estimated_total_budget_cents"),
    travelStyle: text("travel_style"),
    durationDays: integer("duration_days"),

    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [
    index("ai_trips_user_idx").on(table.userId),
  ],
);

export const aiTripDays = sqliteTable(
  "ai_trip_days",
  {
    id: text("id").primaryKey(),
    tripId: text("trip_id")
      .notNull()
      .references(() => aiTrips.id, { onDelete: "cascade" }),
    dayNumber: integer("day_number").notNull(),
    date: integer("date", { mode: "timestamp" }),
    destination: text("destination").notNull(),
    title: text("title").notNull(),
    morningActivitiesJson: text("morning_activities_json").notNull(), // string[]
    afternoonActivitiesJson: text("afternoon_activities_json").notNull(),
    eveningActivitiesJson: text("evening_activities_json").notNull(),
    recommendedTransport: text("recommended_transport"),
    travelDistanceKm: integer("travel_distance_km"),
    estimatedTravelMinutes: integer("estimated_travel_minutes"),
    accommodationRecommendation: text("accommodation_recommendation"),
    dailyBudgetCents: integer("daily_budget_cents").notNull().default(0),
    travelTips: text("travel_tips"),
    userNotes: text("user_notes"),
    position: integer("position").notNull().default(0),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("ai_trip_days_trip_idx").on(table.tripId)],
);

// Caches a snapshot of a real Tripshor listing (title/image/price/href) at
// generation time, so the itinerary renders instantly without re-joining —
// and so a listing's own detail page remains the single source of truth for
// current price/availability (this is just a pointer + display snapshot, see
// CLAUDE.md money-is-source-of-truth convention).
export const aiTripRecommendations = sqliteTable(
  "ai_trip_recommendations",
  {
    id: text("id").primaryKey(),
    tripId: text("trip_id")
      .notNull()
      .references(() => aiTrips.id, { onDelete: "cascade" }),
    dayId: text("day_id").references(() => aiTripDays.id, { onDelete: "cascade" }),
    category: text("category", { enum: RECOMMENDATION_CATEGORIES }).notNull(),
    listingId: text("listing_id").notNull(),
    title: text("title").notNull(),
    imageUrl: text("image_url"),
    priceCents: integer("price_cents"),
    href: text("href").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [
    index("ai_trip_recommendations_trip_idx").on(table.tripId),
    index("ai_trip_recommendations_day_idx").on(table.dayId),
  ],
);

export const aiTripBudgetEntries = sqliteTable(
  "ai_trip_budget_entries",
  {
    id: text("id").primaryKey(),
    tripId: text("trip_id")
      .notNull()
      .references(() => aiTrips.id, { onDelete: "cascade" }),
    category: text("category", { enum: BUDGET_CATEGORIES }).notNull(),
    label: text("label").notNull(),
    amountCents: integer("amount_cents").notNull(),
    isEstimate: integer("is_estimate", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("ai_trip_budget_entries_trip_idx").on(table.tripId)],
);

export const aiTripMessages = sqliteTable(
  "ai_trip_messages",
  {
    id: text("id").primaryKey(),
    tripId: text("trip_id")
      .notNull()
      .references(() => aiTrips.id, { onDelete: "cascade" }),
    role: text("role", { enum: CHAT_ROLES }).notNull(),
    content: text("content").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("ai_trip_messages_trip_idx").on(table.tripId)],
);
