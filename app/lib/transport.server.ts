import { and, asc, desc, eq } from "drizzle-orm";
import { getDb } from "~/db/client";
import { vehicleCategories, vehicles, vehicleInquiries } from "~/db/schema";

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
