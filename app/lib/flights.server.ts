import { and, asc, desc, eq } from "drizzle-orm";
import { getDb } from "~/db/client";
import { flightRoutes, flightInquiries } from "~/db/schema";

type FlightType = "domestic" | "international";

export async function listFlightRoutesForAdmin() {
  return getDb().select().from(flightRoutes).orderBy(desc(flightRoutes.createdAt));
}

export async function listPublishedFlightRoutes(input?: {
  type?: FlightType;
  fromCity?: string;
  toCity?: string;
}) {
  const db = getDb();
  const conditions = [eq(flightRoutes.status, "published")];
  if (input?.type) conditions.push(eq(flightRoutes.type, input.type));
  if (input?.fromCity) conditions.push(eq(flightRoutes.fromCity, input.fromCity));
  if (input?.toCity) conditions.push(eq(flightRoutes.toCity, input.toCity));
  return db
    .select()
    .from(flightRoutes)
    .where(and(...conditions))
    .orderBy(asc(flightRoutes.priceCents));
}

export async function listDomesticFlightCities(): Promise<string[]> {
  const db = getDb();
  const rows = await db
    .select({ city: flightRoutes.fromCity })
    .from(flightRoutes)
    .where(and(eq(flightRoutes.status, "published"), eq(flightRoutes.type, "domestic")));
  const toRows = await db
    .select({ city: flightRoutes.toCity })
    .from(flightRoutes)
    .where(and(eq(flightRoutes.status, "published"), eq(flightRoutes.type, "domestic")));
  const cities = new Set([...rows.map((r) => r.city), ...toRows.map((r) => r.city)]);
  return [...cities].sort();
}

export async function listInternationalFlightOrigins(): Promise<string[]> {
  const db = getDb();
  const rows = await db
    .selectDistinct({ city: flightRoutes.fromCity })
    .from(flightRoutes)
    .where(and(eq(flightRoutes.status, "published"), eq(flightRoutes.type, "international")))
    .orderBy(asc(flightRoutes.fromCity));
  return rows.map((r) => r.city);
}

export async function listInternationalFlightDestinations(): Promise<
  { city: string; country: string | null }[]
> {
  const db = getDb();
  const rows = await db
    .selectDistinct({ city: flightRoutes.toCity, country: flightRoutes.toCountry })
    .from(flightRoutes)
    .where(and(eq(flightRoutes.status, "published"), eq(flightRoutes.type, "international")))
    .orderBy(asc(flightRoutes.toCity));
  return rows;
}

export async function getFlightRouteById(id: string) {
  return getDb().query.flightRoutes.findFirst({ where: eq(flightRoutes.id, id) });
}

export async function createFlightRoute(input: {
  type: FlightType;
  airline: string;
  fromCity: string;
  fromCode?: string;
  toCity: string;
  toCode?: string;
  toCountry?: string;
  durationLabel?: string;
  coverImageKey?: string;
  priceCents: number;
  currency?: string;
  isFromPrice?: boolean;
  status: "draft" | "published";
}) {
  const id = crypto.randomUUID();
  const now = new Date();
  await getDb()
    .insert(flightRoutes)
    .values({ id, ...input, createdAt: now, updatedAt: now });
  return id;
}

export async function updateFlightRoute(
  id: string,
  input: Partial<{
    type: FlightType;
    airline: string;
    fromCity: string;
    fromCode: string;
    toCity: string;
    toCode: string;
    toCountry: string;
    durationLabel: string;
    coverImageKey: string;
    priceCents: number;
    currency: string;
    isFromPrice: boolean;
    status: "draft" | "published";
  }>,
) {
  await getDb()
    .update(flightRoutes)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(flightRoutes.id, id));
}

export async function deleteFlightRoute(id: string) {
  await getDb().delete(flightRoutes).where(eq(flightRoutes.id, id));
}

export async function createFlightInquiry(input: {
  routeId?: string;
  tripType: "one_way" | "round_trip";
  fareType: "regular" | "student" | "labor";
  fromCity: string;
  toCity: string;
  departureDate?: string;
  returnDate?: string;
  passengers?: number;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  message?: string;
}) {
  await getDb()
    .insert(flightInquiries)
    .values({ id: crypto.randomUUID(), ...input, createdAt: new Date() });
}
