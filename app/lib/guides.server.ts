import { and, desc, eq } from "drizzle-orm";
import { getDb } from "~/db/client";
import { guides, guideInquiries } from "~/db/schema";

export async function listApprovedGuides() {
  const db = getDb();
  return db
    .select()
    .from(guides)
    .where(eq(guides.status, "approved"))
    .orderBy(desc(guides.createdAt));
}

export async function getApprovedGuideById(id: string) {
  const db = getDb();
  return db.query.guides.findFirst({
    where: and(eq(guides.id, id), eq(guides.status, "approved")),
  });
}

export async function createGuideApplication(input: {
  name: string;
  type: "guide" | "porter" | "guide_porter";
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

  await db.insert(guides).values({
    id,
    name: input.name,
    type: input.type,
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

