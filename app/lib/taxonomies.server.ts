import { desc, eq } from "drizzle-orm";
import { getDb } from "~/db/client";
import {
  destinations,
  activities,
  packageTypes,
  services,
  pricingCategories,
} from "~/db/schema";
import { slugify } from "~/lib/vendor.server";

// All five taxonomy tables share one slug namespace: every entry gets a
// public landing page at /nepal/:slug (see routes/nepal.$slug.tsx), so a
// slug used by one table can't collide with another's.
const SLUG_TABLES = [destinations, activities, packageTypes, services, pricingCategories] as const;

async function isSlugTaken(slug: string, skip?: { table: (typeof SLUG_TABLES)[number]; id: string }) {
  for (const table of SLUG_TABLES) {
    const rows = await getDb().select({ id: table.id }).from(table).where(eq(table.slug, slug));
    const match = rows.find((r) => !(skip && skip.table === table && r.id === skip.id));
    if (match) return true;
  }
  return false;
}

async function resolveSlug(
  desired: string | undefined,
  name: string,
  skip?: { table: (typeof SLUG_TABLES)[number]; id: string },
) {
  const base = slugify(desired || name) || "item";
  let candidate = base;
  let n = 2;
  while (await isSlugTaken(candidate, skip)) {
    candidate = `${base}-${n}`;
    n++;
  }
  return candidate;
}

type TaxonomyInput = { name: string; description?: string; slug?: string; title?: string };

function makeApi(table: (typeof SLUG_TABLES)[number]) {
  return {
    list: () => getDb().select().from(table).orderBy(desc(table.createdAt)),
    async create(input: TaxonomyInput) {
      const slug = await resolveSlug(input.slug, input.name);
      await getDb()
        .insert(table)
        .values({
          id: crypto.randomUUID(),
          name: input.name,
          description: input.description,
          slug,
          title: input.title || `${input.name} in Nepal`,
          createdAt: new Date(),
        });
    },
    async update(id: string, input: TaxonomyInput) {
      const slug = await resolveSlug(input.slug, input.name, { table, id });
      await getDb()
        .update(table)
        .set({
          name: input.name,
          description: input.description,
          slug,
          title: input.title || `${input.name} in Nepal`,
        })
        .where(eq(table.id, id));
    },
    async remove(id: string) {
      await getDb().delete(table).where(eq(table.id, id));
    },
  };
}

export const destinationsApi = makeApi(destinations);
export const activitiesApi = makeApi(activities);
export const packageTypesApi = makeApi(packageTypes);
export const servicesApi = makeApi(services);
export const pricingCategoriesApi = makeApi(pricingCategories);

// Looks up a slug across every taxonomy table for the public /nepal/:slug
// page. Returns the owning table's kind plus the matched row, or null.
export async function findTaxonomyBySlug(slug: string) {
  const kinds = [
    { kind: "destination" as const, table: destinations },
    { kind: "activity" as const, table: activities },
    { kind: "package_type" as const, table: packageTypes },
    { kind: "service" as const, table: services },
    { kind: "pricing_category" as const, table: pricingCategories },
  ];
  for (const { kind, table } of kinds) {
    const rows = await getDb().select().from(table).where(eq(table.slug, slug)).limit(1);
    if (rows[0]) return { kind, entry: rows[0] };
  }
  return null;
}
