import { and, desc, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { env } from "cloudflare:workers";
import { getDb } from "~/db/client";
import {
  aiTrips,
  aiTripDays,
  aiTripRecommendations,
  aiTripBudgetEntries,
  aiTripMessages,
  packages,
  hotels,
  vehicles,
  guides,
  BUDGET_CATEGORIES,
} from "~/db/schema";
import { r2PublicUrl } from "~/lib/images.server";
import { convertToUsdCents } from "~/lib/currency";
import type { CurrencyCode } from "~/lib/currency";

export class TripPlannerError extends Error {
  constructor(
    public code: "ai_not_configured" | "generation_failed" | "not_found" | "forbidden",
    message: string,
  ) {
    super(message);
  }
}

// ---------- Wizard input (what the 8-step form collects) ----------

export type WizardInput = {
  destinations: string[];
  undecidedDestination: boolean;
  departureCity: string | null;
  startDate: string | null; // ISO date, or null if flexible/unset
  endDate: string | null;
  flexibleDates: boolean;
  durationDays: number | null; // used when flexible or dates are absent
  adults: number;
  children: number;
  travelerType: "solo" | "couple" | "family" | "friends";
  budgetTier: "budget" | "standard" | "premium" | "luxury" | "custom";
  budgetAmount: number | null; // in budgetCurrency, user-facing units (not cents)
  budgetCurrency: CurrencyCode;
  budgetScope: "total" | "per_person";
  interests: string[];
  transportPreference: string | null;
  accommodationPreference: string | null;
  additionalPreferences: {
    dietary?: string;
    paceLevel?: string;
    specialRequirements?: string;
    placesToAvoid?: string;
    extraInstructions?: string;
  } | null;
};

// ---------- AI output schema ----------

const aiDaySchema = z.object({
  dayNumber: z.number().int().min(1),
  destination: z.string().min(1),
  title: z.string().min(1),
  morningActivities: z.array(z.string()).min(1).max(5),
  afternoonActivities: z.array(z.string()).min(1).max(5),
  eveningActivities: z.array(z.string()).min(1).max(5),
  recommendedTransport: z.string().nullable(),
  travelDistanceKm: z.number().nullable(),
  estimatedTravelMinutes: z.number().nullable(),
  accommodationRecommendation: z.string().nullable(),
  dailyBudgetEstimateUsdCents: z.number().int().min(0),
  travelTips: z.string().nullable(),
  recommendedCategories: z.array(z.enum(["package", "vehicle", "hotel", "guide"])).default([]),
});

const aiBudgetEntrySchema = z.object({
  category: z.enum(BUDGET_CATEGORIES),
  label: z.string().min(1),
  amountUsdCents: z.number().int().min(0),
  isEstimate: z.boolean().default(true),
});

const aiTripPlanSchema = z.object({
  title: z.string().min(1),
  travelStyle: z.string().min(1),
  days: z.array(aiDaySchema).min(1).max(30),
  budgetBreakdown: z.array(aiBudgetEntrySchema).min(1),
  totalEstimateUsdCents: z.number().int().min(0),
});

type AiTripPlan = z.infer<typeof aiTripPlanSchema>;
type AiDay = z.infer<typeof aiDaySchema>;

const aiChatReplySchema = z.object({
  reply: z.string().min(1),
  updatedDays: z.array(aiDaySchema).optional(),
  updatedBudgetBreakdown: z.array(aiBudgetEntrySchema).optional(),
});

// ---------- Claude call ----------
// Uses Anthropic's Messages API directly (no SDK — keeps this workerd-safe
// and dependency-free). Claude has no dedicated "JSON mode" like OpenAI's
// response_format, so we prefill the assistant turn with "{" — a standard
// Anthropic technique that anchors the completion to start as a JSON object
// without the model echoing any prose before it.
const CLAUDE_MODEL = "claude-haiku-5-5";

function getClaudeKey(): string | null {
  const key = (env as unknown as { ANTHROPIC_API_KEY?: string }).ANTHROPIC_API_KEY;
  return key && key.length > 0 ? key : null;
}

async function callClaudeJson(system: string, user: string): Promise<string> {
  const apiKey = getClaudeKey();
  if (!apiKey) {
    throw new TripPlannerError(
      "ai_not_configured",
      "AI trip generation isn't set up yet — the site is missing its Anthropic API key.",
    );
  }

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: CLAUDE_MODEL,
      max_tokens: 4096,
      temperature: 0.6,
      system,
      messages: [
        { role: "user", content: user },
        { role: "assistant", content: "{" },
      ],
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new TripPlannerError("generation_failed", `Claude request failed (${res.status}): ${text.slice(0, 300)}`);
  }

  const data = (await res.json()) as { content?: { type: string; text?: string }[] };
  const text = data.content?.find((c) => c.type === "text")?.text;
  if (!text) throw new TripPlannerError("generation_failed", "Claude returned no content.");
  // The prefill isn't echoed back — stitch it back onto the front.
  return "{" + text;
}

function dayCountFromInput(input: WizardInput): number {
  if (input.startDate && input.endDate) {
    const start = new Date(input.startDate);
    const end = new Date(input.endDate);
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    if (diff > 0) return Math.min(diff, 30);
  }
  if (input.durationDays && input.durationDays > 0) return Math.min(input.durationDays, 30);
  return 5;
}

function buildPrompt(input: WizardInput): { system: string; user: string } {
  const days = dayCountFromInput(input);
  const budgetUsdCents = input.budgetAmount
    ? convertToUsdCents(input.budgetAmount, input.budgetCurrency)
    : null;

  const system = `You are Tripshor AI, a travel-planning assistant for Nepal.
Respond with ONLY a single JSON object matching this exact shape (no markdown, no prose outside the JSON):
{
  "title": string,
  "travelStyle": string (e.g. "Adventure", "Relaxed family trip"),
  "days": [
    {
      "dayNumber": number,
      "destination": string,
      "title": string,
      "morningActivities": string[],
      "afternoonActivities": string[],
      "eveningActivities": string[],
      "recommendedTransport": string|null,
      "travelDistanceKm": number|null,
      "estimatedTravelMinutes": number|null,
      "accommodationRecommendation": string|null,
      "dailyBudgetEstimateUsdCents": integer,
      "travelTips": string|null,
      "recommendedCategories": array of any of "package","vehicle","hotel","guide" that this day should link to real Tripshor listings for
    }
  ],
  "budgetBreakdown": [
    { "category": one of "transportation","accommodation","food","activities","packages","guides_porters","permits_fees","misc", "label": string, "amountUsdCents": integer, "isEstimate": true }
  ],
  "totalEstimateUsdCents": integer
}

Rules:
- Generate exactly ${days} day(s).
- All money amounts in the JSON are in US cents, even though the traveler's budget was given in another currency — convert sensibly.
- Never invent specific hotel names, tour operator names, guide names, or exact bookable prices — Tripshor will attach real listings separately. Describe accommodation/transport/activities in general terms (e.g. "a budget teahouse", "a tourist bus to Pokhara"), not as a specific named business.
- Respect the traveler's budget tier and amount; do not recommend a plan that clearly exceeds it.
- Keep routes geographically sensible for Nepal and avoid unrealistic travel schedules in one day.
- Consider that trekking regions (Everest, Annapurna, Langtang, Mustang) need more travel time and acclimatization than lowland destinations.`;

  const prefs = input.additionalPreferences;
  const user = `Plan a Nepal trip with these preferences (respond with the JSON object only):
- Destinations: ${input.undecidedDestination ? "undecided — recommend suitable destinations" : input.destinations.join(", ") || "undecided"}
- Departure city: ${input.departureCity ?? "not specified"}
- Dates: ${input.startDate && input.endDate ? `${input.startDate} to ${input.endDate}` : input.flexibleDates ? "flexible" : "not specified"} (${days} day trip)
- Travelers: ${input.adults} adult(s), ${input.children} child(ren), traveling as: ${input.travelerType}
- Budget tier: ${input.budgetTier}${budgetUsdCents != null ? `, approx. budget ${input.budgetAmount} ${input.budgetCurrency} (${input.budgetScope === "total" ? "total for the group" : "per person"}, ≈ ${budgetUsdCents} US cents ${input.budgetScope})` : ""}
- Interests: ${input.interests.join(", ") || "general sightseeing"}
- Transportation preference: ${input.transportPreference ?? "AI recommended"}
- Accommodation preference: ${input.accommodationPreference ?? "no preference"}
${prefs?.dietary ? `- Dietary preferences: ${prefs.dietary}\n` : ""}${prefs?.paceLevel ? `- Preferred pace: ${prefs.paceLevel}\n` : ""}${prefs?.specialRequirements ? `- Special requirements: ${prefs.specialRequirements}\n` : ""}${prefs?.placesToAvoid ? `- Places to avoid: ${prefs.placesToAvoid}\n` : ""}${prefs?.extraInstructions ? `- Additional instructions: ${prefs.extraInstructions}\n` : ""}`;

  return { system, user };
}

async function runGeneration(input: WizardInput): Promise<AiTripPlan> {
  const { system, user } = buildPrompt(input);
  let raw = await callClaudeJson(system, user);

  let parsed = safeJsonParse(raw);
  let result = aiTripPlanSchema.safeParse(parsed);

  if (!result.success) {
    const correctedUser = `${user}\n\nYour previous response was not valid JSON matching the required shape (${result.error.message.slice(0, 300)}). Return ONLY the corrected JSON object.`;
    raw = await callClaudeJson(system, correctedUser);
    parsed = safeJsonParse(raw);
    result = aiTripPlanSchema.safeParse(parsed);
  }

  if (!result.success) {
    throw new TripPlannerError("generation_failed", "The AI couldn't produce a valid itinerary. Please try again.");
  }
  return result.data;
}

function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

// ---------- Marketplace recommendation matching (deterministic, DB-only) ----------

type RecommendationCategory = "package" | "vehicle" | "hotel" | "guide";

async function findRecommendationsForDay(
  destination: string,
  categories: RecommendationCategory[],
  interests: string[],
) {
  const db = getDb();
  const out: {
    category: RecommendationCategory;
    listingId: string;
    title: string;
    imageUrl: string | null;
    priceCents: number | null;
    href: string;
  }[] = [];

  if (categories.includes("package")) {
    const rows = await db
      .select()
      .from(packages)
      .where(and(eq(packages.status, "published"), eq(packages.destination, destination)))
      .orderBy(desc(packages.createdAt))
      .limit(2);
    for (const p of rows) {
      out.push({
        category: "package",
        listingId: p.id,
        title: p.title,
        imageUrl: r2PublicUrl(p.coverImageKey),
        priceCents: p.priceCents,
        href: `/packages/${p.slug}`,
      });
    }
  }

  if (categories.includes("hotel")) {
    const rows = await db
      .select()
      .from(hotels)
      .where(and(eq(hotels.status, "published"), eq(hotels.destination, destination)))
      .limit(1);
    for (const h of rows) {
      out.push({
        category: "hotel",
        listingId: h.id,
        title: h.name,
        imageUrl: r2PublicUrl(h.coverImageKey),
        priceCents: h.pricePerNightCents,
        href: `/hotels/${h.slug}`,
      });
    }
  }

  if (categories.includes("vehicle")) {
    const rows = await db
      .select()
      .from(vehicles)
      .where(eq(vehicles.status, "published"))
      .limit(50);
    const match = rows.find(
      (v) => v.fromLocation === destination || v.toLocation === destination,
    );
    if (match) {
      out.push({
        category: "vehicle",
        listingId: match.id,
        title: match.title,
        imageUrl: r2PublicUrl(match.coverImageKey),
        priceCents: match.priceCents,
        href: `/transport/${match.slug}`,
      });
    }
  }

  if (categories.includes("guide")) {
    const wantsTrekking = interests.some((i) =>
      ["Trekking", "Hiking", "Mountain experiences", "Adventure", "Camping"].includes(i),
    );
    const category = wantsTrekking ? "trekking_guide" : "tour_guide";
    const rows = await db
      .select()
      .from(guides)
      .where(and(eq(guides.status, "approved"), eq(guides.category, category)))
      .limit(1);
    for (const g of rows) {
      out.push({
        category: "guide",
        listingId: g.id,
        title: g.name,
        imageUrl: r2PublicUrl(g.photoKey),
        priceCents: null,
        href: `/guides/${g.slug}`,
      });
    }
  }

  return out;
}

// ---------- Persistence ----------

async function persistPlan(tripId: string, plan: AiTripPlan, interests: string[]) {
  const db = getDb();
  const now = new Date();

  await db.delete(aiTripDays).where(eq(aiTripDays.tripId, tripId));
  await db.delete(aiTripBudgetEntries).where(eq(aiTripBudgetEntries.tripId, tripId));
  await db.delete(aiTripRecommendations).where(eq(aiTripRecommendations.tripId, tripId));

  for (const [index, day] of plan.days.entries()) {
    const dayId = crypto.randomUUID();
    await db.insert(aiTripDays).values({
      id: dayId,
      tripId,
      dayNumber: day.dayNumber,
      destination: day.destination,
      title: day.title,
      morningActivitiesJson: JSON.stringify(day.morningActivities),
      afternoonActivitiesJson: JSON.stringify(day.afternoonActivities),
      eveningActivitiesJson: JSON.stringify(day.eveningActivities),
      recommendedTransport: day.recommendedTransport,
      travelDistanceKm: day.travelDistanceKm,
      estimatedTravelMinutes: day.estimatedTravelMinutes,
      accommodationRecommendation: day.accommodationRecommendation,
      dailyBudgetCents: day.dailyBudgetEstimateUsdCents,
      travelTips: day.travelTips,
      position: index,
      createdAt: now,
      updatedAt: now,
    });

    if (day.recommendedCategories.length > 0) {
      const recs = await findRecommendationsForDay(day.destination, day.recommendedCategories, interests);
      for (const rec of recs) {
        await db.insert(aiTripRecommendations).values({
          id: crypto.randomUUID(),
          tripId,
          dayId,
          category: rec.category,
          listingId: rec.listingId,
          title: rec.title,
          imageUrl: rec.imageUrl,
          priceCents: rec.priceCents,
          href: rec.href,
          createdAt: now,
        });
      }
    }
  }

  for (const entry of plan.budgetBreakdown) {
    await db.insert(aiTripBudgetEntries).values({
      id: crypto.randomUUID(),
      tripId,
      category: entry.category,
      label: entry.label,
      amountCents: entry.amountUsdCents,
      isEstimate: entry.isEstimate,
      createdAt: now,
    });
  }

  await db
    .update(aiTrips)
    .set({
      status: "ready",
      title: plan.title,
      travelStyle: plan.travelStyle,
      durationDays: plan.days.length,
      estimatedTotalBudgetCents: plan.totalEstimateUsdCents,
      updatedAt: now,
    })
    .where(eq(aiTrips.id, tripId));
}

export async function generateTripPlan(input: WizardInput, opts: { userId: string | null }) {
  const db = getDb();
  const now = new Date();
  const tripId = crypto.randomUUID();

  await db.insert(aiTrips).values({
    id: tripId,
    userId: opts.userId,
    title: "Generating your trip…",
    status: "generating",
    destinationsJson: JSON.stringify(input.destinations),
    startDate: input.startDate ? new Date(input.startDate) : null,
    endDate: input.endDate ? new Date(input.endDate) : null,
    flexibleDates: input.flexibleDates,
    departureCity: input.departureCity,
    adults: input.adults,
    children: input.children,
    travelerType: input.travelerType,
    budgetTier: input.budgetTier,
    budgetAmountCents: input.budgetAmount ? convertToUsdCents(input.budgetAmount, input.budgetCurrency) : null,
    budgetCurrency: input.budgetCurrency,
    budgetScope: input.budgetScope,
    interestsJson: JSON.stringify(input.interests),
    transportPreference: input.transportPreference,
    accommodationPreference: input.accommodationPreference,
    additionalPreferencesJson: input.additionalPreferences ? JSON.stringify(input.additionalPreferences) : null,
    createdAt: now,
    updatedAt: now,
  });

  try {
    const plan = await runGeneration(input);
    await persistPlan(tripId, plan, input.interests);
  } catch (err) {
    await db
      .update(aiTrips)
      .set({
        status: "failed",
        failureReason: err instanceof Error ? err.message : "Unknown error",
        updatedAt: new Date(),
      })
      .where(eq(aiTrips.id, tripId));
    throw err;
  }

  return { tripId };
}

export async function regenerateTripPlan(tripId: string) {
  const trip = await getTripRow(tripId);
  const input = tripRowToWizardInput(trip);
  const db = getDb();
  await db.update(aiTrips).set({ status: "generating", updatedAt: new Date() }).where(eq(aiTrips.id, tripId));
  try {
    const plan = await runGeneration(input);
    await persistPlan(tripId, plan, input.interests);
  } catch (err) {
    await db
      .update(aiTrips)
      .set({ status: "failed", failureReason: err instanceof Error ? err.message : "Unknown error", updatedAt: new Date() })
      .where(eq(aiTrips.id, tripId));
    throw err;
  }
}

export async function regenerateSingleDay(tripId: string, dayNumber: number) {
  const trip = await getTripRow(tripId);
  const input = tripRowToWizardInput(trip);
  const db = getDb();

  const { system } = buildPrompt(input);
  const raw = await callClaudeJson(
    system,
    `Regenerate ONLY day ${dayNumber} of this ${input.destinations.join(", ") || "Nepal"} trip, keeping it consistent with the rest of a ${dayCountFromInput(input)}-day plan. Respond with a single JSON object for that one day, matching the "days" array item shape only (not the full trip shape): {"dayNumber":${dayNumber},"destination":...,"title":...,"morningActivities":[...],"afternoonActivities":[...],"eveningActivities":[...],"recommendedTransport":...,"travelDistanceKm":...,"estimatedTravelMinutes":...,"accommodationRecommendation":...,"dailyBudgetEstimateUsdCents":...,"travelTips":...,"recommendedCategories":[...]}`,
  );

  const parsed = aiDaySchema.safeParse(safeJsonParse(raw));
  if (!parsed.success) {
    throw new TripPlannerError("generation_failed", "Couldn't regenerate that day. Please try again.");
  }
  const day = parsed.data;
  const now = new Date();

  const existing = await db.query.aiTripDays.findFirst({
    where: and(eq(aiTripDays.tripId, tripId), eq(aiTripDays.dayNumber, dayNumber)),
  });
  if (!existing) throw new TripPlannerError("not_found", "Day not found.");

  await db.delete(aiTripRecommendations).where(eq(aiTripRecommendations.dayId, existing.id));
  await db
    .update(aiTripDays)
    .set({
      destination: day.destination,
      title: day.title,
      morningActivitiesJson: JSON.stringify(day.morningActivities),
      afternoonActivitiesJson: JSON.stringify(day.afternoonActivities),
      eveningActivitiesJson: JSON.stringify(day.eveningActivities),
      recommendedTransport: day.recommendedTransport,
      travelDistanceKm: day.travelDistanceKm,
      estimatedTravelMinutes: day.estimatedTravelMinutes,
      accommodationRecommendation: day.accommodationRecommendation,
      dailyBudgetCents: day.dailyBudgetEstimateUsdCents,
      travelTips: day.travelTips,
      updatedAt: now,
    })
    .where(eq(aiTripDays.id, existing.id));

  if (day.recommendedCategories.length > 0) {
    const recs = await findRecommendationsForDay(day.destination, day.recommendedCategories, input.interests);
    for (const rec of recs) {
      await db.insert(aiTripRecommendations).values({
        id: crypto.randomUUID(),
        tripId,
        dayId: existing.id,
        category: rec.category,
        listingId: rec.listingId,
        title: rec.title,
        imageUrl: rec.imageUrl,
        priceCents: rec.priceCents,
        href: rec.href,
        createdAt: now,
      });
    }
  }

  await recomputeTotalBudget(tripId);
}

async function recomputeTotalBudget(tripId: string) {
  const db = getDb();
  const entries = await db.select().from(aiTripBudgetEntries).where(eq(aiTripBudgetEntries.tripId, tripId));
  const total = entries.reduce((sum, e) => sum + e.amountCents, 0);
  await db.update(aiTrips).set({ estimatedTotalBudgetCents: total, updatedAt: new Date() }).where(eq(aiTrips.id, tripId));
}

function getTripRow(tripId: string) {
  return getDb()
    .query.aiTrips.findFirst({ where: eq(aiTrips.id, tripId) })
    .then((t) => {
      if (!t) throw new TripPlannerError("not_found", "Trip not found.");
      return t;
    });
}

function tripRowToWizardInput(trip: Awaited<ReturnType<typeof getTripRow>>): WizardInput {
  return {
    destinations: JSON.parse(trip.destinationsJson) as string[],
    undecidedDestination: false,
    departureCity: trip.departureCity,
    startDate: trip.startDate ? trip.startDate.toISOString().slice(0, 10) : null,
    endDate: trip.endDate ? trip.endDate.toISOString().slice(0, 10) : null,
    flexibleDates: trip.flexibleDates,
    durationDays: trip.durationDays,
    adults: trip.adults,
    children: trip.children,
    travelerType: trip.travelerType,
    budgetTier: trip.budgetTier,
    budgetAmount: trip.budgetAmountCents ? trip.budgetAmountCents / 100 : null,
    budgetCurrency: (trip.budgetCurrency as CurrencyCode) ?? "USD",
    budgetScope: trip.budgetScope,
    interests: JSON.parse(trip.interestsJson) as string[],
    transportPreference: trip.transportPreference,
    accommodationPreference: trip.accommodationPreference,
    additionalPreferences: trip.additionalPreferencesJson ? JSON.parse(trip.additionalPreferencesJson) : null,
  };
}

// ---------- Reads ----------

export async function getTripWithDetails(tripId: string) {
  const db = getDb();
  const trip = await db.query.aiTrips.findFirst({ where: eq(aiTrips.id, tripId) });
  if (!trip) throw new TripPlannerError("not_found", "Trip not found.");

  const days = await db
    .select()
    .from(aiTripDays)
    .where(eq(aiTripDays.tripId, tripId))
    .orderBy(aiTripDays.position);

  const dayIds = days.map((d) => d.id);
  const recommendations = dayIds.length
    ? await db.select().from(aiTripRecommendations).where(inArray(aiTripRecommendations.dayId, dayIds))
    : [];

  const budgetEntries = await db.select().from(aiTripBudgetEntries).where(eq(aiTripBudgetEntries.tripId, tripId));
  const messages = await db
    .select()
    .from(aiTripMessages)
    .where(eq(aiTripMessages.tripId, tripId))
    .orderBy(aiTripMessages.createdAt);

  return {
    trip,
    days: days.map((d) => ({
      ...d,
      morningActivities: JSON.parse(d.morningActivitiesJson) as string[],
      afternoonActivities: JSON.parse(d.afternoonActivitiesJson) as string[],
      eveningActivities: JSON.parse(d.eveningActivitiesJson) as string[],
      recommendations: recommendations.filter((r) => r.dayId === d.id),
    })),
    budgetEntries,
    messages,
  };
}

export async function getTripByShareSlug(slug: string) {
  const db = getDb();
  const trip = await db.query.aiTrips.findFirst({ where: eq(aiTrips.shareSlug, slug) });
  if (!trip) throw new TripPlannerError("not_found", "Trip not found.");
  return getTripWithDetails(trip.id);
}

export async function listUserTrips(userId: string) {
  const db = getDb();
  return db.select().from(aiTrips).where(eq(aiTrips.userId, userId)).orderBy(desc(aiTrips.createdAt));
}

export async function claimPendingTrip(userId: string, tripId: string) {
  const db = getDb();
  const trip = await db.query.aiTrips.findFirst({ where: eq(aiTrips.id, tripId) });
  if (!trip || trip.userId) return;
  await db.update(aiTrips).set({ userId, updatedAt: new Date() }).where(eq(aiTrips.id, tripId));
}

export async function createShareLink(tripId: string, userId: string) {
  const db = getDb();
  const trip = await db.query.aiTrips.findFirst({ where: eq(aiTrips.id, tripId) });
  if (!trip || trip.userId !== userId) throw new TripPlannerError("forbidden", "You don't own this trip.");
  if (trip.shareSlug) return trip.shareSlug;
  const slug = crypto.randomUUID().slice(0, 8);
  await db.update(aiTrips).set({ shareSlug: slug, updatedAt: new Date() }).where(eq(aiTrips.id, tripId));
  return slug;
}

export async function deleteTrip(tripId: string, userId: string) {
  const db = getDb();
  const trip = await db.query.aiTrips.findFirst({ where: eq(aiTrips.id, tripId) });
  if (!trip || trip.userId !== userId) throw new TripPlannerError("forbidden", "You don't own this trip.");
  await db.delete(aiTrips).where(eq(aiTrips.id, tripId));
}

export async function duplicateTrip(tripId: string, userId: string) {
  const db = getDb();
  const trip = await db.query.aiTrips.findFirst({ where: eq(aiTrips.id, tripId) });
  if (!trip || trip.userId !== userId) throw new TripPlannerError("forbidden", "You don't own this trip.");

  const days = await db.select().from(aiTripDays).where(eq(aiTripDays.tripId, tripId)).orderBy(aiTripDays.position);
  const dayIds = days.map((d) => d.id);
  const recommendations = dayIds.length
    ? await db.select().from(aiTripRecommendations).where(inArray(aiTripRecommendations.dayId, dayIds))
    : [];
  const budgetEntries = await db.select().from(aiTripBudgetEntries).where(eq(aiTripBudgetEntries.tripId, tripId));

  const newTripId = crypto.randomUUID();
  const now = new Date();
  await db.insert(aiTrips).values({
    ...trip,
    id: newTripId,
    shareSlug: null,
    title: `${trip.title} (copy)`,
    createdAt: now,
    updatedAt: now,
  });

  for (const day of days) {
    const newDayId = crypto.randomUUID();
    await db.insert(aiTripDays).values({ ...day, id: newDayId, tripId: newTripId, createdAt: now, updatedAt: now });
    for (const rec of recommendations.filter((r) => r.dayId === day.id)) {
      await db.insert(aiTripRecommendations).values({ ...rec, id: crypto.randomUUID(), tripId: newTripId, dayId: newDayId, createdAt: now });
    }
  }
  for (const entry of budgetEntries) {
    await db.insert(aiTripBudgetEntries).values({ ...entry, id: crypto.randomUUID(), tripId: newTripId, createdAt: now });
  }

  return newTripId;
}

// ---------- Chat ----------

export async function sendChatMessage(tripId: string, userMessage: string) {
  const db = getDb();
  const now = new Date();
  await db.insert(aiTripMessages).values({ id: crypto.randomUUID(), tripId, role: "user", content: userMessage, createdAt: now });

  const details = await getTripWithDetails(tripId);
  const input = tripRowToWizardInput(details.trip);
  const { system } = buildPrompt(input);

  const stateSummary = {
    title: details.trip.title,
    days: details.days.map((d) => ({
      dayNumber: d.dayNumber,
      destination: d.destination,
      title: d.title,
      morningActivities: d.morningActivities,
      afternoonActivities: d.afternoonActivities,
      eveningActivities: d.eveningActivities,
      recommendedTransport: d.recommendedTransport,
      travelDistanceKm: d.travelDistanceKm,
      estimatedTravelMinutes: d.estimatedTravelMinutes,
      accommodationRecommendation: d.accommodationRecommendation,
      dailyBudgetEstimateUsdCents: d.dailyBudgetCents,
      travelTips: d.travelTips,
      recommendedCategories: [] as string[],
    })),
    budgetBreakdown: details.budgetEntries.map((b) => ({
      category: b.category,
      label: b.label,
      amountUsdCents: b.amountCents,
      isEstimate: b.isEstimate,
    })),
  };

  const raw = await callClaudeJson(
    system,
    `Here is the current itinerary as JSON:\n${JSON.stringify(stateSummary)}\n\nThe traveler says: "${userMessage}"\n\nRespond with ONLY a JSON object: {"reply": string (a short, friendly reply explaining what you did or answering their question), "updatedDays": (optional, full replacement "days" array in the schema above, only if the request requires changing the itinerary), "updatedBudgetBreakdown": (optional, full replacement budget array, only if money amounts changed)}. If the request doesn't require changing the itinerary (e.g. a question), omit updatedDays and updatedBudgetBreakdown.`,
  );

  const parsed = aiChatReplySchema.safeParse(safeJsonParse(raw));
  const reply = parsed.success ? parsed.data.reply : "Sorry, I couldn't process that request — please try rephrasing.";

  if (parsed.success && parsed.data.updatedDays) {
    const budgetBreakdown =
      parsed.data.updatedBudgetBreakdown ??
      details.budgetEntries.map((b) => ({
        category: b.category,
        label: b.label,
        amountUsdCents: b.amountCents,
        isEstimate: b.isEstimate,
      }));
    const plan: AiTripPlan = {
      title: details.trip.title,
      travelStyle: details.trip.travelStyle ?? "Custom",
      days: parsed.data.updatedDays,
      budgetBreakdown,
      totalEstimateUsdCents: budgetBreakdown.reduce((sum, e) => sum + e.amountUsdCents, 0),
    };
    await persistPlan(tripId, plan, input.interests);
  }

  await db.insert(aiTripMessages).values({ id: crypto.randomUUID(), tripId, role: "assistant", content: reply, createdAt: new Date() });
  return { reply };
}
