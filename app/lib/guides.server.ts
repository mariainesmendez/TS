import { and, desc, eq } from "drizzle-orm";
import { getDb } from "~/db/client";
import { guides, guideInquiries } from "~/db/schema";
import { slugify } from "~/lib/vendor.server";

async function uniqueGuideSlug(name: string) {
  const db = getDb();
  const base = slugify(name) || "guide";
  let slug = base;
  let suffix = 1;
  while (
    await db.query.guides.findFirst({ where: eq(guides.slug, slug) })
  ) {
    suffix += 1;
    slug = `${base}-${suffix}`;
  }
  return slug;
}

export async function listApprovedGuidesByCategory(
  category: "tour_guide" | "trekking_guide" | "climbing_guide",
) {
  const db = getDb();
  return db
    .select()
    .from(guides)
    .where(and(eq(guides.status, "approved"), eq(guides.category, category)))
    .orderBy(desc(guides.createdAt));
}

export async function getApprovedGuideById(id: string) {
  const db = getDb();
  return db.query.guides.findFirst({
    where: and(eq(guides.id, id), eq(guides.status, "approved")),
  });
}

export async function getApprovedGuideBySlug(slug: string) {
  const db = getDb();
  return db.query.guides.findFirst({
    where: and(eq(guides.slug, slug), eq(guides.status, "approved")),
  });
}

export async function createGuideApplication(input: {
  name: string;
  type: "guide" | "porter" | "guide_porter";
  category: "tour_guide" | "trekking_guide" | "climbing_guide";
  gender: "male" | "female";
  bio: string;
  languages: string;
  expertise: string;
  yearsExperience?: number;
  photoKey?: string;
  contactEmail: string;
  contactPhone?: string;
}) {
  const db = getDb();
  const id = crypto.randomUUID();
  const now = new Date();
  const slug = await uniqueGuideSlug(input.name);

  await db.insert(guides).values({
    id,
    slug,
    name: input.name,
    type: input.type,
    category: input.category,
    gender: input.gender,
    bio: input.bio,
    languages: input.languages,
    expertise: input.expertise,
    yearsExperience: input.yearsExperience,
    photoKey: input.photoKey,
    contactEmail: input.contactEmail,
    contactPhone: input.contactPhone,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  });

  return id;
}

export async function createGuideInquiry(input: {
  guideId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  tripDate?: string;
  message: string;
}) {
  const db = getDb();
  const id = crypto.randomUUID();

  await db.insert(guideInquiries).values({
    id,
    guideId: input.guideId,
    customerName: input.customerName,
    customerEmail: input.customerEmail,
    customerPhone: input.customerPhone,
    tripDate: input.tripDate,
    message: input.message,
    status: "pending",
    createdAt: new Date(),
  });

  return id;
}

