import type { Route } from "./+types/journal";
import { journalCategoriesApi, listPublishedPosts } from "~/lib/journal.server";
import { r2PublicUrl } from "~/lib/images.server";
import { JournalListing } from "~/components/journal-listing";

export function meta() {
  return [
    { title: "Journal — Tripshor" },
    { name: "description", content: "Trip reports, trekking guides, and travel tips for Nepal from Tripshor." },
  ];
}

export async function loader() {
  const [categories, posts] = await Promise.all([
    journalCategoriesApi.list(),
    listPublishedPosts(),
  ]);

  const categoryById = new Map(categories.map((c) => [c.id, c.name]));

  return {
    categories: categories.map((c) => ({ name: c.name, slug: c.slug })),
    posts: posts.map((p) => ({
      ...p,
      featuredImageUrl: r2PublicUrl(p.featuredImageKey),
      categoryName: p.categoryId ? categoryById.get(p.categoryId) ?? null : null,
    })),
  };
}

export default function Journal({ loaderData }: Route.ComponentProps) {
  return (
    <JournalListing
      heading="Journal"
      subheading="Trip reports, trekking guides, and travel tips for Nepal."
      categories={loaderData.categories}
      posts={loaderData.posts}
    />
  );
}
