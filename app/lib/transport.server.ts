import { and, asc, desc, eq, gt, isNotNull, like, notLike, or, sql } from "drizzle-orm";
import { getDb } from "~/db/client";
import { vehicleCategories, vehicles, vehicleInquiries, packages } from "~/db/schema";
import { withCoverImageUrl } from "~/lib/images.server";

export const vehicleCategoriesApi = {
  list: () => getDb().select().from(vehicleCategories).orderBy(asc(vehicleCategories.name)),
  async create(input: {
    name: string;
    maxPassengers?: number;
    dailyRateCents?: number;
    halfDayRateCents?: number;
    monthlyRateCents?: number;
    overnightRateCents?: number;
    description?: string;
  }) {
    await getDb()
      .insert(vehicleCategories)
      .values({ id: crypto.randomUUID(), ...input, createdAt: new Date() });
  },
  async update(
    id: string,
    input: Partial<{
      name: string;
      maxPassengers: number;
      dailyRateCents: number;
      halfDayRateCents: number;
      monthlyRateCents: number;
      overnightRateCents: number;
      description: string;
    }>,
  ) {
    await getDb().update(vehicleCategories).set(input).where(eq(vehicleCategories.id, id));
  },
  async remove(id: string) {
    await getDb().delete(vehicleCategories).where(eq(vehicleCategories.id, id));
  },
};

export async function listVehiclesForAdmin() {
  return getDb().select().from(vehicles).orderBy(desc(vehicles.createdAt));
}

export async function listPublishedVehicles(tripType?: "transfer" | "day_tour" | "tour_package") {
  const db = getDb();
  const conditions = [eq(vehicles.status, "published")];
  if (tripType) conditions.push(eq(vehicles.tripType, tripType));
  return db
    .select()
    .from(vehicles)
    .where(and(...conditions))
    .orderBy(asc(vehicles.fromLocation), asc(vehicles.priceCents));
}

export async function getVehicleById(id: string) {
  return getDb().query.vehicles.findFirst({ where: eq(vehicles.id, id) });
}

export async function getPublishedVehicleBySlug(slug: string) {
  return getDb().query.vehicles.findFirst({
    where: and(eq(vehicles.slug, slug), eq(vehicles.status, "published")),
  });
}

export async function createVehicle(input: {
  categoryId?: string;
  slug: string;
  vehicleTypeLabel: string;
  title: string;
  tripType: "transfer" | "day_tour" | "tour_package";
  fromLocation?: string;
  toLocation?: string;
  distanceLabel?: string;
  coverImageKey?: string;
  description?: string;
  priceCents: number;
  priceUnit: "vehicle" | "person";
  isFromPrice?: boolean;
  status: "draft" | "published";
}) {
  const id = crypto.randomUUID();
  const now = new Date();
  await getDb()
    .insert(vehicles)
    .values({ id, ...input, isFromPrice: input.isFromPrice ?? false, createdAt: now, updatedAt: now });
  return id;
}

export async function updateVehicle(
  id: string,
  input: Partial<{
    categoryId: string;
    slug: string;
    vehicleTypeLabel: string;
    title: string;
    tripType: "transfer" | "day_tour" | "tour_package";
    fromLocation: string;
    toLocation: string;
    distanceLabel: string;
    coverImageKey: string;
    description: string;
    priceCents: number;
    priceUnit: "vehicle" | "person";
    isFromPrice: boolean;
    status: "draft" | "published";
  }>,
) {
  await getDb()
    .update(vehicles)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(vehicles.id, id));
}

export async function deleteVehicle(id: string) {
  await getDb().delete(vehicles).where(eq(vehicles.id, id));
}

export async function listTransportLocations() {
  const db = getDb();
  const rows = await db
    .select({ from: vehicles.fromLocation, to: vehicles.toLocation })
    .from(vehicles)
    .where(eq(vehicles.status, "published"));
  const fromSet = new Set<string>();
  const toSet = new Set<string>();
  for (const r of rows) {
    if (r.from) fromSet.add(r.from);
    if (r.to) toSet.add(r.to);
  }
  return { from: [...fromSet].sort(), to: [...toSet].sort() };
}

export type RouteSearch = { from?: string; to?: string; limit: number };

/**
 * Route-filtered transfer search shared by the Buses and Car Rentals pages.
 * Falls back to dropping filters (route, then the bus/non-bus split) rather
 * than ever showing an empty page — real inventory doesn't cover every
 * route a visitor might type in.
 */
async function searchTransfers({ from, to, limit, busOnly }: RouteSearch & { busOnly: boolean }) {
  const db = getDb();
  const typeCondition = busOnly
    ? like(vehicles.vehicleTypeLabel, "%bus%")
    : notLike(vehicles.vehicleTypeLabel, "%bus%");
  const base = [eq(vehicles.status, "published"), eq(vehicles.tripType, "transfer"), typeCondition];

  const routeConditions = [...base];
  if (from) routeConditions.push(like(vehicles.fromLocation, `%${from}%`));
  if (to) routeConditions.push(like(vehicles.toLocation, `%${to}%`));

  let results = await db
    .select()
    .from(vehicles)
    .where(and(...routeConditions))
    .orderBy(asc(vehicles.priceCents))
    .limit(limit);

  const matched = results.length > 0 || !(from || to);

  if (results.length === 0 && (from || to)) {
    results = await db
      .select()
      .from(vehicles)
      .where(and(...base))
      .orderBy(asc(vehicles.priceCents))
      .limit(limit);
  }

  return { results, matched };
}

export function searchBuses(params: RouteSearch) {
  return searchTransfers({ ...params, busOnly: true });
}

export function searchCarRentals(params: RouteSearch) {
  return searchTransfers({ ...params, busOnly: false });
}

/** Cheapest published fare per distinct route, for a "Popular routes" grid. */
export async function getPopularRoutes({
  busOnly,
  limit,
}: {
  busOnly: boolean;
  limit: number;
}) {
  const db = getDb();
  const typeCondition = busOnly
    ? like(vehicles.vehicleTypeLabel, "%bus%")
    : notLike(vehicles.vehicleTypeLabel, "%bus%");

  const rows = await db
    .select({
      from: vehicles.fromLocation,
      to: vehicles.toLocation,
      vehicleTypeLabel: vehicles.vehicleTypeLabel,
      priceCents: sql<number>`min(${vehicles.priceCents})`,
      priceUnit: vehicles.priceUnit,
    })
    .from(vehicles)
    .where(
      and(
        eq(vehicles.status, "published"),
        eq(vehicles.tripType, "transfer"),
        typeCondition,
        isNotNull(vehicles.fromLocation),
        isNotNull(vehicles.toLocation),
      ),
    )
    .groupBy(vehicles.fromLocation, vehicles.toLocation)
    .orderBy(asc(sql`min(${vehicles.priceCents})`))
    .limit(limit);

  return rows.filter((r): r is typeof r & { from: string; to: string } => !!r.from && !!r.to);
}

/** Scooter & bike rentals — a vehicleTypeLabel-based slice of the same vehicles table. */
export async function searchScooterBikes({ from, to, limit }: RouteSearch) {
  const db = getDb();
  const typeCondition = or(
    like(vehicles.vehicleTypeLabel, "%scooter%"),
    like(vehicles.vehicleTypeLabel, "%bike%"),
    like(vehicles.vehicleTypeLabel, "%bicycle%"),
  )!;
  const base = [eq(vehicles.status, "published"), typeCondition];

  const routeConditions = [...base];
  if (from) routeConditions.push(like(vehicles.fromLocation, `%${from}%`));
  if (to) routeConditions.push(like(vehicles.toLocation, `%${to}%`));

  let results = await db
    .select()
    .from(vehicles)
    .where(and(...routeConditions))
    .orderBy(asc(vehicles.priceCents))
    .limit(limit);

  const matched = results.length > 0 || !(from || to);

  if (results.length === 0 && (from || to)) {
    results = await db
      .select()
      .from(vehicles)
      .where(and(...base))
      .orderBy(asc(vehicles.priceCents))
      .limit(limit);
  }

  return { results, matched };
}

export async function searchAirportTransfers({ from, to, limit }: RouteSearch) {
  const db = getDb();
  const airport = or(
    like(vehicles.fromLocation, "%Airport%"),
    like(vehicles.toLocation, "%Airport%"),
    like(vehicles.title, "%Airport%"),
  );
  const base = [eq(vehicles.status, "published"), airport];

  const routeConditions = [...base];
  if (from) {
    routeConditions.push(or(like(vehicles.fromLocation, `%${from}%`), like(vehicles.title, `%${from}%`))!);
  }
  if (to) {
    routeConditions.push(or(like(vehicles.toLocation, `%${to}%`), like(vehicles.title, `%${to}%`))!);
  }

  let results = await db
    .select()
    .from(vehicles)
    .where(and(...routeConditions))
    .orderBy(asc(vehicles.priceCents))
    .limit(limit);

  const matched = results.length > 0 || !(from || to);

  if (results.length === 0 && (from || to)) {
    results = await db
      .select()
      .from(vehicles)
      .where(and(...base))
      .orderBy(asc(vehicles.priceCents))
      .limit(limit);
  }

  return { results, matched };
}

export async function searchHeliTours({ from, to, limit }: RouteSearch) {
  const db = getDb();
  const base = [eq(packages.status, "published"), eq(packages.category, "heli_tour")];
  const priced = [...base, gt(packages.basePriceCents, 0)];

  const routeConditions = [...priced];
  if (from) routeConditions.push(like(packages.title, `%${from}%`));
  if (to) routeConditions.push(like(packages.title, `%${to}%`));

  let results = await db
    .select()
    .from(packages)
    .where(and(...routeConditions))
    .orderBy(asc(packages.basePriceCents))
    .limit(limit);

  const matched = results.length > 0 || !(from || to);

  if (results.length === 0) {
    results = await db
      .select()
      .from(packages)
      .where(and(...priced))
      .orderBy(asc(packages.basePriceCents))
      .limit(limit);
  }

  if (results.length === 0) {
    results = await db
      .select()
      .from(packages)
      .where(and(...base))
      .orderBy(desc(packages.createdAt))
      .limit(limit);
  }

  return { results: withCoverImageUrl(results), matched };
}

export async function createVehicleInquiry(input: {
  vehicleId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  travelDate?: string;
  pax?: number;
  message?: string;
}) {
  await getDb()
    .insert(vehicleInquiries)
    .values({ id: crypto.randomUUID(), ...input, createdAt: new Date() });
}
