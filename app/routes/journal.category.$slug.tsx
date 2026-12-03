import type { Route } from "./+types/journal.category.$slug";
import { journalCategoriesApi, listPublishedPosts } from "~/lib/journal.server";
import { r2PublicUrl } from "~/lib/images.server";
import { JournalListing } from "~/components/journal-listing";

export function meta({ loaderData }: Route.MetaArgs) {
  return [{ title: loaderData ? `${loaderData.category.name} — Tripshor Journal` : "Tripshor" }];
}

export async function loader({ params }: Route.LoaderArgs) {
  const category = await journalCategoriesApi.getBySlug(params.slug);
  if (!category) throw new Response("Not found", { status: 404 });

  const [categories, posts] = await Promise.all([
    journalCategoriesApi.list(),
    listPublishedPosts(category.id),
  ]);

  return {
    category,
    categories: categories.map((c) => ({ name: c.name, slug: c.slug })),
    posts: posts.map((p) => ({
      ...p,
      featuredImageUrl: r2PublicUrl(p.featuredImageKey),
      categoryName: category.name,
    })),
  };
}

export default function JournalCategory({ loaderData }: Route.ComponentProps) {
  const { category, categories, posts } = loaderData;
  return (
    <JournalListing
      heading={category.name}
      subheading={category.description ?? undefined}
      categories={categories}
      activeCategorySlug={category.slug}
      posts={posts}
    />
  );
}
