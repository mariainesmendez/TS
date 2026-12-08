import { and, asc, desc, eq } from "drizzle-orm";
import { getDb } from "~/db/client";
import { hotels, hotelInquiries } from "~/db/schema";

export async function listHotelsForAdmin() {
  return getDb().select().from(hotels).orderBy(desc(hotels.createdAt));
}

export async function listPublishedHotels(destination?: string) {
  const db = getDb();
  const conditions = [eq(hotels.status, "published")];
  if (destination) conditions.push(eq(hotels.destination, destination));
  return db
    .select()
    .from(hotels)
    .where(and(...conditions))
    .orderBy(asc(hotels.name));
}

export async function listPublishedHotelDestinations(): Promise<string[]> {
  const db = getDb();
  const rows = await db
    .selectDistinct({ destination: hotels.destination })
    .from(hotels)
    .where(eq(hotels.status, "published"))
    .orderBy(asc(hotels.destination));
  return rows.map((r) => r.destination);
}

export async function getHotelById(id: string) {
  return getDb().query.hotels.findFirst({ where: eq(hotels.id, id) });
}

export async function getPublishedHotelBySlug(slug: string) {
  return getDb().query.hotels.findFirst({
    where: and(eq(hotels.slug, slug), eq(hotels.status, "published")),
  });
}

export async function createHotel(input: {
  name: string;
  slug: string;
  destination: string;
  starRating?: number;
  description?: string;
  address?: string;
  amenities?: string;
  coverImageKey?: string;
  pricePerNightCents: number;
  status: "draft" | "published";
}) {
  const id = crypto.randomUUID();
  const now = new Date();
  await getDb()
    .insert(hotels)
    .values({ id, ...input, createdAt: now, updatedAt: now });
  return id;
}

export async function updateHotel(
  id: string,
  input: Partial<{
    name: string;
    slug: string;
    destination: string;
    starRating: number;
    description: string;
    address: string;
    amenities: string;
    coverImageKey: string;
    pricePerNightCents: number;
    status: "draft" | "published";
  }>,
) {
  await getDb()
    .update(hotels)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(hotels.id, id));
}

export async function deleteHotel(id: string) {
  await getDb().delete(hotels).where(eq(hotels.id, id));
}

export async function createHotelInquiry(input: {
  hotelId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  message?: string;
}) {
  await getDb()
    .insert(hotelInquiries)
    .values({ id: crypto.randomUUID(), ...input, createdAt: new Date() });
}
