import { eq } from "drizzle-orm";
import { getDb } from "~/db/client";
import { packages, hotels, vehicles, guides, journalPosts, pages, communityPosts } from "~/db/schema";
import { COMMUNITY_CATEGORIES } from "~/lib/community";

export type SitemapEntry = { loc: string; lastmod?: Date | null };

export async function listSitemapEntries(baseUrl: string): Promise<SitemapEntry[]> {
  const db = getDb();

  const [publishedPackages, publishedHotels, publishedVehicles, approvedGuides, posts, cmsPages, communityQuestions] =
    await Promise.all([
      db
        .select({ slug: packages.slug, updatedAt: packages.updatedAt })
        .from(packages)
        .where(eq(packages.status, "published")),
      db
        .select({ slug: hotels.slug, updatedAt: hotels.updatedAt })
        .from(hotels)
        .where(eq(hotels.status, "published")),
      db
        .select({ slug: vehicles.slug, updatedAt: vehicles.updatedAt })
        .from(vehicles)
        .where(eq(vehicles.status, "published")),
      db.select({ slug: guides.slug }).from(guides).where(eq(guides.status, "approved")),
      db
        .select({ slug: journalPosts.slug, updatedAt: journalPosts.updatedAt })
        .from(journalPosts)
        .where(eq(journalPosts.status, "published")),
      db.select({ slug: pages.slug, updatedAt: pages.updatedAt }).from(pages).where(eq(pages.status, "published")),
      db
        .select({ slug: communityPosts.slug, updatedAt: communityPosts.updatedAt })
        .from(communityPosts)
        .where(eq(communityPosts.status, "published")),
    ]);

  const entries: SitemapEntry[] = [
    { loc: `${baseUrl}/` },
    { loc: `${baseUrl}/about` },
    { loc: `${baseUrl}/search` },
    { loc: `${baseUrl}/transports` },
    { loc: `${baseUrl}/car-rentals` },
    { loc: `${baseUrl}/airport-transfers` },
    { loc: `${baseUrl}/heli-tour` },
    { loc: `${baseUrl}/scooter-bikes` },
    { loc: `${baseUrl}/spa-massages` },
    { loc: `${baseUrl}/guides` },
    { loc: `${baseUrl}/guides/category/tour-guide` },
    { loc: `${baseUrl}/guides/category/trekking-guide` },
    { loc: `${baseUrl}/guides/category/climbing-guide` },
    { loc: `${baseUrl}/journal` },
    { loc: `${baseUrl}/hotels` },
    { loc: `${baseUrl}/community` },
    ...COMMUNITY_CATEGORIES.map((c) => ({ loc: `${baseUrl}/community?category=${c.value}` })),
  ];

  for (const p of publishedPackages) {
    entries.push({ loc: `${baseUrl}/packages/${p.slug}`, lastmod: p.updatedAt });
  }
  for (const h of publishedHotels) {
    entries.push({ loc: `${baseUrl}/hotels/${h.slug}`, lastmod: h.updatedAt });
  }
  for (const v of publishedVehicles) {
    if (v.slug) entries.push({ loc: `${baseUrl}/transport/${v.slug}`, lastmod: v.updatedAt });
  }
  for (const g of approvedGuides) {
    if (g.slug) entries.push({ loc: `${baseUrl}/guides/${g.slug}` });
  }
  for (const post of posts) {
    entries.push({ loc: `${baseUrl}/journal/${post.slug}`, lastmod: post.updatedAt });
  }
  for (const page of cmsPages) {
    entries.push({ loc: `${baseUrl}/${page.slug}`, lastmod: page.updatedAt });
  }
  for (const q of communityQuestions) {
    entries.push({ loc: `${baseUrl}/community/${q.slug}`, lastmod: q.updatedAt });
  }

  return entries;
}
