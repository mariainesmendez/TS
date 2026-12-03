import { desc, eq } from "drizzle-orm";
import { getDb } from "~/db/client";
import {
  destinations,
  activities,
  packageTypes,
  services,
  pricingCategories,
} from "~/db/schema";

export const destinationsApi = {
  list: () => getDb().select().from(destinations).orderBy(desc(destinations.createdAt)),
  async create(input: { name: string; description?: string }) {
    await getDb()
      .insert(destinations)
      .values({ id: crypto.randomUUID(), ...input, createdAt: new Date() });
  },
  async remove(id: string) {
    await getDb().delete(destinations).where(eq(destinations.id, id));
  },
};

export const activitiesApi = {
  list: () => getDb().select().from(activities).orderBy(desc(activities.createdAt)),
  async create(input: { name: string; description?: string }) {
    await getDb()
      .insert(activities)
      .values({ id: crypto.randomUUID(), ...input, createdAt: new Date() });
  },
  async remove(id: string) {
    await getDb().delete(activities).where(eq(activities.id, id));
  },
};

export const packageTypesApi = {
  list: () => getDb().select().from(packageTypes).orderBy(desc(packageTypes.createdAt)),
  async create(input: { name: string; description?: string }) {
    await getDb()
      .insert(packageTypes)
      .values({ id: crypto.randomUUID(), ...input, createdAt: new Date() });
  },
  async remove(id: string) {
    await getDb().delete(packageTypes).where(eq(packageTypes.id, id));
  },
};

export const servicesApi = {
  list: () => getDb().select().from(services).orderBy(desc(services.createdAt)),
  async create(input: { name: string; description?: string }) {
    await getDb()
      .insert(services)
      .values({ id: crypto.randomUUID(), ...input, createdAt: new Date() });
  },
  async remove(id: string) {
    await getDb().delete(services).where(eq(services.id, id));
  },
};

export const pricingCategoriesApi = {
  list: () =>
    getDb().select().from(pricingCategories).orderBy(desc(pricingCategories.createdAt)),
  async create(input: { name: string; description?: string }) {
    await getDb()
      .insert(pricingCategories)
      .values({ id: crypto.randomUUID(), ...input, createdAt: new Date() });
  },
  async remove(id: string) {
    await getDb().delete(pricingCategories).where(eq(pricingCategories.id, id));
  },
};
